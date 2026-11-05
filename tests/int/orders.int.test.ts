/**
 * Integration tests on a real PostgreSQL database (aura_test). They exercise the
 * business invariants of the gift card flow through the same code the site uses.
 * Requires the dev database: `pnpm db` (embedded PostgreSQL on 54329).
 */
import { randomUUID } from 'node:crypto'
import { beforeAll, describe, expect, it } from 'vitest'
import type { Payload, Where } from 'payload'

process.env.DATABASE_URL = process.env.TEST_DATABASE_URL || 'postgres://aura:aura@127.0.0.1:54329/aura_test'
process.env.PAYMENT_PROVIDER = 'dev-sandbox'
process.env.APP_ENV = 'development'
process.env.PRIVATE_STORAGE_DIR = '.private-storage-test'

let payload: Payload
let orders: typeof import('@/server/orders')
let sandbox: typeof import('@/server/payments/dev-sandbox')
let denomId: number

const input = (o: Partial<Record<string, unknown>> = {}) =>
  ({
    idempotencyKey: randomUUID(),
    denominationId: denomId,
    purpose: 'gift',
    purchaserName: 'Test Buyer',
    purchaserEmail: 'buyer@example.test',
    recipientName: 'Test Recipient',
    recipientEmail: '',
    personalMessage: '',
    method: 'card',
    acceptTerms: 'on',
    locale: 'en',
    ...o,
  }) as never

beforeAll(async () => {
  const { getPayload } = await import('payload')
  const config = (await import('@/payload.config')).default
  payload = await getPayload({ config })
  orders = await import('@/server/orders')
  sandbox = await import('@/server/payments/dev-sandbox')
  await payload.updateGlobal({ slug: 'gift-card-settings', overrideAccess: true, data: { checkoutEnabled: true, methods: ['card'], surcharge: { enabled: false, basisPoints: 0 }, invoice: { prefix: 'AP' } } })
  await payload.updateGlobal({ slug: 'notification-settings', overrideAccess: true, data: { orderRecipients: [{ email: 'orders@example.test' }], alertRecipients: [{ email: 'alerts@example.test' }] } })
  const existing = await payload.find({ collection: 'gift-denominations', where: { amountMinor: { equals: 10000 } }, overrideAccess: true })
  denomId = (existing.docs[0] ?? (await payload.create({ collection: 'gift-denominations', overrideAccess: true, data: { amountMinor: 10000, label: '₾100', currency: 'GEL', active: true } }))).id as number
})

describe('order creation', () => {
  it('is idempotent for the same key (double click / retry)', async () => {
    const i = input()
    const a = await orders.createGiftOrder(payload, i)
    const b = await orders.createGiftOrder(payload, i)
    expect(b.orderId).toBe(a.orderId)
    expect(b.reused).toBe(true)
  })

  it('allocates unique, gap-free invoice numbers under concurrency', async () => {
    const results = await Promise.all(Array.from({ length: 8 }, () => orders.createGiftOrder(payload, input())))
    const docs = await Promise.all(results.map((r) => payload.findByID({ collection: 'orders', id: r.orderId, overrideAccess: true })))
    const nums = docs.map((d) => Number(String(d.invoiceNumber).split('-').pop()))
    expect(new Set(nums).size).toBe(8)
    const sorted = [...nums].sort((x, y) => x - y)
    expect(sorted[7]! - sorted[0]!).toBe(7) // consecutive
    const invoices = await payload.count({ collection: 'invoices', where: { order: { in: results.map((r) => r.orderId) } }, overrideAccess: true })
    expect(invoices.totalDocs).toBe(8)
  })

  it('stores amounts as an immutable snapshot and never starts as paid', async () => {
    const r = await orders.createGiftOrder(payload, input())
    const o = await payload.findByID({ collection: 'orders', id: r.orderId, overrideAccess: true })
    expect(o.paymentStatus).toBe('pending_payment')
    expect(o.fulfilmentStatus).toBe('new')
    expect(o.valueMinor).toBe(10000)
    expect(o.totalMinor).toBe(10000)
    expect(o.isTest).toBe(true)
  })

  it('rejects gift orders without a recipient name', () => {
    const parsed = orders.giftOrderSchema.safeParse({ ...(input({ recipientName: '' }) as object), denominationId: String(denomId) })
    expect(parsed.success).toBe(false)
  })
})

