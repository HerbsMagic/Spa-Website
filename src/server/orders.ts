import type { Payload, PayloadRequest } from 'payload'
import { z } from 'zod'
import { runJobsSoon } from '@/server/jobs-kick'
import { audit } from '@/lib/audit'
import { env, siteUrl } from '@/lib/env'
import { formatMoney, surchargeMinor } from '@/lib/money'
import { hashToken, orderAccessToken, orderReference } from '@/lib/tokens'
import { nextCounter, rawQuery, sql } from './db'
import { paymentAdapter } from './payments'
import type { ProviderPaymentState } from './payments/types'
import { queueEmail, recipientsFor } from './email/outbox'
import { orderNotice, staffOrderNotice, type NoticeKind } from './email/order-notices'
import { heldAppointments, isDate, loadContext, computeSlots, specialistOffers, tbilisiInstant } from './availability'

const name = z.string().trim().min(2).max(120)
const email = z.string().trim().toLowerCase().email().max(200)
const phone = z.string().trim().max(30).regex(/^[+\d][\d\s()-]{5,}$/)

/** Payment methods in the client's required order. PayPal is shown greyed out and can never be submitted. */
export const CHECKOUT_METHODS = ['bank_transfer', 'visa', 'mastercard', 'amex', 'paypal'] as const
export const CARD_METHODS = ['visa', 'mastercard', 'amex', 'card', 'google_pay', 'apple_pay']

const common = {
  idempotencyKey: z.string().uuid(),
  locale: z.enum(['ka', 'en', 'ru']),
  customerType: z.enum(['individual', 'company']).default('individual'),
  purchaserName: name,
  purchaserEmail: email,
  purchaserPhone: z.union([phone, z.literal('')]).optional().default(''),
  companyName: z.string().trim().max(200).optional().default(''),
  companyId: z.string().trim().max(40).optional().default(''),
  companyAddress: z.string().trim().max(300).optional().default(''),
  companyContact: z.string().trim().max(120).optional().default(''),
  method: z.string().max(30),
  acceptTerms: z.literal('on'),
}

export const giftOrderSchema = z
  .object({
    ...common,
    kind: z.literal('gift_card').default('gift_card'),
    denominationId: z.coerce.number().int().positive(),
    quantity: z.coerce.number().int().min(1).max(5).default(1),
    purpose: z.enum(['self', 'gift']),
    recipientName: z.string().trim().max(120).optional().default(''),
    recipientEmail: z.union([email, z.literal('')]).optional().default(''),
    personalMessage: z.string().trim().max(500).optional().default(''),
  })
  .superRefine((v, ctx) => {
    if (v.purpose === 'gift' && v.recipientName.length < 2) ctx.addIssue({ code: 'custom', path: ['recipientName'], message: 'recipient_required' })
    companyRules(v, ctx)
  })

export const serviceOrderSchema = z
  .object({
    ...common,
    kind: z.literal('service'),
    procedureId: z.coerce.number().int().positive(),
    minutes: z.coerce.number().int().positive(),
    specialistId: z.coerce.number().int().positive().optional(),
    date: z.string().refine(isDate),
    time: z.string().regex(/^\d{2}:\d{2}$/),
    notes: z.string().trim().max(1000).optional().default(''),
  })
  .superRefine((v, ctx) => {
    if (!v.purchaserPhone) ctx.addIssue({ code: 'custom', path: ['purchaserPhone'], message: 'phone_required' })
    companyRules(v, ctx)
  })

function companyRules(v: { customerType: string; companyName: string; companyId: string; companyAddress: string }, ctx: z.RefinementCtx) {
  if (v.customerType !== 'company') return
  if (v.companyName.length < 2) ctx.addIssue({ code: 'custom', path: ['companyName'], message: 'required' })
  if (v.companyId.length < 3) ctx.addIssue({ code: 'custom', path: ['companyId'], message: 'required' })
  if (v.companyAddress.length < 4) ctx.addIssue({ code: 'custom', path: ['companyAddress'], message: 'required' })
}

