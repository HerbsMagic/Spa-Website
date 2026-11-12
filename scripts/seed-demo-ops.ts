/**
 * DEVELOPMENT ONLY — sample operations data for the admin dashboard.
 *
 * Adds ~90 days of clearly-marked fake activity: gift card orders, payment
 * attempts, enquiries, newsletter sign-ups, privacy requests, email
 * notifications and audit events. Every record is identifiable:
 *   - references start with "DEMO-"
 *   - people are "Sample Guest N" at @example.com (a reserved, non-deliverable domain)
 * Records are written straight to the database (no hooks), so no emails,
 * invoices or payment calls are triggered.
 *
 * Run:    pnpm seed:demo            (adds sample data, replacing earlier samples)
 * Remove: pnpm seed:demo --remove   (deletes only the sample records)
 */
import { getPayload } from 'payload'
import config from '../src/payload.config'

if (['production', 'staging'].includes(process.env.APP_ENV ?? '') || process.env.NODE_ENV === 'production') {
  console.error('seed-demo-ops is development-only.')
  process.exit(1)
}
const db = process.env.DATABASE_URL ?? ''
if (db && !/@(localhost|127\.0\.0\.1)(:|\/)/.test(db)) {
  console.error('Refusing to write sample data: DATABASE_URL is not a local database.')
  process.exit(1)
}

const payload = await getPayload({ config })
const remove = process.argv.includes('--remove')

/* ---------- cleanup (also runs before every seed) ---------- */
async function wipe() {
  const byRef = { reference: { like: 'DEMO-' } }
  const orders = await payload.find({ collection: 'orders', where: byRef, limit: 5000, pagination: false, depth: 0, overrideAccess: true })
  const orderIds = orders.docs.map((o) => o.id)
  if (orderIds.length) await payload.db.deleteMany({ collection: 'payment-attempts', where: { order: { in: orderIds } } })
  await payload.db.deleteMany({ collection: 'notifications', where: { dedupeKey: { like: 'demo-' } } })
  await payload.db.deleteMany({ collection: 'audit-events', where: { reason: { equals: 'Sample data' } } })
  await payload.db.deleteMany({ collection: 'orders', where: byRef })
  await payload.db.deleteMany({ collection: 'enquiries', where: byRef })
  await payload.db.deleteMany({ collection: 'data-requests', where: byRef })
  await payload.db.deleteMany({ collection: 'newsletter-subscribers', where: { email: { like: '@example.com' } } })
}
await wipe()
if (remove) {
  console.log('Sample operations data removed.')
  process.exit(0)
}

/* ---------- deterministic randomness ---------- */
let seed = 20261105
const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296)
const pick = <T,>(list: readonly T[]) => list[Math.floor(rnd() * list.length)]
const weighted = <T,>(list: readonly [T, number][]) => {
  const total = list.reduce((s, [, w]) => s + w, 0)
  let r = rnd() * total
  for (const [v, w] of list) if ((r -= w) <= 0) return v
  return list[list.length - 1][0]
}
const DAY = 864e5
const now = Date.now()
const at = (daysAgo: number) => {
  const d = new Date(now - daysAgo * DAY)
  d.setHours(9 + Math.floor(rnd() * 11), Math.floor(rnd() * 60), 0, 0)
  return d.toISOString()
}
const iso = (t: number) => new Date(t).toISOString()

const procs = await payload.find({ collection: 'procedures', limit: 50, depth: 0, overrideAccess: true })
const programs = await payload.find({ collection: 'programs', limit: 20, depth: 0, overrideAccess: true })
const procIds = procs.docs.map((p) => p.id)
const progIds = programs.docs.map((p) => p.id)

let n = 0
const person = () => {
  n += 1
  return { name: `Sample Guest ${n}`, email: `sample.guest${n}@example.com` }
}
const counts: Record<string, number> = {}
const bump = (k: string) => (counts[k] = (counts[k] ?? 0) + 1)
const audit = async (action: string, entity: string, entityId: string | number, actorType: string, createdAt: string) => {
  await payload.db.create({ collection: 'audit-events', data: { action, entity, entityId: String(entityId), actorType, reason: 'Sample data', createdAt, updatedAt: createdAt } })
  bump('audit-events')
}

