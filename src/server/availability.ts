import type { Payload } from 'payload'

/*
 * Appointment availability. All business times are Tbilisi time (UTC+4, no DST).
 * A slot is free when it fits inside working hours, is far enough ahead, does not
 * fall on a closed date or time off, and does not overlap a held appointment
 * (paid, awaiting bank verification, or a recent unpaid card checkout).
 * Free slots are still only *requested* until Aura Plus confirms the order.
 */

export const TZ_OFFSET_MIN = 4 * 60
const DAY_KEYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] as const

type Hours = { days?: string[] | null; opens: string; closes: string }[]

const toMin = (hhmm: string) => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim())
  return m ? Number(m[1]) * 60 + Number(m[2]) : NaN
}
export const fmtTime = (min: number) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`

/** UTC instant for a Tbilisi wall-clock date + minutes since midnight. */
export function tbilisiInstant(date: string, minutes: number): Date {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(Date.UTC(y!, m! - 1, d!, 0, minutes - TZ_OFFSET_MIN))
}

/** Today's date in Tbilisi as YYYY-MM-DD. */
export function tbilisiToday(now = new Date()): string {
  return new Date(now.getTime() + TZ_OFFSET_MIN * 60_000).toISOString().slice(0, 10)
}

export function addDays(date: string, n: number): string {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(Date.UTC(y!, m! - 1, d! + n)).toISOString().slice(0, 10)
}

export function weekdayKey(date: string) {
  const [y, m, d] = date.split('-').map(Number)
  return DAY_KEYS[new Date(Date.UTC(y!, m! - 1, d!)).getUTCDay()]!
}

export const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`))

type Interval = { start: number; end: number } // epoch ms

const overlaps = (a: Interval, b: Interval) => a.start < b.end && b.start < a.end

export type BookingContext = {
  settings: {
    enabled: boolean
    hours: Hours
    step: number
    buffer: number
    leadHours: number
    horizonDays: number
    capacity: number
    holdMinutes: number
    closed: Set<string>
  }
  specialist: { id: number; schedule: Hours; timeOff: Interval[]; treatments: number[]; consultation: number | null; bookable: boolean } | null
}