describe('payment confirmation', () => {
  async function orderWithAttempt() {
    const r = await orders.createGiftOrder(payload, input())
    await orders.startPayment(payload, r.orderId, r.accessToken)
    const att = await payload.find({ collection: 'payment-attempts', where: { order: { equals: r.orderId } }, overrideAccess: true })
    return { ...r, providerOrderId: att.docs[0]!.providerOrderId! }
  }

  it('does not mark paid on a failed or pending provider state', async () => {
    const r = await orderWithAttempt()
    const state = await new sandbox.DevSandboxAdapter().getPaymentState(r.providerOrderId)
    await orders.applyProviderState(payload, state, 'status_check')
    const o = await payload.findByID({ collection: 'orders', id: r.orderId, overrideAccess: true })
    expect(o.paymentStatus).toBe('pending_payment')
  })

  it('marks paid exactly once and waits for manual staff confirmation', async () => {
    const r = await orderWithAttempt()
    sandbox.sandboxStore.get(r.providerOrderId)!.status = 'succeeded'
    const state = await new sandbox.DevSandboxAdapter().getPaymentState(r.providerOrderId)
    const first = await orders.applyProviderState(payload, state, 'callback')
    const second = await orders.applyProviderState(payload, state, 'callback')
    expect(first.outcome).toBe('paid')
    expect(second.outcome).toBe('already_applied')
    const o = await payload.findByID({ collection: 'orders', id: r.orderId, overrideAccess: true })
    expect(o.paymentStatus).toBe('paid')
    expect(o.fulfilmentStatus).toBe('new') // business confirms manually
    expect(o.paymentConfirmedBy).toBe('provider')
    const where = (t: string): Where => ({ and: [{ order: { equals: r.orderId } }, { template: { equals: t } }] })
    expect((await payload.count({ collection: 'notifications', where: where('order-confirmed'), overrideAccess: true })).totalDocs).toBe(0)
    // Staff confirm -> preparation + customer confirmation email + audit
    const ops = { id: 1, collection: 'users', roles: ['operations'], email: 'ops@test' } as never
    await payload.update({ collection: 'orders', id: r.orderId, overrideAccess: false, user: ops, data: { fulfilmentStatus: 'awaiting_preparation' } })
    const c = await payload.findByID({ collection: 'orders', id: r.orderId, overrideAccess: true })
    expect(c.fulfilmentStatus).toBe('awaiting_preparation')
    expect(c.confirmedBy).toBe('ops@test')
    expect((await payload.count({ collection: 'notifications', where: where('order-confirmed'), overrideAccess: true })).totalDocs).toBe(1)
    const conf = await payload.count({ collection: 'audit-events', where: { and: [{ action: { equals: 'order.confirmed' } }, { entityId: { equals: String(r.orderId) } }] }, overrideAccess: true })
    expect(conf.totalDocs).toBe(1)
    const audits = await payload.count({ collection: 'audit-events', where: { and: [{ action: { equals: 'order.paid' } }, { entityId: { equals: String(r.orderId) } }] }, overrideAccess: true })
    expect(audits.totalDocs).toBe(1)
  })

  it('refuses confirmations whose amount does not match the order', async () => {
    const r = await orderWithAttempt()
    const state = { ...(await new sandbox.DevSandboxAdapter().getPaymentState(r.providerOrderId)), status: 'succeeded' as const, amountMinor: 1 }
    const res = await orders.applyProviderState(payload, state, 'callback')
    expect(res.outcome).toBe('mismatch')
    const o = await payload.findByID({ collection: 'orders', id: r.orderId, overrideAccess: true })
    expect(o.paymentStatus).toBe('pending_payment')
  })

  it('dedupes repeated provider events', async () => {
    const key = `test:${randomUUID()}`
    const a = await orders.recordProviderEvent(payload, { provider: 'dev-sandbox', kind: 'callback', dedupeKey: key })
    const b = await orders.recordProviderEvent(payload, { provider: 'dev-sandbox', kind: 'callback', dedupeKey: key })
    expect(a.duplicate).toBe(false)
    expect(b.duplicate).toBe(true)
  })

  it('rejects forged sandbox callbacks', async () => {
    const adapter = new sandbox.DevSandboxAdapter()
    await expect(adapter.parseCallback('{"order_id":"x","nonce":"1"}', new Headers({ 'x-sandbox-signature': 'bad' }))).rejects.toThrow()
  })
})

