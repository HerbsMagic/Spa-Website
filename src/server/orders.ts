import type { Payload, PayloadRequest } from 'payload'
import { z } from 'zod'
import { audit } from '@/lib/audit'
import { env, siteUrl } from '@/lib/env'
import { surchargeMinor, totalMinor } from '@/lib/money'
import { hashToken, orderReference, randomToken } from '@/lib/tokens'
import { nextCounter, rawQuery, sql } from './db'
import { paymentAdapter } from './payments'
import type { ProviderPaymentState } from './payments/types'
import { queueEmail, recipientsFor } from './email/outbox'

const name = z.string().trim().min(2).max(120)
const email = z.string().trim().toLowerCase().email().max(200)

export const giftOrderSchema = z
  .object({
    idempotencyKey: z.string().uuid(),
    denominationId: z.coerce.number().int().positive(),
    purpose: z.enum(['self', 'gift']),
    purchaserName: name,
    purchaserEmail: email,
    recipientName: z.string().trim().max(120).optional().default(''),
    recipientEmail: z.union([email, z.literal('')]).optional().default(''),
    personalMessage: z.string().trim().max(500).optional().default(''),
    method: z.string().max(30).default('card'),
    acceptTerms: z.literal('on'),
    locale: z.enum(['ka', 'en', 'ru']),
  })
  .superRefine((v, ctx) => {
    if (v.purpose === 'gift' && v.recipientName.length < 2) {
      ctx.addIssue({ code: 'custom', path: ['recipientName'], message: 'recipient_required' })
    }
  })

export type GiftOrderInput = z.infer<typeof giftOrderSchema>

export type CreatedOrder = { orderId: number; reference: string; accessToken: string; reused: boolean }

const TOKEN_TTL_DAYS = 120

/** Can checkout run at all? Checked before any order is created, so we never create orders we cannot take payment for. */
export async function checkoutReadiness(payload: Payload) {
  const settings = await payload.findGlobal({ slug: 'gift-card-settings', overrideAccess: true })
  const adapter = paymentAdapter()
  const problems: string[] = []
  if (!settings.checkoutEnabled) problems.push('checkout_disabled')
  if (!adapter) problems.push('payment_provider_not_configured')
  if (!settings.methods?.length) problems.push('no_payment_methods')
  // Never take an order the business would not be told about (PDF 8.4).
  if (!(await recipientsFor(payload, 'orderRecipients')).length) problems.push('order_recipients_missing')
  if (env().APP_ENV === 'production' && !settings.invoice?.legalName) problems.push('invoice_details_missing')
  return { ready: problems.length === 0, problems, settings, adapter }
}

