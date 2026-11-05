// Payment status and fulfilment status are separate (PDF §8.5).
// Every change goes through these tables so the rules live in one place.

export const PAYMENT_STATUSES = ['pending_payment', 'paid', 'cancelled', 'refunded'] as const
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number]

export const FULFILMENT_STATUSES = [
  'new',
  'awaiting_preparation',
  'completed',
  'cancelled',
] as const
export type FulfilmentStatus = (typeof FULFILMENT_STATUSES)[number]

export const PAYMENT_LABEL: Record<PaymentStatus, string> = {
  pending_payment: 'Pending Payment',
  paid: 'Paid',
  cancelled: 'Cancelled',
  refunded: 'Refunded',
}

export const FULFILMENT_LABEL: Record<FulfilmentStatus, string> = {
  new: 'New / Awaiting Confirmation',
  awaiting_preparation: 'Awaiting Gift Card Preparation',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

/**
 * Allowed payment transitions.
 * - pending -> paid: provider-confirmed, or manual override with reason.
 * - paid -> refunded: only a full refund. Partial refunds stay "paid" and are
 *   recorded as refund records, so an order is never labelled fully refunded
 *   when it is not.
 * - paid -> pending/cancelled is not allowed: a reversal or dispute is a staff
 *   review case, recorded in history, never a silent rewrite.
 */
const PAYMENT_TRANSITIONS: Record<PaymentStatus, PaymentStatus[]> = {
  pending_payment: ['paid', 'cancelled'],
  paid: ['refunded'],
  cancelled: ['pending_payment'], // staff may reopen a cancelled unpaid order
  refunded: [],
}

const FULFILMENT_TRANSITIONS: Record<FulfilmentStatus, FulfilmentStatus[]> = {
  new: ['awaiting_preparation', 'cancelled'],
  awaiting_preparation: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
}

export function canTransitionPayment(from: PaymentStatus, to: PaymentStatus): boolean {
  return from === to || PAYMENT_TRANSITIONS[from].includes(to)
}

export function canTransitionFulfilment(
  from: FulfilmentStatus,
  to: FulfilmentStatus,
  payment: PaymentStatus,
): { ok: true } | { ok: false; reason: string } {
  if (from === to) return { ok: true }
  if (!FULFILMENT_TRANSITIONS[from].includes(to)) {
    return { ok: false, reason: `Fulfilment cannot move from ${FULFILMENT_LABEL[from]} to ${FULFILMENT_LABEL[to]}.` }
  }
  // Payment confirmation must precede gift card preparation (PDF §8.5).
  if ((to === 'awaiting_preparation' || to === 'completed') && payment !== 'paid') {
    return { ok: false, reason: 'Gift card preparation can only start after payment is confirmed (Paid).' }
  }
  return { ok: true }
}

/**
 * Business decision (owner, 5 Nov 2026): order confirmation is a manual staff step.
 * A provider-confirmed payment marks the order Paid but leaves fulfilment at
 * "New / Awaiting Confirmation"; staff confirm by moving it to
 * "Awaiting Gift Card Preparation", which emails the customer.
 */
export function fulfilmentAfterPayment(payment: PaymentStatus, current: FulfilmentStatus): FulfilmentStatus {
  if (payment === 'cancelled' && current === 'new') return 'cancelled'
  return current
}
