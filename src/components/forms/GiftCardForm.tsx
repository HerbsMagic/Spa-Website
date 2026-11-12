'use client'

import Image from 'next/image'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useActionState, useEffect, useMemo, useState } from 'react'
import { submitGiftOrder, type FormState } from '@/app/(frontend)/actions'
import type { Dictionary } from '@/i18n/dictionaries'
import { formatMoney, surchargeMinor } from '@/lib/money'
import { track } from '@/lib/analytics-client'
import type { CheckoutMethod } from '@/lib/data'
import { CheckoutFields, checkoutError } from './CheckoutFields'
import { Field, Honeypot, Submit } from './Forms'

type Props = {
  t: Dictionary['gift']
  forms: Dictionary['forms']
  common: Dictionary['common']
  locale: string
  denominations: { id: number; amountMinor: number; label: string }[]
  checkout: Dictionary['checkout']
  methods: CheckoutMethod[]
  amexFeeBp: number
  cardDesignUrl?: string | null
  policyHref: string
}

const initial: FormState = { status: 'idle' }

export function GiftCardForm(p: Props) {
  const [state, action] = useActionState(submitGiftOrder, initial)
  const reduce = useReducedMotion()
  const [denomId, setDenomId] = useState<number | null>(p.denominations[0]?.id ?? null)
  const [purpose, setPurpose] = useState<'self' | 'gift'>('gift')
  const [recipient, setRecipient] = useState('')
  const [method, setMethod] = useState(p.methods.find((m) => m.usable)?.id ?? '')
  // One idempotency key per form instance: retries and double clicks reuse it.
  const [idem] = useState(() => (typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : ''))
  const e = state.errors ?? {}

  const denom = p.denominations.find((d) => d.id === denomId) ?? null
  const fee = denom && method === 'amex' && p.amexFeeBp ? surchargeMinor(denom.amountMinor, p.amexFeeBp) : 0
  const total = denom ? denom.amountMinor + fee : 0
  const fmt = (m: number) => formatMoney(m, 'GEL', p.locale)

  useEffect(() => {
    if (denom) track('view_item', { item_id: `gift-${denom.amountMinor}`, value: denom.amountMinor / 100, currency: 'GEL' }, `gift-view-${denom.id}`)
  }, [denom])

  const errMsg = useMemo(() => (state.status !== 'error' ? null : state.message ? checkoutError(state.message, p.checkout, p.t) : null), [state, p.t, p.checkout])

  return (
    <div className="gift-layout">
      <form action={action} className="form" noValidate onSubmit={() => denom && track('begin_checkout', { value: total / 100, currency: 'GEL', purpose }, `checkout-${idem}`)}>
        <Honeypot />
        <input type="hidden" name="idempotencyKey" value={idem} />
        <input type="hidden" name="locale" value={p.locale} />
        <input type="hidden" name="purpose" value={purpose} />

        <fieldset className="field">
          <legend>{p.t.chooseValue}</legend>
          <div className="value-grid" style={{ marginTop: 8 }}>
            {p.denominations.map((d) => (
              <label key={d.id} className="value-option">
                <input type="radio" name="denominationId" value={d.id} checked={denomId === d.id} onChange={() => setDenomId(d.id)} />
                <span className="tabular">{fmt(d.amountMinor)}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="field">
          <legend>{p.t.forWhom}</legend>
          <div className="segmented" role="radiogroup" style={{ marginTop: 8 }}>
            {(['gift', 'self'] as const).map((v) => (
              <label key={v} className={purpose === v ? 'is-active' : ''}>
                {purpose === v ? (
                  <motion.span layoutId="seg-thumb" className="thumb" style={{ left: 0, right: 0 }} transition={reduce ? { duration: 0 } : { type: 'spring', bounce: 0.15, duration: 0.4 }} />
                ) : null}
                <input type="radio" name="purposeChoice" value={v} checked={purpose === v} onChange={() => setPurpose(v)} />
                <span style={{ position: 'relative' }}>{v === 'gift' ? p.t.forOther : p.t.forMe}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <AnimatePresence initial={false}>
          {purpose === 'gift' ? (
            <motion.fieldset
              key="recipient"
              className="field"
              initial={reduce ? false : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={{ duration: 0.32, ease: [0.23, 1, 0.32, 1] }}
              style={{ overflow: 'hidden' }}
            >
              <legend style={{ fontSize: 'var(--step-1)', fontFamily: 'var(--font-display)', marginBottom: 8 }}>{p.t.recipientDetails}</legend>
              <div className="form" style={{ gap: 'var(--s-5)' }}>
                <div className="form-grid two">
                  <Field label={p.t.recipientName} name="recipientName" error={e.recipientName && p.t.errors.recipient}>
                    {(i) => <input className="input" id={i.id} name="recipientName" required aria-invalid={i.invalid} aria-describedby={i.describedBy} value={recipient} onChange={(ev) => setRecipient(ev.target.value)} />}
                  </Field>
                  <Field label={p.t.recipientEmail} name="recipientEmail" optional optionalLabel={p.common.optional} hint={p.t.recipientEmailHint} error={e.recipientEmail && p.t.errors.email}>
                    {(i) => <input className="input" id={i.id} name="recipientEmail" type="email" aria-invalid={i.invalid} aria-describedby={i.describedBy} />}
                  </Field>
                </div>
                <Field label={p.t.message} name="personalMessage" optional optionalLabel={p.common.optional} hint={p.t.messageHint}>
                  {(i) => <textarea className="textarea" id={i.id} name="personalMessage" maxLength={500} aria-describedby={i.describedBy} />}
                </Field>
              </div>
            </motion.fieldset>
          ) : null}
        </AnimatePresence>

        <CheckoutFields t={p.checkout} gift={p.t} common={p.common} locale={p.locale} methods={p.methods} errors={e} method={method} onMethod={setMethod} policyHref={p.policyHref} />

        <div role="status" aria-live="polite">
          {errMsg ? <p className="form-status err">{errMsg}</p> : null}
        </div>
        <div>
          <Submit label={method === 'bank_transfer' ? p.checkout.submitBank : p.checkout.submitCard} pending={p.common.sending} />
        </div>
      </form>

      <aside className="gift-aside" aria-label={p.t.summary}>
        <figure style={{ margin: 0 }}>
          <div className="gift-preview" style={p.cardDesignUrl ? { backgroundImage: `url(${p.cardDesignUrl})`, backgroundSize: 'cover' } : undefined}>
            {!p.cardDesignUrl ? (
              <div className="gift-art" aria-hidden="true"><Image src="/images/gift.webp" alt="" fill sizes="(min-width: 1000px) 520px, 100vw" /></div>
            ) : null}
            <span className="gift-preview-mark">{p.t.preview}</span>
            <span className="wordmark-name" style={{ color: 'var(--ivory)', position: 'relative' }}>
              AURA PLUS
            </span>
            <div style={{ position: 'relative' }}>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={denom?.amountMinor ?? 0}
                  className="amount tabular"
                  initial={reduce ? false : { opacity: 0, y: 12, filter: 'blur(4px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, y: -12, filter: 'blur(4px)' }}
                  transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
                >
                  {denom ? fmt(denom.amountMinor) : '—'}
                </motion.div>
              </AnimatePresence>
              <div className="to">{purpose === 'gift' && recipient ? recipient : ' '}</div>
            </div>
          </div>
          <figcaption className="hint" style={{ marginTop: 10, fontSize: 'var(--step--1)', color: 'var(--text-2)' }}>
            {p.t.previewNote}
          </figcaption>
        </figure>
        <dl className="summary-table tabular" aria-live="polite">
          <div>
            <dt>{p.t.value}</dt>
            <dd>{denom ? fmt(denom.amountMinor) : '—'}</dd>
          </div>
          {fee > 0 ? (
            <div>
              <dt>{p.checkout.amexFee}</dt>
              <dd>{fmt(fee)}</dd>
            </div>
          ) : null}
          <div className="total">
            <dt>{p.t.total}</dt>
            <dd>{denom ? fmt(total) : '—'}</dd>
          </div>
        </dl>
      </aside>
    </div>
  )
}
