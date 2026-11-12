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
let actions: typeof import('@/server/order-actions')

const input = (o: Partial<Record<string, unknown>> = {}) =>
  ({
    idempotencyKey: randomUUID(),
    kind: 'gift_card',
    customerType: 'individual',
    quantity: 1,
    purchaserPhone: '',
    companyName: '',
    companyId: '',
    companyAddress: '',
    companyContact: '',
    denominationId: denomId,
    purpose: 'gift',
    purchaserName: 'Test Buyer',
    purchaserEmail: 'buyer@example.test',
    recipientName: 'Test Recipient',
    recipientEmail: '',
    personalMessage: '',
    method: 'visa',
    acceptTerms: 'on',
    locale: 'en',
    ...o,
  }) as never

beforeAll(async () => {
  // Start every run from an empty test database. A fresh schema push never asks the
  // interactive "create or rename column?" questions that hang a non-interactive run.
  const { Client } = await import('pg')
  const db = new Client({ connectionString: process.env.DATABASE_URL })
  await db.connect()
  await db.query('DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public;')
  await db.end()

  const { getPayload } = await import('payload')
  const config = (await import('@/payload.config')).default
  payload = await getPayload({ config })
  orders = await import('@/server/orders')
  sandbox = await import('@/server/payments/dev-sandbox')
  actions = await import('@/server/order-actions')
  await payload.updateGlobal({ slug: 'gift-card-settings', overrideAccess: true, data: { checkoutEnabled: true, methods: ['bank_transfer', 'visa', 'mastercard', 'amex'], invoiceTrigger: 'on_payment', amexFee: { enabled: false, basisPoints: 300 }, bank: { bankName: 'Test Bank', accountHolder: 'Aura Plus', iban: 'GE81BG0000000613646960' }, surcharge: { enabled: false, basisPoints: 0 }, invoice: { prefix: 'AP' } } as never })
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
    // The number is reserved now; the invoice itself is only issued once payment is verified.
    const invoices = await payload.count({ collection: 'invoices', where: { order: { in: results.map((r) => r.orderId) } }, overrideAccess: true })
    expect(invoices.totalDocs).toBe(0)
  })

  it('stores amounts as an immutable snapshot and never starts as paid', async () => {
    const r = await orders.createGiftOrder(payload, input())
    const o = await payload.findByID({ collection: 'orders', id: r.orderId, overrideAccess: true })
    expect(o.paymentStatus).toBe('pending_payment')
    expect(o.orderStatus).toBe('submitted')
    expect(o.fulfilmentStatus).toBe('new')
    expect(o.valueMinor).toBe(10000)
    expect(o.totalMinor).toBe(10000)
    expect(o.isTest).toBe(true)
  })

  it('never accepts PayPal, and charges no AMEX fee until it is approved', async () => {
    await expect(orders.createGiftOrder(payload, input({ method: 'paypal' }))).rejects.toThrow(/method_unavailable/)
    const r = await orders.createGiftOrder(payload, input({ method: 'amex' }))
    const o = await payload.findByID({ collection: 'orders', id: r.orderId, overrideAccess: true })
    expect(o.surchargeMinor).toBe(0)
    expect(o.totalMinor).toBe(10000)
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
    expect(o.orderStatus).toBe('awaiting_review') // never auto-confirmed
    expect(o.fulfilmentStatus).toBe('new')
    expect(o.paymentConfirmedBy).toBe('provider')
    const inv = await payload.count({ collection: 'invoices', where: { order: { equals: r.orderId } }, overrideAccess: true })
    expect(inv.totalDocs).toBe(1) // issued on payment
    const where = (t: string): Where => ({ and: [{ order: { equals: r.orderId } }, { template: { equals: t } }] })
    expect((await payload.count({ collection: 'notifications', where: where('order-confirmed'), overrideAccess: true })).totalDocs).toBe(0)
    // Staff "Confirm" action -> preparation + customer confirmation email + audit
    await actions.runOrderAction(payload, { id: r.orderId, action: 'confirm', user: { id: 1, email: 'ops@test', roles: ['operations'] } })
    const c = await payload.findByID({ collection: 'orders', id: r.orderId, overrideAccess: true })
    expect(c.orderStatus).toBe('confirmed')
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

describe('bank transfer', () => {
  const staff = { id: 1, email: 'ops@test', roles: ['operations'] }

  it('waits for staff to verify the transfer; verification is not confirmation', async () => {
    const r = await orders.createGiftOrder(payload, input({ method: 'bank_transfer' }))
    const o = await payload.findByID({ collection: 'orders', id: r.orderId, overrideAccess: true })
    expect(o.paymentStatus).toBe('awaiting_bank_verification')
    expect((await orders.startPayment(payload, r.orderId, r.accessToken)).redirectUrl).toBeNull()
    await expect(actions.runOrderAction(payload, { id: r.orderId, action: 'confirm', user: staff })).rejects.toThrow()
    await expect(actions.runOrderAction(payload, { id: r.orderId, action: 'verify_bank_transfer', evidence: '', user: staff })).rejects.toThrow(/transaction reference/)
    await actions.runOrderAction(payload, { id: r.orderId, action: 'verify_bank_transfer', evidence: 'BOG stmt 4411', user: staff })
    const v = await payload.findByID({ collection: 'orders', id: r.orderId, overrideAccess: true })
    expect(v.paymentStatus).toBe('paid')
    expect(v.orderStatus).toBe('awaiting_review')
    expect(v.bankTransactionRef).toBe('BOG stmt 4411')
    expect((await payload.count({ collection: 'invoices', where: { order: { equals: r.orderId } }, overrideAccess: true })).totalDocs).toBe(1)
    const ev = await payload.count({ collection: 'audit-events', where: { and: [{ action: { equals: 'order.bank_verified' } }, { entityId: { equals: String(r.orderId) } }] }, overrideAccess: true })
    expect(ev.totalDocs).toBe(1)
  })

  it('reject and clarification need a reason the customer can read', async () => {
    const r = await orders.createGiftOrder(payload, input({ method: 'bank_transfer' }))
    await expect(actions.runOrderAction(payload, { id: r.orderId, action: 'reject', reason: 'no', user: staff })).rejects.toThrow()
    await actions.runOrderAction(payload, { id: r.orderId, action: 'request_clarification', reason: 'Please confirm the recipient name.', user: staff })
    const o = await payload.findByID({ collection: 'orders', id: r.orderId, overrideAccess: true })
    expect(o.orderStatus).toBe('awaiting_clarification')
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
  it('issues the invoice PDF after payment is verified and emails it to the customer', async () => {
    const r = await orders.createGiftOrder(payload, input({ locale: 'ka', purchaserName: 'ნინო ტესტი', method: 'bank_transfer' }))
    await actions.runOrderAction(payload, { id: r.orderId, action: 'verify_bank_transfer', evidence: 'BOG stmt 9001', user: { id: 1, email: 'ops@test', roles: ['operations'] } })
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
    expect(templates).toEqual(expect.arrayContaining(['order-received', 'staff-new', 'order-bank_verified', 'staff-paid']))
    // The customer's "bank transfer verified" email carries the invoice.
    expect(notes.docs.find((n) => n.template === 'order-bank_verified')?.attachInvoice).toBeTruthy()
  })
})
