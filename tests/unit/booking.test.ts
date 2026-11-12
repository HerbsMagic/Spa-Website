import { describe, expect, it } from 'vitest'
import { availableActions } from '@/lib/order-state'
import { computeSlots, tbilisiInstant, type BookingContext } from '@/server/availability'

const ctx = (over: Partial<BookingContext['settings']> = {}, specialist: BookingContext['specialist'] = null): BookingContext => ({
  settings: {
    enabled: true,
    hours: [{ days: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'], opens: '10:00', closes: '13:00' }],
    step: 30,
    buffer: 0,
    leadHours: 0,
    horizonDays: 60,
    capacity: 1,
    holdMinutes: 30,
    closed: new Set(),
    ...over,
  },
  specialist,
})
// "Now" = 2026-11-12 06:00 Tbilisi (02:00 UTC)
const NOW = new Date('2026-11-12T02:00:00Z')
const at = (time: string, mins: number, specialist: number | null = null) => {
  const [h, m] = time.split(':').map(Number)
  const start = tbilisiInstant('2026-11-13', h! * 60 + m!).getTime()
  return { start, end: start + mins * 60_000, specialist }
}

describe('booking availability', () => {
  it('offers slots that fit inside working hours (Tbilisi time)', () => {
    expect(computeSlots(ctx(), '2026-11-13', 60, [], NOW)).toEqual(['10:00', '10:30', '11:00', '11:30', '12:00'])
  })
  it('a held appointment removes overlapping slots when capacity is 1', () => {
    expect(computeSlots(ctx(), '2026-11-13', 60, [at('11:00', 60)], NOW)).toEqual(['10:00', '12:00'])
  })
  it('capacity 2 allows a parallel appointment', () => {
    expect(computeSlots(ctx({ capacity: 2 }), '2026-11-13', 60, [at('11:00', 60)], NOW)).toHaveLength(5)
  })
  it('a specialist is only blocked by their own appointments and time off', () => {
    const s = { id: 7, schedule: ctx().settings.hours, timeOff: [], treatments: [1], consultation: null, bookable: true }
    expect(computeSlots(ctx({}, s), '2026-11-13', 60, [at('11:00', 60, 8)], NOW)).toHaveLength(5)
    expect(computeSlots(ctx({}, s), '2026-11-13', 60, [at('11:00', 60, 7)], NOW)).toEqual(['10:00', '12:00'])
  })
  it('respects lead time, closed dates and the booking horizon', () => {
    expect(computeSlots(ctx({ leadHours: 30 }), '2026-11-13', 60, [], NOW)).toEqual(['12:00'])
    expect(computeSlots(ctx({ closed: new Set(['2026-11-13']) }), '2026-11-13', 60, [], NOW)).toEqual([])
    expect(computeSlots(ctx({ horizonDays: 0 }), '2026-11-13', 60, [], NOW)).toEqual([])
    expect(computeSlots(ctx(), '2026-11-11', 60, [], NOW)).toEqual([])
  })
})

describe('staff order actions (spec §13)', () => {
  it('bank transfer must be verified before it can be confirmed', () => {
    const a = availableActions({ paymentStatus: 'awaiting_bank_verification', orderStatus: 'submitted', fulfilmentStatus: 'new', paymentMethod: 'bank_transfer' })
    expect(a).toContain('verify_bank_transfer')
    expect(a).not.toContain('confirm')
  })
  it('a paid order awaiting review can be confirmed, clarified or rejected — never auto-confirmed', () => {
    const a = availableActions({ paymentStatus: 'paid', orderStatus: 'awaiting_review', fulfilmentStatus: 'new', paymentMethod: 'visa' })
    expect(a).toEqual(expect.arrayContaining(['confirm', 'request_clarification', 'reject']))
    expect(a).not.toContain('verify_bank_transfer')
    expect(a).not.toContain('cancel')
  })
  it('a confirmed order can only be completed', () => {
    expect(availableActions({ paymentStatus: 'paid', orderStatus: 'confirmed', fulfilmentStatus: 'awaiting_preparation', paymentMethod: 'visa' })).toEqual(['complete'])
  })
})
