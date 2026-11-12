'use client'

import { useDocumentInfo, useFormFields } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { availableActions, ORDER_LABEL, PAYMENT_LABEL, type OrderAction, type OrderStatus, type PaymentStatus, type FulfilmentStatus } from '@/lib/order-state'

const META: Record<OrderAction, { label: string; tone: 'primary' | 'plain' | 'danger'; needs?: 'evidence' | 'reason' | 'optional'; confirm: string; hint?: string }> = {
  verify_bank_transfer: {
    label: 'Mark bank transfer verified',
    tone: 'primary',
    needs: 'evidence',
    confirm: 'Confirm you checked the bank account itself (not only the SMS) and the amount and reference match this order.',
    hint: 'Bank transaction reference / statement line',
  },
  confirm: { label: 'Confirm order', tone: 'primary', needs: 'optional', confirm: 'Confirm this order? The customer is emailed the confirmation.', hint: 'Optional internal note' },
  request_clarification: { label: 'Request clarification', tone: 'plain', needs: 'reason', confirm: 'Email this question to the customer?', hint: 'Question for the customer (emailed)' },
  reject: { label: 'Reject', tone: 'danger', needs: 'reason', confirm: 'Reject this order? The customer is emailed the reason. If it was paid, start the refund in the bank/provider portal.', hint: 'Reason (emailed to the customer)' },
  complete: { label: 'Mark completed', tone: 'plain', confirm: 'Mark this order as completed (gift card issued / appointment attended)?' },
  cancel: { label: 'Cancel unpaid order', tone: 'danger', needs: 'optional', confirm: 'Cancel this unpaid order? Any held appointment time is released.', hint: 'Optional reason (emailed)' },
}

export function OrderActions() {
  const { id } = useDocumentInfo()
  const router = useRouter()
  const paymentStatus = useFormFields(([f]) => f.paymentStatus?.value) as PaymentStatus | undefined
  const orderStatus = (useFormFields(([f]) => f.orderStatus?.value) ?? 'submitted') as OrderStatus
  const fulfilmentStatus = useFormFields(([f]) => f.fulfilmentStatus?.value) as FulfilmentStatus | undefined
  const paymentMethod = useFormFields(([f]) => f.paymentMethod?.value) as string | undefined
  const [open, setOpen] = useState<OrderAction | null>(null)
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  if (!id || !paymentStatus) return null
  const actions = availableActions({ paymentStatus, orderStatus, fulfilmentStatus: fulfilmentStatus ?? 'new', paymentMethod })

  async function run(a: OrderAction) {
    const m = META[a]
    if (!window.confirm(m.confirm)) return
    setBusy(true)
    setMsg(null)
    try {
      const res = await fetch(`/api/orders/${id}/action`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(m.needs === 'evidence' ? { action: a, evidence: note } : { action: a, reason: note }),
      })
      const body = (await res.json().catch(() => ({}))) as { error?: string }
      if (!res.ok) throw new Error(body.error || 'Action failed')
      setMsg({ ok: true, text: `${m.label}: done.` })
      setOpen(null)
      setNote('')
      router.refresh()
      setTimeout(() => window.location.reload(), 600)
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="order-actions">
      <div className="order-actions-head">
        <strong>Order actions</strong>
        <span>
          Payment: <b>{PAYMENT_LABEL[paymentStatus]}</b> · Order: <b>{ORDER_LABEL[orderStatus]}</b>
        </span>
      </div>
      {actions.length ? (
        <div className="order-actions-row">
          {actions.map((a) => (
            <button key={a} type="button" className={`oa-btn is-${META[a].tone}${open === a ? ' is-open' : ''}`} disabled={busy} onClick={() => (META[a].needs ? setOpen(open === a ? null : a) : run(a))}>
              {META[a].label}
            </button>
          ))}
        </div>
      ) : (
        <p className="order-actions-none">No actions needed. This order is {ORDER_LABEL[orderStatus].toLowerCase()}.</p>
      )}
      {open ? (
        <div className="order-actions-form">
          <label>
            {META[open].hint}
            {META[open].needs === 'optional' ? '' : ' *'}
            {META[open].needs === 'evidence' ? (
              <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. BOG 12.11 14:32, ref AP-261112-…" />
            ) : (
              <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
            )}
          </label>
          <button type="button" className={`oa-btn is-${META[open].tone}`} disabled={busy} onClick={() => run(open)}>
            {busy ? 'Working…' : META[open].label}
          </button>
        </div>
      ) : null}
      {msg ? <p className={msg.ok ? 'oa-ok' : 'oa-err'} role="status">{msg.text}</p> : null}
      {paymentMethod === 'bank_transfer' && paymentStatus !== 'paid' ? (
        <p className="order-actions-hint">An SMS from the bank is only a notice. Verify only after you see the money in the account and the amount and reference match.</p>
      ) : null}
    </div>
  )
}
