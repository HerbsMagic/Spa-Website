// Payment, order (review decision) and fulfilment status are independent fields
// (Order & Invoice Specification §7). Every change goes through these tables so
// the rules live in one place.

export const PAYMENT_STATUSES = ['pending_payment', 'awaiting_bank_verification', 'paid', 'cancelled', 'refunded'] as const
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number]

export const ORDER_STATUSES = ['submitted', 'awaiting_review', 'awaiting_clarification', 'confirmed', 'rejected', 'cancelled', 'completed'] as const
export type OrderStatus = (typeof ORDER_STATUSES)[number]

export const FULFILMENT_STATUSES = ['new', 'awaiting_preparation', 'completed', 'cancelled'] as const
export type FulfilmentStatus = (typeof FULFILMENT_STATUSES)[number]

export const PAYMENT_LABEL: Record<PaymentStatus, string> = {
  pending_payment: 'Awaiting payment',
  awaiting_bank_verification: 'Awaiting bank verification',
  paid: 'Paid / verified',
  cancelled: 'Cancelled',
  refunded: 'Refunded',
}

export const ORDER_LABEL: Record<OrderStatus, string> = {
  submitted: 'Submitted',
  awaiting_review: 'Awaiting Aura Plus review',
  awaiting_clarification: 'Awaiting clarification',
  confirmed: 'Confirmed',
  rejected: 'Rejected',
  cancelled: 'Cancelled',
  completed: 'Completed',
}

export const FULFILMENT_LABEL: Record<FulfilmentStatus, string> = {
  new: 'Not started',
  awaiting_preparation: 'In progress / scheduled',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

/**
 * Allowed payment transitions.
 * - pending -> paid: provider-confirmed, or manual override with reason.
 * - awaiting_bank_verification -> paid: staff checked the bank account (never the SMS alone).
 * - paid -> refunded: only a full refund. Partial refunds stay "paid".
 * - paid -> pending/cancelled is not allowed: a reversal is a staff review case.
 */
const PAYMENT_TRANSITIONS: Record<PaymentStatus, PaymentStatus[]> = {
  pending_payment: ['paid', 'cancelled', 'awaiting_bank_verification'],
  awaiting_bank_verification: ['paid', 'cancelled'],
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
  // Payment confirmation must precede fulfilment.
  if ((to === 'awaiting_preparation' || to === 'completed') && payment !== 'paid') {
    return { ok: false, reason: 'Fulfilment can only start after payment is verified (Paid).' }
  }
  return { ok: true }
}

/** Staff actions on an order (admin "Order actions" panel). */
export const ORDER_ACTIONS = ['verify_bank_transfer', 'confirm', 'request_clarification', 'reject', 'complete', 'cancel'] as const
export type OrderAction = (typeof ORDER_ACTIONS)[number]

type Snapshot = { paymentStatus: PaymentStatus; orderStatus: OrderStatus; fulfilmentStatus: FulfilmentStatus; paymentMethod?: string | null }

/** Which actions are available for an order right now (and why not). */
export function availableActions(o: Snapshot): OrderAction[] {
  const out: OrderAction[] = []
  const open = !['rejected', 'cancelled', 'completed'].includes(o.orderStatus)
  if (o.paymentMethod === 'bank_transfer' && ['awaiting_bank_verification', 'pending_payment'].includes(o.paymentStatus) && open) {
    out.push('verify_bank_transfer')
  }
  if (o.paymentStatus === 'paid' && ['awaiting_review', 'awaiting_clarification', 'submitted'].includes(o.orderStatus)) out.push('confirm')
  if (open && o.orderStatus !== 'confirmed') out.push('request_clarification')
  if (open && o.orderStatus !== 'confirmed') out.push('reject')
  if (o.orderStatus === 'confirmed' && o.paymentStatus === 'paid') out.push('complete')
  if (open && o.paymentStatus !== 'paid') out.push('cancel')
  return out
}

/** Order status once payment has been verified. A paid order is never auto-confirmed (spec §5.1). */
export function orderStatusAfterPayment(current: OrderStatus): OrderStatus {
  return current === 'submitted' ? 'awaiting_review' : current
}

/** Kept for existing callers/tests. */
export function fulfilmentAfterPayment(payment: PaymentStatus, current: FulfilmentStatus): FulfilmentStatus {
  if (payment === 'cancelled' && current === 'new') return 'cancelled'
  return current
}