export async function loadContext(payload: Payload, specialistId: number | null): Promise<BookingContext> {
  const b = await payload.findGlobal({ slug: 'booking-settings', overrideAccess: true })
  let hours = (b.hours ?? []) as Hours
  if (!hours.length) {
    const site = await payload.findGlobal({ slug: 'site-settings', overrideAccess: true })
    hours = (site.openingHours ?? []) as Hours
  }
  if (!hours.length) hours = [{ days: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'], opens: '10:00', closes: '20:00' }]
  let specialist: BookingContext['specialist'] = null
  if (specialistId) {
    const s = await payload.findByID({ collection: 'specialists', id: specialistId, overrideAccess: true, depth: 0 }).catch(() => null)
    if (s) {
      specialist = {
        id: s.id as number,
        schedule: ((s.schedule ?? []) as Hours).length ? (s.schedule as Hours) : hours,
        timeOff: (s.timeOff ?? []).map((t) => ({ start: Date.parse(t.from), end: Date.parse(t.to) })),
        treatments: ((s.treatments ?? []) as (number | { id: number })[]).map((t) => (typeof t === 'object' ? t.id : t)),
        consultation: typeof s.consultation === 'object' && s.consultation ? (s.consultation.id as number) : ((s.consultation as number | null) ?? null),
        bookable: s.bookable !== false && s._status === 'published',
      }
    }
  }
  return {
    settings: {
      enabled: b.enabled !== false,
      hours,
      step: b.slotStepMinutes || 30,
      buffer: b.bufferMinutes ?? 15,
      leadHours: b.leadHours ?? 3,
      horizonDays: b.horizonDays || 60,
      capacity: b.roomCapacity || 2,
      holdMinutes: b.holdMinutes || 30,
      closed: new Set((b.closedDates ?? []).map((c) => String(c.date).slice(0, 10))),
    },
    specialist,
  }
}

/** Can this specialist take this procedure? (Specialists with no list take nothing online.) */
export function specialistOffers(ctx: BookingContext, procedureId: number) {
  const s = ctx.specialist
  if (!s) return true
  if (!s.bookable) return false
  return s.treatments.includes(procedureId) || s.consultation === procedureId
}

/** Appointments that currently hold time on a given Tbilisi day (± a day for safety). */
export async function heldAppointments(payload: Payload, date: string, holdMinutes: number, excludeOrderId?: number, untilDate = date) {
  const from = tbilisiInstant(addDays(date, -1), 0).toISOString()
  const to = tbilisiInstant(addDays(untilDate, 2), 0).toISOString()
  const holdSince = new Date(Date.now() - holdMinutes * 60_000).toISOString()
  const res = await payload.find({
    collection: 'orders',
    overrideAccess: true,
    depth: 0,
    limit: 500,
    pagination: false,
    where: {
      and: [
        { kind: { equals: 'service' } },
        { appointmentStart: { greater_than_equal: from } },
        { appointmentStart: { less_than: to } },
        { orderStatus: { not_in: ['rejected', 'cancelled'] } },
        {
          or: [
            { paymentStatus: { in: ['paid', 'awaiting_bank_verification'] } },
            { and: [{ paymentStatus: { equals: 'pending_payment' } }, { createdAt: { greater_than: holdSince } }] },
          ],
        },
        ...(excludeOrderId ? [{ id: { not_equals: excludeOrderId } }] : []),
      ],
    },
    select: { appointmentStart: true, appointmentEnd: true, specialist: true },
  })
  return res.docs
    .filter((o) => o.appointmentStart && o.appointmentEnd)
    .map((o) => ({
      start: Date.parse(o.appointmentStart as string),
      end: Date.parse(o.appointmentEnd as string),
      specialist: (typeof o.specialist === 'object' && o.specialist ? o.specialist.id : (o.specialist as number | null)) ?? null,
    }))
}

/** Pure slot computation (unit-testable). Returns HH:MM start times. */
export function computeSlots(
  ctx: BookingContext,
  date: string,
  minutes: number,
  held: { start: number; end: number; specialist: number | null }[],
  now = new Date(),
): string[] {
  const s = ctx.settings
  if (!s.enabled || !isDate(date) || s.closed.has(date)) return []
  const today = tbilisiToday(now)
  if (date < today || date > addDays(today, s.horizonDays)) return []
  const key = weekdayKey(date)
  const hours = (ctx.specialist?.schedule ?? s.hours).filter((h) => (h.days ?? []).includes(key))
  const earliest = now.getTime() + s.leadHours * 3600_000
  const out = new Set<string>()
  for (const h of hours) {
    const open = toMin(h.opens)
    const close = toMin(h.closes)
    if (Number.isNaN(open) || Number.isNaN(close)) continue
    for (let t = open; t + minutes <= close; t += s.step) {
      const slot = { start: tbilisiInstant(date, t).getTime(), end: tbilisiInstant(date, t + minutes).getTime() }
      if (slot.start < earliest) continue
      const padded = { start: slot.start - s.buffer * 60_000, end: slot.end + s.buffer * 60_000 }
      if (ctx.specialist) {
        if (ctx.specialist.timeOff.some((o) => overlaps(o, slot))) continue
        if (held.some((h) => h.specialist === ctx.specialist!.id && overlaps(h, padded))) continue
      } else {
        const parallel = held.filter((h) => overlaps(h, padded)).length
        if (parallel >= s.capacity) continue
      }
      out.add(fmtTime(t))
    }
  }
  return [...out].sort()
}

export async function getSlots(payload: Payload, q: { procedureId: number; minutes: number; specialistId: number | null; date: string }) {
  const ctx = await loadContext(payload, q.specialistId)
  if (q.specialistId && (!ctx.specialist || !specialistOffers(ctx, q.procedureId))) return []
  const held = await heldAppointments(payload, q.date, ctx.settings.holdMinutes)
  return computeSlots(ctx, q.date, q.minutes, held)
}

/** Which of the next N days have at least one free slot (for the calendar). */
export async function availableDays(payload: Payload, q: { procedureId: number; minutes: number; specialistId: number | null; from: string; days: number }) {
  const ctx = await loadContext(payload, q.specialistId)
  if (q.specialistId && (!ctx.specialist || !specialistOffers(ctx, q.procedureId))) return []
  const out: string[] = []
  const held = await heldAppointments(payload, q.from, ctx.settings.holdMinutes, undefined, addDays(q.from, q.days))
  for (let i = 0; i < q.days; i++) {
    const date = addDays(q.from, i)
    if (computeSlots(ctx, date, q.minutes, held).length) out.push(date)
  }
  return out
}
