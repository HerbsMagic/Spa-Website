import type { TaskConfig } from 'payload'
import { siteUrl } from '@/lib/env'
import { renderInvoicePdf, type InvoiceSnapshot } from '@/server/invoice/pdf'
import { existsPrivate, getPrivate, putPrivate } from '@/server/storage'
import { queueEmail, recipientsFor } from '@/server/email/outbox'
import { alertEmail, orderBusinessEmail, orderCustomerEmail } from '@/server/email/templates'
import { applyProviderState, recordProviderEvent } from '@/server/orders'
import { paymentAdapter } from '@/server/payments'

const MAX_EMAIL_ATTEMPTS = 6

/** Render the invoice PDF once (immutable), then queue business + customer emails with it attached. */
const issueInvoice: TaskConfig<'issueInvoice'> = {
  slug: 'issueInvoice',
  retries: { attempts: 5, backoff: { type: 'exponential', delay: 5_000 } },
  inputSchema: [{ name: 'orderId', type: 'text', required: true }],
  handler: async ({ input, req }) => {
    const payload = req.payload
    const order = await payload.findByID({ collection: 'orders', id: input.orderId, overrideAccess: true, depth: 0 })
    const invRes = await payload.find({ collection: 'invoices', where: { order: { equals: order.id } }, overrideAccess: true, limit: 1, showHiddenFields: true })
    const invoice = invRes.docs[0]
    if (!invoice) throw new Error(`No invoice record for order ${order.id}`)

    const year = new Date(invoice.issuedAt).getUTCFullYear()
    const rel = `invoices/${year}/${invoice.number}.pdf`
    if (!invoice.filePath || !(await existsPrivate(rel))) {
      let sha256: string
      if (await existsPrivate(rel)) {
        sha256 = (await import('node:crypto')).createHash('sha256').update(await getPrivate(rel)).digest('hex')
      } else {
        const pdf = await renderInvoicePdf(invoice.snapshot as InvoiceSnapshot)
        sha256 = (await putPrivate(rel, pdf)).sha256
      }
      await payload.update({ collection: 'invoices', id: invoice.id, overrideAccess: true, data: { filePath: rel, sha256 } })
    }

    const settings = await payload.findGlobal({ slug: 'notification-settings', overrideAccess: true, locale: (order.locale as 'ka') || 'ka' })
    const base = {
      reference: order.reference,
      invoiceNumber: invoice.number,
      createdAt: order.createdAt,
      purpose: order.purpose as 'self' | 'gift',
      purchaserName: order.purchaserName,
      purchaserEmail: order.purchaserEmail,
      recipientName: order.recipientName,
      recipientEmail: order.recipientEmail,
      personalMessage: order.personalMessage,
      valueMinor: order.valueMinor,
      surchargeMinor: order.surchargeMinor,
      totalMinor: order.totalMinor,
      currency: 'GEL' as const,
      paymentStatus: order.paymentStatus,
      locale: ((order.locale as 'ka' | 'en') || 'ka'),
      orderUrl: `${siteUrl()}/${order.locale || 'ka'}/gift-cards`,
      isTest: Boolean(order.isTest),
      extraIntro: settings.templates?.orderIntro ?? null,
    }
    const biz = orderBusinessEmail(base)
    await queueEmail(payload, {
      template: 'order-business',
      to: await recipientsFor(payload, 'orderRecipients'),
      ...biz,
      orderId: order.id,
      attachInvoiceId: invoice.id,
      dedupeKey: `order-biz:${order.id}`,
    })
    const cust = orderCustomerEmail(base)
    await queueEmail(payload, {
      template: 'order-customer',
      to: order.purchaserEmail,
      ...cust,
      locale: base.locale,
      orderId: order.id,
      attachInvoiceId: invoice.id,
      dedupeKey: `order-cust:${order.id}`,
    })
    return { output: {} }
  },
}