export type GiftOrderInput = z.infer<typeof giftOrderSchema>
export type ServiceOrderInput = z.infer<typeof serviceOrderSchema>
export type OrderInput = GiftOrderInput | ServiceOrderInput

export type CreatedOrder = { orderId: number; reference: string; accessToken: string; reused: boolean; method: string }

const TOKEN_TTL_DAYS = 365

type Settings = Awaited<ReturnType<typeof loadSettings>>
async function loadSettings(payload: Payload) {
  return payload.findGlobal({ slug: 'gift-card-settings', overrideAccess: true })
}

/** Methods a customer can actually use right now, in display order. */
export function usableMethods(settings: Settings, hasGateway: boolean): string[] {
  const enabled = new Set<string>(settings.methods ?? [])
  return CHECKOUT_METHODS.filter((m) => {
    if (m === 'paypal') return false // future provider; never usable (spec PAY-009, AT-06)
    if (!enabled.has(m)) return false
    if (m === 'bank_transfer') return Boolean(settings.bank?.iban)
    return hasGateway
  })
}

/** Can checkout run at all? Checked before any order is created. */
export async function checkoutReadiness(payload: Payload) {
  const settings = await loadSettings(payload)
  const adapter = paymentAdapter()
  const problems: string[] = []
  const methods = usableMethods(settings, Boolean(adapter))
  if (!settings.checkoutEnabled) problems.push('checkout_disabled')
  if (!methods.length) problems.push('no_payment_methods')
  // Never take an order the business would not be told about.
  if (!(await recipientsFor(payload, 'orderRecipients')).length) problems.push('order_recipients_missing')
  if (env().APP_ENV === 'production' && !settings.invoice?.legalName) problems.push('invoice_details_missing')
  return { ready: problems.length === 0, problems, settings, adapter, methods }
}

export function orderPagePath(locale: string, token: string) {
  return `/${locale === 'ka' ? 'ka' : locale === 'ru' ? 'ru' : 'en'}/order/${token}`
}