export async function createGiftOrder(payload: Payload, input: GiftOrderInput): Promise<CreatedOrder> {
  // Idempotency: a double click or retried request returns the original order.
  const existing = await payload.find({
    collection: 'orders',
    where: { idempotencyKey: { equals: input.idempotencyKey } },
    overrideAccess: true,
    limit: 1,
    showHiddenFields: true,
  })
  if (existing.docs[0]) {
    // Issue a fresh access token for the same order (the old one is only stored hashed).
    const token = randomToken()
    await payload.update({
      collection: 'orders',
      id: existing.docs[0].id,
      overrideAccess: true,
      data: { accessTokenHash: hashToken(token) },
    })
    return { orderId: existing.docs[0].id as number, reference: existing.docs[0].reference, accessToken: token, reused: true }
  }

  const { ready, problems, settings, adapter } = await checkoutReadiness(payload)
  if (!ready || !adapter) throw new CheckoutUnavailable(problems.join(','))

  const denom = await payload.findByID({ collection: 'gift-denominations', id: input.denominationId, overrideAccess: true }).catch(() => null)
  if (!denom || !denom.active) throw new InputError('denomination_unavailable')
  const method = (settings.methods ?? []).includes(input.method as never) ? input.method : (settings.methods?.[0] ?? 'card')

  const value = denom.amountMinor
  const bp = settings.surcharge?.enabled ? (settings.surcharge.basisPoints ?? 0) : 0
  const fee = bp ? surchargeMinor(value, bp) : 0
  const total = totalMinor(value, fee)

  const site = await payload.findGlobal({ slug: 'site-settings', overrideAccess: true, locale: input.locale })
  const now = new Date()
  const reference = orderReference(now)
  const token = randomToken()
  const isTest = adapter.isSandbox

  const transactionID = await payload.db.beginTransaction()
  if (!transactionID) throw new Error('Transactions are required for order creation')
  const req = { transactionID } as Partial<PayloadRequest>
  try {
    const seq = await nextCounter(payload, `invoice:${now.getUTCFullYear()}`, transactionID)
    const prefix = settings.invoice?.prefix || 'AP'
    const invoiceNumber = `${isTest ? 'TEST-' : ''}${prefix}-${now.getUTCFullYear()}-${String(seq).padStart(5, '0')}`

    const order = await payload.create({
      collection: 'orders',
      overrideAccess: true,
      req,
      data: {
        reference,
        invoiceNumber,
        paymentStatus: 'pending_payment',
        fulfilmentStatus: 'new',
        purpose: input.purpose,
        purchaserName: input.purchaserName,
        purchaserEmail: input.purchaserEmail,
        recipientName: input.purpose === 'gift' ? input.recipientName : null,
        recipientEmail: input.purpose === 'gift' && input.recipientEmail ? input.recipientEmail : null,
        personalMessage: input.purpose === 'gift' && input.personalMessage ? input.personalMessage : null,
        valueMinor: value,
        surchargeMinor: fee,
        totalMinor: total,
        currency: 'GEL',
        surchargeBasisPoints: bp,
        paymentMethod: method,
        locale: input.locale,
        idempotencyKey: input.idempotencyKey,
        accessTokenHash: hashToken(token),
        accessTokenExpiresAt: new Date(now.getTime() + TOKEN_TTL_DAYS * 864e5).toISOString(),
        termsVersion: settings.termsVersion ?? 'draft-1',
        privacyAcknowledgedAt: now.toISOString(),
        isTest,
        settingsSnapshot: {
          surcharge: settings.surcharge ?? null,
          invoiceFormatApproved: Boolean(settings.invoice?.formatApproved),
          denominationId: denom.id,
          denominationLabel: denom.label,
        },
      },
    })

    await payload.create({
      collection: 'invoices',
      overrideAccess: true,
      req,
      data: {
        number: invoiceNumber,
        order: order.id,
        issuedAt: now.toISOString(),
        totalMinor: total,
        status: 'issued',
        isDraftFormat: !settings.invoice?.formatApproved,
        snapshot: {
          number: invoiceNumber,
          issuedAt: now.toISOString(),
          orderReference: reference,
          locale: input.locale === 'ka' ? 'ka' : 'en',
          currency: 'GEL',
          valueMinor: value,
          surchargeMinor: fee,
          surchargeLabel: fee ? (settings.surcharge?.label ?? null) : null,
          totalMinor: total,
          purchaser: { name: input.purchaserName, email: input.purchaserEmail },
          recipient: input.purpose === 'gift' ? { name: input.recipientName, email: input.recipientEmail || null } : null,
          seller: {
            name: site.businessName || 'Aura Plus',
            legalName: settings.invoice?.legalName ?? null,
            companyId: settings.invoice?.companyId ?? null,
            vatNumber: settings.invoice?.vatNumber ?? null,
            vatNote: settings.invoice?.vatNote ?? null,
            address: settings.invoice?.address ?? null,
            email: site.email ?? null,
            phone: site.phone ?? null,
          },
          paymentInstructions:
            input.locale === 'ka'
              ? `გადაიხადეთ ონლაინ უსაფრთხო გადახდის გვერდზე. შეკვეთის ნომერი: ${reference}.`
              : `Pay online on our secure payment page. Payment reference: ${reference}.`,
          footerNote: settings.invoice?.footerNote ?? null,
          formatApproved: Boolean(settings.invoice?.formatApproved),
          isTest,
        },
      },
    })

    await payload.jobs.queue({ task: 'issueInvoice', input: { orderId: String(order.id) }, req: req as PayloadRequest })
    await payload.db.commitTransaction(transactionID)
    return { orderId: order.id as number, reference, accessToken: token, reused: false }
  } catch (err) {
    await payload.db.rollbackTransaction(transactionID)
    throw err
  }
}