const sendEmail: TaskConfig<'sendEmail'> = {
  slug: 'sendEmail',
  retries: { attempts: MAX_EMAIL_ATTEMPTS, backoff: { type: 'exponential', delay: 30_000 } },
  inputSchema: [{ name: 'notificationId', type: 'text', required: true }],
  handler: async ({ input, req }) => {
    const payload = req.payload
    const n = await payload.findByID({ collection: 'notifications', id: input.notificationId, overrideAccess: true, depth: 0, showHiddenFields: true })
    if (n.status === 'sent') return { output: {} } // idempotent
    const attachments: { filename: string; content: Buffer; contentType: string }[] = []
    if (n.attachInvoice) {
      const inv = await payload.findByID({ collection: 'invoices', id: n.attachInvoice as number, overrideAccess: true, showHiddenFields: true })
      if (!inv.filePath) throw new Error('Invoice PDF not generated yet')
      attachments.push({ filename: `${inv.number}.pdf`, content: await getPrivate(inv.filePath), contentType: 'application/pdf' })
    }
    const attempts = (n.attempts ?? 0) + 1
    try {
      const info = (await payload.sendEmail({ to: n.to, subject: n.subject, html: n.html ?? '', text: n.text ?? '', attachments })) as { messageId?: string } | undefined
      await payload.update({
        collection: 'notifications',
        id: n.id,
        overrideAccess: true,
        data: { status: 'sent', attempts, sentAt: new Date().toISOString(), providerMessageId: info?.messageId ?? null, lastError: null, resend: false },
      })
    } catch (err) {
      const terminal = attempts >= MAX_EMAIL_ATTEMPTS
      await payload.update({
        collection: 'notifications',
        id: n.id,
        overrideAccess: true,
        data: { status: terminal ? 'dead' : 'failed', attempts, lastError: String((err as Error).message).slice(0, 1000) },
      })
      if (terminal && n.template !== 'alert') {
        const a = alertEmail(`Email delivery failed: ${n.subject}`, `The ${n.template} email to ${n.to} failed ${attempts} times. Open Operations → Email notifications to review and resend.`)
        await queueEmail(payload, { template: 'alert', to: await recipientsFor(payload, 'alertRecipients'), ...a, dedupeKey: `alert:email:${n.id}` })
      }
      throw err
    }
    return { output: {} }
  },
}

/** Every 10 minutes: ask the provider about attempts that never received a confirmation callback. */
const reconcilePayments: TaskConfig<'reconcilePayments'> = {
  slug: 'reconcilePayments',
  schedule: [{ cron: '0 */10 * * * *', queue: 'default' }],
  handler: async ({ req }) => {
    const payload = req.payload
    const adapter = paymentAdapter()
    if (!adapter || adapter.isSandbox) return { output: {} }
    const cutoff = new Date(Date.now() - 2 * 60_000).toISOString()
    const since = new Date(Date.now() - 3 * 864e5).toISOString()
    const open = await payload.find({
      collection: 'payment-attempts',
      where: {
        and: [
          { provider: { equals: adapter.id } },
          { status: { in: ['created', 'processing'] } },
          { createdAt: { less_than: cutoff } },
          { createdAt: { greater_than: since } },
        ],
      },
      overrideAccess: true,
      limit: 50,
      depth: 0,
    })
    for (const a of open.docs) {
      if (!a.providerOrderId) continue
      try {
        const state = await adapter.getPaymentState(a.providerOrderId)
        await recordProviderEvent(payload, {
          provider: adapter.id,
          kind: 'reconciliation',
          dedupeKey: `${adapter.id}:recon:${a.providerOrderId}:${state.rawStatus}`,
          providerOrderId: a.providerOrderId,
          payload: { status: state.rawStatus },
        })
        await applyProviderState(payload, state, 'reconciliation')
      } catch (err) {
        payload.logger.warn({ msg: 'reconcile failed', providerOrderId: a.providerOrderId, err: (err as Error).message })
      }
    }
    return { output: {} }
  },
}

/**
 * Daily retention. Periods are conservative defaults pending legal approval (OD-15):
 * unconfirmed newsletter sign-ups after 30 days, anonymous consent logs after 13
 * months, sent email bodies after 180 days. Orders and invoices are financial
 * records and are not deleted here.
 */
const retention: TaskConfig<'retention'> = {
  slug: 'retention',
  schedule: [{ cron: '0 30 3 * * *', queue: 'default' }],
  handler: async ({ req }) => {
    const payload = req.payload
    const days = (d: number) => new Date(Date.now() - d * 864e5).toISOString()
    await payload.delete({ collection: 'newsletter-subscribers', where: { and: [{ status: { equals: 'pending' } }, { createdAt: { less_than: days(30) } }] }, overrideAccess: true })
    await payload.delete({ collection: 'consent-records', where: { createdAt: { less_than: days(395) } }, overrideAccess: true })
    await payload.update({
      collection: 'notifications',
      where: { and: [{ status: { equals: 'sent' } }, { sentAt: { less_than: days(180) } }] },
      data: { html: '[removed by retention policy]', text: '[removed by retention policy]' },
      overrideAccess: true,
    })
    return { output: {} }
  },
}

export const tasks = [issueInvoice, sendEmail, reconcilePayments, retention]