/* ---------- gift card orders + payments ---------- */
const VALUES = [5000, 10000, 15000, 20000, 30000]
let orderNo = 0
for (let d = 89; d >= 0; d--) {
  // more orders on weekends and in the last few weeks (gift season)
  const dow = new Date(now - d * DAY).getDay()
  const base = (dow === 5 || dow === 6 ? 2.2 : 1.1) * (d < 21 ? 1.6 : 1)
  const count = Math.floor(base + rnd() * 2)
  for (let k = 0; k < count; k++) {
    orderNo += 1
    const created = at(d)
    const p = person()
    const gift = rnd() < 0.72
    const value = pick(VALUES)
    const surcharge = Math.round(value * 0.02)
    const pay = d < 1 && rnd() < 0.5 ? 'pending_payment' : weighted([['paid', 86], ['cancelled', 7], ['refunded', 2], ['pending_payment', 5]] as const)
    const paidAt = pay === 'paid' || pay === 'refunded' ? iso(new Date(created).getTime() + 4 * 60e3) : null
    const ful = pay !== 'paid' ? (pay === 'cancelled' ? 'cancelled' : 'new') : d > 3 ? 'completed' : weighted([['awaiting_preparation', 2], ['new', 1], ['completed', 1]] as const)
    const order = await payload.db.create({
      collection: 'orders',
      data: {
        reference: `DEMO-${String(orderNo).padStart(4, '0')}`,
        paymentStatus: pay,
        fulfilmentStatus: ful,
        purpose: gift ? 'gift' : 'self',
        purchaserName: p.name,
        purchaserEmail: p.email,
        recipientName: gift ? `Sample Recipient ${orderNo}` : null,
        valueMinor: value,
        surchargeMinor: surcharge,
        totalMinor: value + surcharge,
        currency: 'GEL',
        paymentMethod: 'card',
        locale: rnd() < 0.7 ? 'ka' : 'en',
        paymentConfirmedBy: paidAt ? 'provider' : null,
        paidAt,
        completedAt: ful === 'completed' && paidAt ? iso(new Date(paidAt).getTime() + DAY) : null,
        staffNotes: 'Sample data',
        isTest: false,
        createdAt: created,
        updatedAt: created,
      },
    })
    bump('orders')
    const tries = pay === 'paid' && rnd() < 0.12 ? ['failed', 'succeeded'] : pay === 'paid' || pay === 'refunded' ? ['succeeded'] : pay === 'cancelled' ? ['expired'] : ['processing']
    for (const status of tries) {
      await payload.db.create({ collection: 'payment-attempts', data: { order: order.id, provider: 'sandbox', status, amountMinor: value + surcharge, currency: 'GEL', method: 'card', createdAt: created, updatedAt: created } })
      bump('payment-attempts')
    }
    if (paidAt) {
      await audit('order.paid', 'orders', order.id, 'provider', paidAt)
      for (const tpl of ['order-confirmation', 'staff-new-order'] as const) {
        const failed = rnd() < 0.015
        await payload.db.create({
          collection: 'notifications',
          data: { template: tpl, to: tpl === 'order-confirmation' ? p.email : 'orders@example.com', subject: `Sample ${tpl}`, status: failed ? 'dead' : 'sent', attempts: failed ? 3 : 1, lastError: failed ? 'Sample: mailbox unavailable' : null, sentAt: failed ? null : paidAt, order: order.id, dedupeKey: `demo-${tpl}-${order.id}`, createdAt: paidAt, updatedAt: paidAt },
        })
        bump('notifications')
      }
      if (ful === 'completed') await audit('order.completed', 'orders', order.id, 'staff', iso(new Date(paidAt).getTime() + DAY))
    }
    if (pay === 'refunded') await audit('order.refunded', 'orders', order.id, 'staff', iso(new Date(created).getTime() + 2 * DAY))
  }
}