describe('access control', () => {
  it('editors cannot read orders; anonymous visitors cannot read orders or drafts', async () => {
    const editor = { id: 999999, collection: 'users', roles: ['editor'] } as never
    await expect(payload.find({ collection: 'orders', overrideAccess: false, user: editor })).rejects.toThrow()
    await expect(payload.find({ collection: 'orders', overrideAccess: false })).rejects.toThrow()
    const draft = await payload.create({ collection: 'faqs', overrideAccess: true, draft: true, data: { question: 'Hidden draft', answer: { root: { type: 'root', children: [], direction: null, format: '', indent: 0, version: 1 } }, topic: 'general', _status: 'draft' } as never })
    const pub = await payload.find({ collection: 'faqs', overrideAccess: false, where: { id: { equals: draft.id } } })
    expect(pub.docs.length).toBe(0)
  })

  it('manual payment override needs owner role, a reason and evidence, and is audited', async () => {
    const r = await orders.createGiftOrder(payload, input())
    const ops = { id: 1, collection: 'users', roles: ['operations'], email: 'ops@test' } as never
    const owner = { id: 2, collection: 'users', roles: ['owner'], email: 'owner@test' } as never
    await expect(payload.update({ collection: 'orders', id: r.orderId, overrideAccess: false, user: ops, data: { paymentStatus: 'paid', overrideReason: 'Paid at reception desk', overrideEvidence: 'Receipt 12' } })).rejects.toThrow()
    await expect(payload.update({ collection: 'orders', id: r.orderId, overrideAccess: false, user: owner, data: { paymentStatus: 'paid' } })).rejects.toThrow()
    await payload.update({ collection: 'orders', id: r.orderId, overrideAccess: false, user: owner, data: { paymentStatus: 'paid', overrideReason: 'Paid at reception desk', overrideEvidence: 'Receipt 12' } })
    const o = await payload.findByID({ collection: 'orders', id: r.orderId, overrideAccess: true })
    expect(o.paymentStatus).toBe('paid')
    expect(o.paymentConfirmedBy).toBe('manual')
    const a = await payload.find({ collection: 'audit-events', where: { and: [{ action: { equals: 'order.payment_override' } }, { entityId: { equals: String(r.orderId) } }] }, overrideAccess: true })
    expect(a.docs[0]?.reason).toBe('Paid at reception desk')
  })

  it('blocks gift card preparation before payment', async () => {
    const r = await orders.createGiftOrder(payload, input())
    const ops = { id: 1, collection: 'users', roles: ['operations'], email: 'ops@test' } as never
    await expect(payload.update({ collection: 'orders', id: r.orderId, overrideAccess: false, user: ops, data: { fulfilmentStatus: 'completed' } })).rejects.toThrow()
  })

  it('audit log is append-only', async () => {
    const ev = await payload.find({ collection: 'audit-events', limit: 1, overrideAccess: true })
    const owner = { id: 2, collection: 'users', roles: ['owner'] } as never
    await expect(payload.update({ collection: 'audit-events', id: ev.docs[0]!.id, overrideAccess: false, user: owner, data: { reason: 'tamper' } })).rejects.toThrow()
    await expect(payload.delete({ collection: 'audit-events', id: ev.docs[0]!.id, overrideAccess: false, user: owner })).rejects.toThrow()
  })
})

describe('checkout readiness', () => {
  it('refuses checkout when no business recipient is configured', async () => {
    await payload.updateGlobal({ slug: 'notification-settings', overrideAccess: true, data: { orderRecipients: [], alertRecipients: [] } })
    await payload.updateGlobal({ slug: 'site-settings', overrideAccess: true, data: { email: null } as never })
    await expect(orders.createGiftOrder(payload, input())).rejects.toThrow(/order_recipients_missing/)
    await payload.updateGlobal({ slug: 'notification-settings', overrideAccess: true, data: { orderRecipients: [{ email: 'orders@example.test' }], alertRecipients: [{ email: 'alerts@example.test' }] } })
  })
})

describe('invoice + notification jobs', () => {
  it('generates an invoice PDF and queues business + customer emails with it attached', async () => {
    const r = await orders.createGiftOrder(payload, input({ locale: 'ka', purchaserName: 'ნინო ტესტი' }))
    // Drain the queue (earlier tests leave jobs too) until this order's invoice exists.
    let inv = await payload.find({ collection: 'invoices', where: { order: { equals: r.orderId } }, overrideAccess: true, showHiddenFields: true })
    for (let i = 0; i < 20 && !inv.docs[0]?.filePath; i++) {
      await payload.jobs.run({ queue: 'default', limit: 100 })
      inv = await payload.find({ collection: 'invoices', where: { order: { equals: r.orderId } }, overrideAccess: true, showHiddenFields: true })
    }
    await payload.jobs.run({ queue: 'default', limit: 100 })
    expect(inv.docs[0]?.filePath).toMatch(/\.pdf$/)
    const { getPrivate } = await import('@/server/storage')
    const pdf = await getPrivate(inv.docs[0]!.filePath!)
    expect(pdf.subarray(0, 5).toString()).toBe('%PDF-')
    const notes = await payload.find({ collection: 'notifications', where: { order: { equals: r.orderId } }, overrideAccess: true })
    const templates = notes.docs.map((n) => n.template).sort()
    expect(templates).toContain('order-business')
    expect(templates).toContain('order-customer')
    expect(notes.docs.every((n) => n.attachInvoice)).toBe(true)
  })
})
