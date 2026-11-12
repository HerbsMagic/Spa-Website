import type { Payload } from 'payload'
import { audit } from '@/lib/audit'
import { availableActions, ORDER_LABEL, type OrderAction, type OrderStatus, type PaymentStatus, type FulfilmentStatus } from '@/lib/order-state'
import { afterPaymentVerified, notifyCustomer } from './orders'

type User = { id: number | string; email?: string; roles?: string[] }

/**
 * Staff decisions on an order (spec §13): each is a separate, explicit action,
 * recorded with who did it and when. Payment verification is never order confirmation.
 */
export async function runOrderAction(
  payload: Payload,
  { id, action, reason, evidence, user }: { id: number; action: OrderAction; reason?: string; evidence?: string; user: User },
) {
  const order = await payload.findByID({ collection: 'orders', id, overrideAccess: true, depth: 0 })
  const snap = {
    paymentStatus: order.paymentStatus as PaymentStatus,
    orderStatus: (order.orderStatus ?? 'submitted') as OrderStatus,
    fulfilmentStatus: order.fulfilmentStatus as FulfilmentStatus,
    paymentMethod: order.paymentMethod,
  }
  if (!availableActions(snap).includes(action)) {
    throw new Error(`"${action.replace(/_/g, ' ')}" is not possible while the order is ${ORDER_LABEL[snap.orderStatus]} and payment is ${snap.paymentStatus}.`)
  }
  const who = user.email ?? String(user.id)
  const now = new Date().toISOString()
  const text = String(reason ?? '').trim()
  const ev = String(evidence ?? '').trim()
  const actor = { id: user.id, email: user.email }

  const save = (data: Record<string, unknown>) =>
    payload.update({ collection: 'orders', id, overrideAccess: true, data: data as never, context: { orderAction: true } })

  switch (action) {
    case 'verify_bank_transfer': {
      // PAY-007/008: staff checked the bank account itself and matched amount + reference.
      if (ev.length < 3) throw new Error('Enter the bank transaction reference (or statement line) you matched.')
      const doc = await save({ paymentStatus: 'paid', paidAt: now, paymentConfirmedBy: 'manual', bankVerifiedAt: now, bankVerifiedBy: who, bankTransactionRef: ev })
      await audit(payload, { action: 'order.bank_verified', entity: 'orders', entityId: id, before: { paymentStatus: snap.paymentStatus }, after: { paymentStatus: 'paid' }, evidence: ev, actor })
      await afterPaymentVerified(payload, id, 'bank_verified')
      return payload.findByID({ collection: 'orders', id, overrideAccess: true, depth: 0 }).catch(() => doc)
    }
    case 'confirm': {
      const doc = await save({ orderStatus: 'confirmed', fulfilmentStatus: 'awaiting_preparation', confirmedAt: now, confirmedBy: who, decisionReason: text || null })
      await audit(payload, { action: 'order.confirmed', entity: 'orders', entityId: id, before: { orderStatus: snap.orderStatus }, after: { orderStatus: 'confirmed' }, reason: text || null, actor })
      await notifyCustomer(payload, id, 'confirmed')
      return doc
    }
    case 'request_clarification': {
      if (text.length < 10) throw new Error('Write the question for the customer (10+ characters). It is emailed to them.')
      const doc = await save({ orderStatus: 'awaiting_clarification', decisionReason: text })
      await audit(payload, { action: 'order.clarification', entity: 'orders', entityId: id, before: { orderStatus: snap.orderStatus }, after: { orderStatus: 'awaiting_clarification' }, reason: text, actor })
      await notifyCustomer(payload, id, 'clarification', { dedupe: String(Date.now()) })
      return doc
    }
    case 'reject': {
      if (text.length < 10) throw new Error('Give the reason (10+ characters). It is emailed to the customer.')
      const doc = await save({ orderStatus: 'rejected', fulfilmentStatus: 'cancelled', decisionReason: text })
      await audit(payload, {
        action: 'order.rejected',
        entity: 'orders',
        entityId: id,
        before: { orderStatus: snap.orderStatus },
        after: { orderStatus: 'rejected' },
        reason: snap.paymentStatus === 'paid' ? `${text} — PAID ORDER: start the refund in the bank/provider portal and void the invoice per accounting.` : text,
        actor,
      })
      await notifyCustomer(payload, id, 'rejected')
      return doc
    }
    case 'complete': {
      const doc = await save({ orderStatus: 'completed', fulfilmentStatus: 'completed', completedAt: now })
      await audit(payload, { action: 'order.completed', entity: 'orders', entityId: id, actor })
      return doc
    }
    case 'cancel': {
      const doc = await save({ orderStatus: 'cancelled', paymentStatus: 'cancelled', fulfilmentStatus: 'cancelled', decisionReason: text || null })
      await audit(payload, { action: 'order.cancelled', entity: 'orders', entityId: id, before: { orderStatus: snap.orderStatus, paymentStatus: snap.paymentStatus }, after: { orderStatus: 'cancelled' }, reason: text || null, actor })
      await notifyCustomer(payload, id, 'cancelled')
      return doc
    }
  }
}