/* ---------- enquiries ---------- */
let enqNo = 0
for (let d = 89; d >= 0; d--) {
  const count = Math.floor(rnd() * 3.2)
  for (let k = 0; k < count; k++) {
    enqNo += 1
    const created = at(d)
    const p = person()
    const kind = weighted([['general', 4], ['procedure', 5], ['program', 2], ['corporate', 1.5]] as const)
    const status =
      d < 3 ? weighted([['new', 6], ['in_progress', 2]] as const)
      : d < 14 ? weighted([['new', 1], ['in_progress', 4], ['proposal_sent', kind === 'corporate' ? 3 : 1], ['won', 2], ['closed', 1]] as const)
      : weighted([['won', 5], ['closed', 3], ['spam', 0.6], ['proposal_sent', kind === 'corporate' ? 1 : 0.2]] as const)
    const e = await payload.db.create({
      collection: 'enquiries',
      data: {
        reference: `DEMO-E${String(enqNo).padStart(4, '0')}`,
        kind,
        status,
        name: p.name,
        email: p.email,
        company: kind === 'corporate' ? `Sample Company ${enqNo}` : null,
        employeeCount: kind === 'corporate' ? pick(['10–50', '50–200', '200+']) : null,
        message: 'Sample enquiry for local testing.',
        preferredContact: pick(['email', 'phone', 'whatsapp']),
        procedure: kind === 'procedure' && procIds.length ? pick(procIds) : null,
        program: kind === 'program' && progIds.length ? pick(progIds) : null,
        sourcePath: pick(['/ka', '/en', '/ka/procedures', '/en/business', '/ka/contact']),
        locale: rnd() < 0.7 ? 'ka' : 'en',
        createdAt: created,
        updatedAt: created,
      },
    })
    bump('enquiries')
    if (status === 'won' || status === 'proposal_sent') await audit(`enquiry.${status}`, 'enquiries', e.id, 'staff', iso(new Date(created).getTime() + 2 * DAY))
  }
}

/* ---------- newsletter ---------- */
for (let d = 89; d >= 0; d--) {
  const count = Math.floor(rnd() * 3.6)
  for (let k = 0; k < count; k++) {
    const created = at(d)
    const p = person()
    const status = weighted([['confirmed', 8], ['pending', d < 2 ? 3 : 0.6], ['unsubscribed', 0.7]] as const)
    await payload.db.create({
      collection: 'newsletter-subscribers',
      data: { email: p.email, name: p.name, status, locale: rnd() < 0.7 ? 'ka' : 'en', consentVersion: 'sample', consentAt: created, confirmedAt: status !== 'pending' ? created : null, createdAt: created, updatedAt: created },
    })
    bump('newsletter-subscribers')
  }
}

/* ---------- privacy requests (one overdue, one due soon, rest done) ---------- */
const reqs: [number, string, string][] = [
  [40, 'access', 'completed'],
  [33, 'deletion', 'completed'],
  [27, 'marketing_opt_out', 'completed'],
  [34, 'access', 'in_progress'], // overdue
  [26, 'correction', 'identity_check'], // due within a week
  [4, 'deletion', 'received'],
]
for (const [i, [d, kind, status]] of reqs.entries()) {
  const created = at(d)
  const p = person()
  await payload.db.create({
    collection: 'data-requests',
    data: { reference: `DEMO-P${i + 1}`, email: p.email, name: p.name, kind, status, dueBy: iso(new Date(created).getTime() + 30 * DAY), details: 'Sample request for local testing.', createdAt: created, updatedAt: created },
  })
  bump('data-requests')
}

console.log('Sample operations data added (all marked DEMO- / @example.com):')
console.table(counts)
console.log('Remove it with: pnpm seed:demo --remove')
process.exit(0)
