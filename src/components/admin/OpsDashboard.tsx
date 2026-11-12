import type { Payload, TypedUser, Where } from 'payload'
import { hasRole, type Role } from '@/access/roles'
import { OpsDashboardClient, type OpsData } from './OpsDashboardClient'

/**
 * Operations overview shown at the top of the admin dashboard.
 * Visible to owner / operations / analyst only (editors never see customer data).
 * Every query runs with the signed-in user's own access rules, and only
 * aggregates plus reference numbers reach the browser: no names, emails or messages.
 */

const DAYS = 180 // enough history for a 90-day range plus its previous period
const TZ = 'Asia/Tbilisi'
const dayKey = (d: string | Date) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date(d))

async function load<T>(payload: Payload, user: TypedUser, collection: string, where: Where, select: Record<string, true>, limit = 5000, sort?: string): Promise<T[]> {
  try {
    const res = await payload.find({
      collection: collection as never,
      where,
      select: select as never,
      limit,
      sort,
      pagination: limit <= 100,
      depth: 0,
      overrideAccess: false,
      user,
    })
    return res.docs as T[]
  } catch {
    return [] // no access to this collection for this role
  }
}

type Order = { reference: string; paymentStatus: string; fulfilmentStatus: string; purpose: string; totalMinor: number; isTest?: boolean | null; paidAt?: string | null; createdAt: string }
type Enquiry = { reference?: string | null; kind: string; status: string; createdAt: string; procedure?: number | null }
type Sub = { status: string; createdAt: string; confirmedAt?: string | null }
type DataReq = { reference?: string | null; kind: string; status: string; dueBy?: string | null; createdAt: string }
type Note = { status: string; template: string; createdAt: string }
type Attempt = { status: string; createdAt: string }
type Audit = { id: number; action: string; entity: string; entityId: string; actorType: string; createdAt: string }

export async function OpsDashboard({ payload, user }: { payload: Payload; user?: TypedUser | null }) {
  if (!user || !hasRole(user as { roles?: Role[] }, 'owner', 'operations', 'analyst')) return null

  const since = new Date(Date.now() - DAYS * 864e5).toISOString()
  const recent: Where = { createdAt: { greater_than_equal: since } }

  const [orders, enquiries, subs, dataReqs, notes, attempts, audit, openEnquiries, openDataReqs, queue] = await Promise.all([
    load<Order>(payload, user, 'orders', recent, { reference: true, paymentStatus: true, fulfilmentStatus: true, purpose: true, totalMinor: true, isTest: true, paidAt: true, createdAt: true }),
    load<Enquiry>(payload, user, 'enquiries', recent, { reference: true, kind: true, status: true, createdAt: true, procedure: true }),
    load<Sub>(payload, user, 'newsletter-subscribers', recent, { status: true, createdAt: true, confirmedAt: true }),
    load<DataReq>(payload, user, 'data-requests', recent, { reference: true, kind: true, status: true, dueBy: true, createdAt: true }),
    load<Note>(payload, user, 'notifications', recent, { status: true, template: true, createdAt: true }),
    load<Attempt>(payload, user, 'payment-attempts', recent, { status: true, createdAt: true }),
    load<Audit>(payload, user, 'audit-events', {}, { action: true, entity: true, entityId: true, actorType: true, createdAt: true }, 40, '-createdAt'),
    // pipeline and open work are "right now" figures, not limited to the window
    load<Enquiry>(payload, user, 'enquiries', { status: { in: ['new', 'in_progress', 'proposal_sent'] } }, { reference: true, kind: true, status: true, createdAt: true }),
    load<DataReq>(payload, user, 'data-requests', { status: { in: ['received', 'identity_check', 'in_progress'] } }, { reference: true, kind: true, status: true, dueBy: true, createdAt: true }),
    load<Order>(payload, user, 'orders', { paymentStatus: { equals: 'paid' }, fulfilmentStatus: { in: ['new', 'awaiting_preparation'] } }, { reference: true, paymentStatus: true, fulfilmentStatus: true, purpose: true, totalMinor: true, isTest: true, paidAt: true, createdAt: true }),
  ])

  const now = Date.now()
  const procIds = Array.from(new Set(enquiries.map((e) => e.procedure).filter((v): v is number => typeof v === 'number')))
  const procs = procIds.length
    ? await load<{ id: number; title: string; slug: string }>(payload, user, 'procedures', { id: { in: procIds } }, { title: true, slug: true }, 100)
    : []
  const data: OpsData = {
    generatedAt: new Date().toISOString(),
    today: dayKey(new Date()),
    days: DAYS,
    orders: orders.map((o) => ({
      ref: o.reference,
      pay: o.paymentStatus,
      ful: o.fulfilmentStatus,
      gift: o.purpose === 'gift',
      total: o.totalMinor,
      test: Boolean(o.isTest),
      day: dayKey(o.createdAt),
      paidDay: o.paidAt ? dayKey(o.paidAt) : null,
      ageH: (now - new Date(o.createdAt).getTime()) / 36e5,
    })),
    enquiries: enquiries.map((e) => ({ kind: e.kind, status: e.status, day: dayKey(e.createdAt), procedure: typeof e.procedure === 'number' ? e.procedure : null })),
    procedures: Object.fromEntries(procs.map((p) => [p.id, p.title])),
    userName: ((user as { name?: string | null }).name || '').split(' ')[0] || null,
    hour: Number(new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: 'numeric', hourCycle: 'h23' }).format(new Date())),
    subscribers: subs.map((s) => ({ status: s.status, day: dayKey(s.confirmedAt ?? s.createdAt) })),
    payments: attempts.map((a) => ({ status: a.status, day: dayKey(a.createdAt) })),
    emails: notes.map((n) => ({ status: n.status, day: dayKey(n.createdAt) })),
    dataRequests: dataReqs.map((d) => ({ kind: d.kind, status: d.status, day: dayKey(d.createdAt) })),
    pipeline: openEnquiries.map((e) => ({ status: e.status, kind: e.kind, ref: e.reference ?? '', ageD: (now - new Date(e.createdAt).getTime()) / 864e5 })),
    openRequests: openDataReqs.map((d) => ({ ref: d.reference ?? '', kind: d.kind, dueInD: d.dueBy ? (new Date(d.dueBy).getTime() - now) / 864e5 : null })),
    queue: queue.filter((o) => !o.isTest).map((o) => ({ ref: o.reference, gift: o.purpose === 'gift', ageH: (now - new Date(o.paidAt ?? o.createdAt).getTime()) / 36e5 })),
    activity: audit.map((a) => ({ id: a.id, action: a.action, entity: a.entity, entityId: a.entityId, actor: a.actorType, at: a.createdAt })),
  }

  return <OpsDashboardClient data={data} />
}