const fmtWhen = (iso: string, locale: string) =>
  new Intl.DateTimeFormat(locale === 'ka' ? 'ka-GE' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Tbilisi' }).format(new Date(iso))

export async function createOrder(payload: Payload, input: OrderInput): Promise<CreatedOrder> {
  // Idempotency: a double click or retried request returns the original order.
  const existing = await payload.find({ collection: 'orders', where: { idempotencyKey: { equals: input.idempotencyKey } }, overrideAccess: true, limit: 1, depth: 0 })
  if (existing.docs[0]) {
    const o = existing.docs[0]
    return { orderId: o.id as number, reference: o.reference, accessToken: orderAccessToken(o.reference), reused: true, method: o.paymentMethod ?? '' }
  }

  const { ready, problems, settings, methods } = await checkoutReadiness(payload)
  if (!ready) throw new CheckoutUnavailable(problems.join(','))
  if (!methods.includes(input.method)) throw new InputError('method_unavailable')
  const method = input.method
  const loc = input.locale === 'ka' ? 'ka' : 'en'

  // ---- Items (max 5 lines, spec INV) ----
  let lines: { description: string; quantity: number; unitMinor: number }[]
  let snapshotExtra: Record<string, unknown> = {}
  let appointment: { procedure: number; specialist: number | null; start: Date; end: Date; minutes: number } | null = null
  if (input.kind === 'service') {
    const proc = await payload.findByID({ collection: 'procedures', id: input.procedureId, locale: loc, overrideAccess: true, depth: 0 }).catch(() => null)
    if (!proc || proc._status !== 'published' || proc.bookable === false) throw new InputError('procedure_unavailable')
    const opt = (proc.options ?? []).find((o) => o.minutes === input.minutes)
    if (!opt) throw new InputError('option_unavailable')
    if (proc.priceOnRequest) throw new InputError('price_on_request')
    const ctx = await loadContext(payload, input.specialistId ?? null)
    if (input.specialistId && (!ctx.specialist || !specialistOffers(ctx, proc.id as number))) throw new InputError('specialist_unavailable')
    const [hh, mm] = input.time.split(':').map(Number)
    const startMin = hh! * 60 + mm!
    appointment = {
      procedure: proc.id as number,
      specialist: input.specialistId ?? null,
      start: tbilisiInstant(input.date, startMin),
      end: tbilisiInstant(input.date, startMin + opt.minutes),
      minutes: opt.minutes,
    }
    const label = loc === 'ka' ? `${proc.title} — ${opt.minutes} წთ` : `${proc.title} — ${opt.minutes} min`
    lines = [{ description: label, quantity: 1, unitMinor: opt.priceMinor }]
    snapshotExtra = { procedureTitle: proc.title, date: input.date, time: input.time }
  } else {
    const denom = await payload.findByID({ collection: 'gift-denominations', id: input.denominationId, overrideAccess: true }).catch(() => null)
    if (!denom || !denom.active) throw new InputError('denomination_unavailable')
    const label = loc === 'ka' ? `Aura Plus სასაჩუქრე ბარათი — ${formatMoney(denom.amountMinor, 'GEL', 'ka')}` : `Aura Plus Gift Card — ${formatMoney(denom.amountMinor, 'GEL', 'en')}`
    lines = [{ description: label, quantity: input.quantity, unitMinor: denom.amountMinor }]
    snapshotExtra = { denominationId: denom.id, denominationLabel: denom.label }
  }
  const value = lines.reduce((s, l) => s + l.quantity * l.unitMinor, 0)

  // ---- Fees: none for bank transfer / Visa / Mastercard (PAY-002/003); AMEX only if approved (PAY-004) ----
  let bp = 0
  let feeLabel: string | null = null
  if (method === 'amex' && settings.amexFee?.enabled) {
    bp = settings.amexFee.basisPoints ?? 0
    feeLabel = loc === 'ka' ? 'American Express-ის საკომისიო' : 'American Express fee'
  }
  const fee = bp ? surchargeMinor(value, bp) : 0
  const total = value + fee

  const now = new Date()
  const reference = orderReference(now)
  const token = orderAccessToken(reference)
  const adapter = paymentAdapter()
  const isTest = method !== 'bank_transfer' ? Boolean(adapter?.isSandbox) : env().APP_ENV !== 'production'
  const isBank = method === 'bank_transfer'

  const transactionID = await payload.db.beginTransaction()
  if (!transactionID) throw new Error('Transactions are required for order creation')
  const req = { transactionID } as Partial<PayloadRequest>
  try {
    if (appointment) {
      // Serialise bookings for the same day, then re-check the slot (no double booking).
      await rawQuery(payload, sql`SELECT pg_advisory_xact_lock(hashtext(${'booking:' + (input as ServiceOrderInput).date}))`, transactionID)
      const ctx = await loadContext(payload, appointment.specialist)
      const held = await heldAppointments(payload, (input as ServiceOrderInput).date, ctx.settings.holdMinutes)
      const free = computeSlots(ctx, (input as ServiceOrderInput).date, appointment.minutes, held)
      if (!free.includes((input as ServiceOrderInput).time)) throw new InputError('slot_taken')
    }

    const seq = await nextCounter(payload, `invoice:${now.getUTCFullYear()}`, transactionID)
    const prefix = settings.invoice?.prefix || 'AP'
    const invoiceNumber = `${isTest ? 'TEST-' : ''}${prefix}-${now.getUTCFullYear()}-${String(seq).padStart(5, '0')}`
    const gift = input.kind === 'gift_card' ? input : null
    const company = input.customerType === 'company'

    const order = await payload.create({
      collection: 'orders',
      overrideAccess: true,
      req,
      data: {
        reference,
        invoiceNumber,
        kind: input.kind,
        customerType: input.customerType,
        paymentStatus: isBank ? 'awaiting_bank_verification' : 'pending_payment',
        orderStatus: 'submitted',
        fulfilmentStatus: 'new',
        purpose: gift?.purpose ?? 'self',
        purchaserName: input.purchaserName,
        purchaserEmail: input.purchaserEmail,
        purchaserPhone: input.purchaserPhone || null,
        companyName: company ? input.companyName : null,
        companyId: company ? input.companyId : null,
        companyAddress: company ? input.companyAddress : null,
        companyContact: company ? input.companyContact || input.purchaserName : null,
        recipientName: gift?.purpose === 'gift' ? gift.recipientName : null,
        recipientEmail: gift?.purpose === 'gift' && gift.recipientEmail ? gift.recipientEmail : null,
        personalMessage: gift?.purpose === 'gift' && gift.personalMessage ? gift.personalMessage : null,
        lines,
        procedure: appointment?.procedure ?? null,
        specialist: appointment?.specialist ?? null,
        appointmentStart: appointment?.start.toISOString() ?? null,
        appointmentEnd: appointment?.end.toISOString() ?? null,
        appointmentMinutes: appointment?.minutes ?? null,
        customerNotes: input.kind === 'service' ? input.notes || null : null,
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
        settingsSnapshot: { feeLabel, amexFee: settings.amexFee ?? null, invoiceFormatApproved: Boolean(settings.invoice?.formatApproved), ...snapshotExtra },
      } as never,
    })

    if (settings.invoiceTrigger === 'on_submission') await issueInvoiceFor(payload, order.id as number, req)
    await payload.db.commitTransaction(transactionID)
    await audit(payload, { action: 'order.created', entity: 'orders', entityId: order.id, after: { kind: input.kind, method, totalMinor: total }, actorType: 'customer' })
    await notifyCustomer(payload, order.id as number, 'received')
    await notifyStaff(payload, order.id as number, 'new')
    return { orderId: order.id as number, reference, accessToken: token, reused: false, method }
  } catch (err) {
    await payload.db.rollbackTransaction(transactionID)
    throw err
  }
}

/** Kept for existing callers: gift card checkout. */
export const createGiftOrder = (payload: Payload, input: GiftOrderInput) => createOrder(payload, input)

/** Create the invoice record (once per order) and queue PDF rendering. Idempotent (spec INV-004, AT-08). */
export async function issueInvoiceFor(payload: Payload, orderId: number, req?: Partial<PayloadRequest>) {
  const inv = await payload.find({ collection: 'invoices', where: { order: { equals: orderId } }, limit: 1, overrideAccess: true, depth: 0, req })
  if (inv.docs[0]) return inv.docs[0]
  const order = await payload.findByID({ collection: 'orders', id: orderId, overrideAccess: true, depth: 0, req })
  const loc = order.locale === 'ka' ? 'ka' : 'en'
  const settings = await payload.findGlobal({ slug: 'gift-card-settings', overrideAccess: true, locale: loc, req })
  const site = await payload.findGlobal({ slug: 'site-settings', overrideAccess: true, locale: loc, req })
  const snap = (order.settingsSnapshot ?? {}) as { feeLabel?: string | null }
  const paid = order.paymentStatus === 'paid'
  const methodLabel: Record<string, [string, string]> = {
    bank_transfer: ['Bank transfer', 'საბანკო გადარიცხვა'],
    visa: ['Visa', 'Visa'],
    mastercard: ['Mastercard', 'Mastercard'],
    amex: ['American Express', 'American Express'],
    card: ['Card', 'ბარათი'],
  }
  const ml = methodLabel[order.paymentMethod ?? '']?.[loc === 'ka' ? 1 : 0] ?? order.paymentMethod ?? ''
  const now = new Date()
  const lines = (order.lines ?? []).map((l) => ({ description: l.description, quantity: l.quantity, unitMinor: l.unitMinor }))
  try {
    return await payload.create({
      collection: 'invoices',
      overrideAccess: true,
      req,
      data: {
        number: order.invoiceNumber!,
        order: order.id,
        issuedAt: now.toISOString(),
        totalMinor: order.totalMinor,
        status: 'issued',
        isDraftFormat: !settings.invoice?.formatApproved,
        snapshot: {
          version: 2,
          number: order.invoiceNumber,
          issuedAt: now.toISOString(),
          orderReference: order.reference,
          locale: loc,
          currency: 'GEL',
          lines,
          valueMinor: order.valueMinor,
          surchargeMinor: order.surchargeMinor,
          surchargeLabel: order.surchargeMinor ? (snap.feeLabel ?? settings.surcharge?.label ?? null) : null,
          totalMinor: order.totalMinor,
          customerType: order.customerType,
          purchaser: { name: order.purchaserName, email: order.purchaserEmail, phone: order.purchaserPhone ?? null },
          company:
            order.customerType === 'company'
              ? { legalName: order.companyName ?? '', idNumber: order.companyId ?? null, address: order.companyAddress ?? null, contactPerson: order.companyContact ?? null }
              : null,
          recipient: order.purpose === 'gift' ? { name: order.recipientName ?? null, email: order.recipientEmail ?? null } : null,
          seller: {
            name: site.businessName || 'Aura Plus',
            legalName: settings.invoice?.legalName ?? null,
            companyId: settings.invoice?.companyId ?? null,
            vatNumber: settings.invoice?.vatNumber ?? null,
            vatNote: settings.invoice?.vatNote ?? null,
            address: settings.invoice?.address ?? null,
            email: site.email ?? null,
            phone: site.phone ?? null,
            bankName: settings.bank?.bankName ?? null,
            iban: settings.bank?.iban ?? null,
          },
          paymentMethod: order.paymentMethod,
          paymentStatusLabel: paid
            ? loc === 'ka'
              ? `გადახდილია (${ml})`
              : `Paid (${ml})`
            : loc === 'ka'
              ? `ელოდება გადახდას (${ml})`
              : `Awaiting payment (${ml})`,
          paymentInstructions:
            order.paymentMethod === 'bank_transfer'
              ? loc === 'ka'
                ? `გადახდის დანიშნულებაში მიუთითეთ: ${order.reference}`
                : `Use payment reference: ${order.reference}`
              : loc === 'ka'
                ? `გადახდა ბარათით, შეკვეთა ${order.reference}.`
                : `Card payment, order ${order.reference}.`,
          footerNote: settings.invoice?.footerNote ?? null,
          formatApproved: Boolean(settings.invoice?.formatApproved),
          isTest: Boolean(order.isTest),
        },
      },
    }).then(async (invoice) => {
      await payload.jobs.queue({ task: 'issueInvoice', input: { orderId: String(order.id) }, req: req as PayloadRequest })
      await runJobsSoon(payload)
      return invoice
    })
  } catch (err) {
    // Unique index on invoices.order: a concurrent call already created it.
    const again = await payload.find({ collection: 'invoices', where: { order: { equals: orderId } }, limit: 1, overrideAccess: true, depth: 0 })
    if (again.docs[0]) return again.docs[0]
    throw err
  }
}

async function noticeData(payload: Payload, orderId: number) {
  const raw = await payload.findByID({ collection: 'orders', id: orderId, overrideAccess: true, depth: 0 })
  const loc = raw.locale === 'ka' ? 'ka' : 'en'
  const order = await payload.findByID({ collection: 'orders', id: orderId, overrideAccess: true, depth: 1, locale: loc })
  const settings = await payload.findGlobal({ slug: 'gift-card-settings', overrideAccess: true, locale: loc })
  const site = await payload.findGlobal({ slug: 'site-settings', overrideAccess: true, locale: loc })
  const token = orderAccessToken(order.reference)
  const spec = typeof order.specialist === 'object' && order.specialist ? order.specialist.name : null
  return {
    order,
    data: {
      kind: (order.kind ?? 'gift_card') as 'gift_card' | 'service',
      reference: order.reference,
      locale: loc,
      name: order.purchaserName,
      lines: (order.lines ?? []).map((l) => ({ description: l.description, quantity: l.quantity, unitMinor: l.unitMinor })),
      totalMinor: order.totalMinor,
      paymentMethod: order.paymentMethod,
      orderUrl: `${siteUrl()}${orderPagePath(loc, token)}`,
      isTest: Boolean(order.isTest),
      appointment: order.appointmentStart ? { when: fmtWhen(order.appointmentStart, loc), specialist: spec } : null,
      bank: { bankName: settings.bank?.bankName ?? null, iban: settings.bank?.iban ?? null, holder: settings.bank?.accountHolder ?? settings.invoice?.legalName ?? null },
      reason: order.decisionReason ?? null,
      supportEmail: site.email ?? null,
      supportPhone: site.phone ?? null,
    },
  }
}

/** Queue a customer notification in the order's language (deduplicated per order + kind). */
export async function notifyCustomer(payload: Payload, orderId: number, kind: NoticeKind, opts: { dedupe?: string; attachInvoice?: boolean } = {}) {
  const { order, data } = await noticeData(payload, orderId)
  const mail = orderNotice(kind, data)
  let attachInvoiceId: number | undefined
  if (opts.attachInvoice) {
    const inv = await payload.find({ collection: 'invoices', where: { order: { equals: orderId } }, limit: 1, overrideAccess: true, depth: 0 })
    attachInvoiceId = inv.docs[0]?.id as number | undefined
  }
  await queueEmail(payload, { template: `order-${kind}`, to: order.purchaserEmail, ...mail, locale: data.locale, orderId, attachInvoiceId, dedupeKey: `notice:${kind}:${orderId}${opts.dedupe ? `:${opts.dedupe}` : ''}` })
}

export async function notifyStaff(payload: Payload, orderId: number, stage: 'new' | 'paid') {
  const { order, data } = await noticeData(payload, orderId)
  const mail = staffOrderNotice(stage, { ...data, purchaserEmail: order.purchaserEmail, customerType: order.customerType ?? 'individual', companyName: order.companyName, adminUrl: `${siteUrl()}/admin/collections/orders/${orderId}` })
  await queueEmail(payload, { template: `staff-${stage}`, to: await recipientsFor(payload, 'orderRecipients'), ...mail, orderId, dedupeKey: `staff:${stage}:${orderId}` })
}

/** After payment is verified (gateway or bank check): order goes to review, invoice is issued, people are told. */
export async function afterPaymentVerified(payload: Payload, orderId: number, kind: 'payment_success' | 'bank_verified') {
  await rawQuery(payload, sql`UPDATE orders SET order_status = 'awaiting_review', updated_at = now() WHERE id = ${orderId} AND order_status IN ('submitted')`)
  await issueInvoiceFor(payload, orderId)
  await notifyCustomer(payload, orderId, kind, { attachInvoice: true })
  await notifyStaff(payload, orderId, 'paid')
}

/** Create a hosted checkout for an order (safe to call again after a failed/expired attempt). */
export async function startPayment(payload: Payload, orderId: number, accessToken: string) {
  const adapter = paymentAdapter()
  if (!adapter) throw new CheckoutUnavailable('payment_provider_not_configured')
  const order = await payload.findByID({ collection: 'orders', id: orderId, overrideAccess: true })
  if (order.paymentMethod === 'bank_transfer' || order.paymentMethod === 'paypal') return { redirectUrl: null as string | null, status: order.paymentStatus }
  if (['rejected', 'cancelled'].includes(order.orderStatus ?? '')) return { redirectUrl: null as string | null, status: order.paymentStatus }
  if (order.paymentStatus !== 'pending_payment') return { redirectUrl: null as string | null, status: order.paymentStatus }

  const base = siteUrl()
  const locale = (order.locale as 'ka' | 'en') || 'ka'
  const back = `${base}${orderPagePath(locale, accessToken)}`
  const session = await adapter.createCheckout({
    orderReference: order.reference,
    amountMinor: order.totalMinor,
    currency: 'GEL',
    description: (order.lines?.[0]?.description ?? (locale === 'ka' ? 'Aura Plus სასაჩუქრე ბარათი' : 'Aura Plus gift card')).slice(0, 120),
    locale,
    methods: ['card'],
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
      await afterPaymentVerified(payload, order.id as number, 'payment_success')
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
  if (state.status === 'failed' && order.paymentStatus === 'pending_payment') {
    await notifyCustomer(payload, order.id as number, 'payment_failed', { dedupe: state.providerOrderId })
  }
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