/** Create a hosted checkout for an order (safe to call again after a failed/expired attempt). */
export async function startPayment(payload: Payload, orderId: number, accessToken: string) {
  const adapter = paymentAdapter()
  if (!adapter) throw new CheckoutUnavailable('payment_provider_not_configured')
  const order = await payload.findByID({ collection: 'orders', id: orderId, overrideAccess: true })
  if (order.paymentStatus !== 'pending_payment') return { redirectUrl: null as string | null, status: order.paymentStatus }

  const base = siteUrl()
  const locale = (order.locale as 'ka' | 'en') || 'ka'
  const back = `${base}/${locale}/gift-cards/order/${accessToken}`
  const session = await adapter.createCheckout({
    orderReference: order.reference,
    amountMinor: order.totalMinor,
    currency: 'GEL',
    description: locale === 'ka' ? 'Aura Plus სასაჩუქრე ბარათი' : 'Aura Plus gift card',
    locale,
    methods: order.paymentMethod ? [order.paymentMethod] : ['card'],
    callbackUrl: `${base}/payments/callback/${adapter.id}`,
    successUrl: `${back}?returned=1`,
    failUrl: `${back}?returned=1&failed=1`,
    idempotencyKey: crypto.randomUUID(),
    buyer: { name: order.purchaserName },
  })
  await payload.create({
    collection: 'payment-attempts',
    overrideAccess: true,
    data: {
      order: order.id,
      provider: adapter.id,
      providerOrderId: session.providerOrderId,
      status: 'created',
      amountMinor: order.totalMinor,
      currency: order.currency,
      method: order.paymentMethod,
      redirectUrl: session.redirectUrl,
    },
  })
  return { redirectUrl: session.redirectUrl, status: order.paymentStatus }
}

/**
 * Apply an authoritative, server-fetched provider state to an order.
 * Compare-and-set SQL means duplicate or out-of-order notifications cannot
 * double-apply a transition, and a paid order is never moved back to pending.
 */
