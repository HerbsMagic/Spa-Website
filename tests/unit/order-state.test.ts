import { describe, expect, it } from 'vitest'
import { canTransitionFulfilment, canTransitionPayment, fulfilmentAfterPayment } from '@/lib/order-state'

describe('payment transitions', () => {
  it('allows pending -> paid/cancelled and paid -> refunded only', () => {
    expect(canTransitionPayment('pending_payment', 'paid')).toBe(true)
    expect(canTransitionPayment('pending_payment', 'cancelled')).toBe(true)
    expect(canTransitionPayment('paid', 'refunded')).toBe(true)
    expect(canTransitionPayment('paid', 'pending_payment')).toBe(false)
    expect(canTransitionPayment('paid', 'cancelled')).toBe(false)
    expect(canTransitionPayment('refunded', 'paid')).toBe(false)
    expect(canTransitionPayment('pending_payment', 'refunded')).toBe(false)
  })
})

describe('fulfilment transitions', () => {
  it('requires payment before gift card preparation (PDF 8.5)', () => {
    expect(canTransitionFulfilment('new', 'awaiting_preparation', 'pending_payment').ok).toBe(false)
    expect(canTransitionFulfilment('new', 'awaiting_preparation', 'paid').ok).toBe(true)
    expect(canTransitionFulfilment('awaiting_preparation', 'completed', 'refunded').ok).toBe(false)
    expect(canTransitionFulfilment('awaiting_preparation', 'completed', 'paid').ok).toBe(true)
  })
  it('never reopens completed or cancelled orders', () => {
    expect(canTransitionFulfilment('completed', 'new', 'paid').ok).toBe(false)
    expect(canTransitionFulfilment('cancelled', 'awaiting_preparation', 'paid').ok).toBe(false)
  })
  it('never auto-confirms: a paid order waits for staff confirmation', () => {
    expect(fulfilmentAfterPayment('paid', 'new')).toBe('new')
    expect(fulfilmentAfterPayment('paid', 'completed')).toBe('completed')
    expect(fulfilmentAfterPayment('pending_payment', 'new')).toBe('new')
  })
})