export async function applyProviderState(payload: Payload, state: ProviderPaymentState, source: 'callback' | 'status_check' | 'reconciliation') {
  const attemptRes = await payload.find({
    collection: 'payment-attempts',
    where: { providerOrderId: { equals: state.providerOrderId } },
    overrideAccess: true,
    limit: 1,
    depth: 0,
  })
  const attempt = attemptRes.docs[0]
  if (!attempt) return { outcome: 'unknown_attempt' }
  const order = await payload.findByID({ collection: 'orders', id: attempt.order as number, overrideAccess: true, depth: 0 })

  // Verify the confirmation actually matches this order.
  const mismatch =
    (state.externalOrderId && state.externalOrderId !== order.reference) ||
    (state.currency && state.currency !== order.currency) ||
    (state.status === 'succeeded' && state.amountMinor !== null && state.amountMinor !== order.totalMinor)
  if (mismatch) {
    await audit(payload, {
      action: 'payment.mismatch',
      entity: 'orders',
      entityId: order.id,
      after: { state },
      actorType: 'provider',
      reason: 'Provider confirmation did not match order reference/amount/currency. Not applied.',
    })
    const to = await recipientsFor(payload, 'alertRecipients')
    await queueEmail(payload, {
      template: 'alert',
      to,
      subject: `[Aura Plus alert] Payment mismatch on ${order.reference}`,
      html: `<p>Provider ${attempt.provider} reported ${state.rawStatus} for ${order.reference} with amount/currency that does not match the order. No change was applied. Review in admin.</p>`,
      text: `Payment mismatch on ${order.reference}`,
      dedupeKey: `alert:mismatch:${state.providerOrderId}:${state.rawStatus}`,
    })
    return { outcome: 'mismatch' }
  }

  await payload.update({
    collection: 'payment-attempts',
    id: attempt.id,
    overrideAccess: true,
    data: {
      status: state.status,
      providerStatus: state.rawStatus,
      refundedMinor: state.refundedMinor,
      method: state.method ?? attempt.method,
      lastCheckedAt: new Date().toISOString(),
    },
  })

  if (state.status === 'succeeded') {
    const rows = await rawQuery<{ id: number }>(
      payload,
      sql`UPDATE orders
          SET payment_status = 'paid',
              paid_at = now(), payment_confirmed_by = 'provider', updated_at = now()
          WHERE id = ${order.id} AND payment_status IN ('pending_payment', 'cancelled')
          RETURNING id`,
    )
    if (rows.length) {
      await audit(payload, {
        action: 'order.paid',
        entity: 'orders',
        entityId: order.id,
        before: { paymentStatus: order.paymentStatus, fulfilmentStatus: order.fulfilmentStatus },
        after: { paymentStatus: 'paid', fulfilmentStatus: order.fulfilmentStatus },
        actorType: 'provider',
        evidence: `${attempt.provider}:${state.providerOrderId} (${source})`,
      })
      const staff = await recipientsFor(payload, 'orderRecipients')
      await queueEmail(payload, {
        template: 'payment-confirmed-business',
        to: staff,
        subject: `${order.isTest ? '[TEST] ' : ''}Paid: ${order.reference} — please confirm the order`,
        html: `<p>Payment for <strong>${order.reference}</strong> was verified by ${attempt.provider}.</p><p>Open the order in admin and confirm it by changing the gift card status to <strong>Awaiting Gift Card Preparation</strong>. The customer is emailed the order confirmation only when you do this.</p>`,
        text: `Paid: ${order.reference}`,
        orderId: order.id,
        dedupeKey: `paid-biz:${order.id}`,
      })
      return { outcome: 'paid' }
    }
    return { outcome: 'already_applied' }
  }

  if (state.status === 'refunded') {
    const rows = await rawQuery<{ id: number }>(
      payload,
      sql`UPDATE orders SET payment_status = 'refunded', updated_at = now() WHERE id = ${order.id} AND payment_status = 'paid' RETURNING id`,
    )
    if (rows.length) {
      await audit(payload, {
        action: 'order.refunded',
        entity: 'orders',
        entityId: order.id,
        before: { paymentStatus: 'paid' },
        after: { paymentStatus: 'refunded' },
        actorType: 'provider',
        reason: 'Full refund reported by provider. Staff must review fulfilment; nothing is cancelled automatically.',
        evidence: `${attempt.provider}:${state.providerOrderId}`,
      })
    }
    return { outcome: rows.length ? 'refunded' : 'already_applied' }
  }

  // Partial refunds stay "paid" (recorded on the attempt). Failed/expired attempts
  // leave the order pending so the customer can try again.
  return { outcome: state.status }
}

export async function recordProviderEvent(
  payload: Payload,
  data: { provider: string; kind: 'callback' | 'status_check' | 'reconciliation'; dedupeKey: string; providerOrderId?: string; signatureVerified?: boolean; payload?: unknown },
): Promise<{ duplicate: boolean; id?: number }> {
  try {
    const e = await payload.create({
      collection: 'payment-events',
      overrideAccess: true,
      data: { ...data, payload: (data.payload ?? null) as never },
    })
    return { duplicate: false, id: e.id as number }
  } catch (err) {
    // Payload reports a unique-index clash as a ValidationError on the field.
    const e = err as { name?: string; message?: string; data?: { errors?: { path?: string }[] } }
    const onKey = e.data?.errors?.some((x) => x.path === 'dedupeKey') || /dedupeKey|unique|duplicate/i.test(String(e.message ?? ''))
    if (onKey) {
      const existing = await payload.find({ collection: 'payment-events', where: { dedupeKey: { equals: data.dedupeKey } }, limit: 1, overrideAccess: true, depth: 0 })
      if (existing.docs[0]) return { duplicate: true }
    }
    throw err
  }
}

export async function findOrderByToken(payload: Payload, token: string) {
  if (!/^[A-Za-z0-9_-]{40,64}$/.test(token)) return null
  const res = await payload.find({
    collection: 'orders',
    where: { accessTokenHash: { equals: hashToken(token) } },
    overrideAccess: true,
    limit: 1,
    depth: 0,
  })
  const o = res.docs[0]
  if (!o) return null
  if (o.accessTokenExpiresAt && new Date(o.accessTokenExpiresAt).getTime() < Date.now()) return null
  return o
}

export class CheckoutUnavailable extends Error {}
export class InputError extends Error {}
