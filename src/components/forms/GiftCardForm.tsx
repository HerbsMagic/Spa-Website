'use client'

import Link from 'next/link'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useActionState, useEffect, useMemo, useState } from 'react'
import { submitGiftOrder, type FormState } from '@/app/(frontend)/actions'
import type { Dictionary } from '@/i18n/dictionaries'
import { formatMoney, surchargeMinor } from '@/lib/money'
import { track } from '@/lib/analytics-client'
import { Field, Honeypot, Submit } from './Forms'
import { AuraStatic } from '../Aura'

type Props = {
  t: Dictionary['gift']
  forms: Dictionary['forms']
  common: Dictionary['common']
  locale: string
  denominations: { id: number; amountMinor: number; label: string }[]
  methods: string[]
  surcharge: { basisPoints: number; label: string | null } | null
  cardDesignUrl?: string | null
}

const initial: FormState = { status: 'idle' }

export function GiftCardForm(p: Props) {
  const [state, action] = useActionState(submitGiftOrder, initial)
  const reduce = useReducedMotion()
  const [denomId, setDenomId] = useState<number | null>(p.denominations[0]?.id ?? null)
  const [purpose, setPurpose] = useState<'self' | 'gift'>('gift')
  const [recipient, setRecipient] = useState('')
  const [method, setMethod] = useState(p.methods[0] ?? 'card')
  // One idempotency key per form instance: retries and double clicks reuse it.
  const [idem] = useState(() => (typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : ''))
  const e = state.errors ?? {}

  const denom = p.denominations.find((d) => d.id === denomId) ?? null
  const fee = denom && p.surcharge ? surchargeMinor(denom.amountMinor, p.surcharge.basisPoints) : 0
  const total = denom ? denom.amountMinor + fee : 0
  const fmt = (m: number) => formatMoney(m, 'GEL', p.locale)

  useEffect(() => {
    if (denom) track('view_item', { item_id: `gift-${denom.amountMinor}`, value: denom.amountMinor / 100, currency: 'GEL' }, `gift-view-${denom.id}`)
  }, [denom])

  const errMsg = useMemo(() => {
    if (state.status !== 'error') return null
    if (state.message === 'unavailable') return p.t.unavailable
    if (state.message === 'denomination') return p.t.errors.denomination
    if (state.message === 'rate') return p.t.errors.rate
    return p.t.errors.generic
  }, [state, p.t])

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

        <fieldset className="field">
          <legend style={{ fontSize: 'var(--step-1)', fontFamily: 'var(--font-display)', marginBottom: 8 }}>{p.t.yourDetails}</legend>
          <div className="form-grid two">
            <Field label={p.t.name} name="purchaserName" error={e.purchaserName && p.t.errors.name}>
              {(i) => <input className="input" id={i.id} name="purchaserName" autoComplete="name" required aria-invalid={i.invalid} aria-describedby={i.describedBy} />}
            </Field>
            <Field label={p.t.email} name="purchaserEmail" hint={p.t.whyEmail} error={e.purchaserEmail && p.t.errors.email}>
              {(i) => <input className="input" id={i.id} name="purchaserEmail" type="email" autoComplete="email" required aria-invalid={i.invalid} aria-describedby={i.describedBy} />}
            </Field>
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

        {p.methods.length > 1 ? (
          <fieldset className="field">
            <legend>{p.t.method}</legend>
            <div className="filter-row" style={{ marginTop: 8 }}>
              {p.methods.map((m) => (
                <label key={m} className="check" style={{ gridTemplateColumns: '24px auto' }}>
                  <input type="radio" name="method" value={m} checked={method === m} onChange={() => setMethod(m)} />
                  <span>{p.t.methods[m] ?? m}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ) : (
          <input type="hidden" name="method" value={method} />
        )}

        <div className="field">
          <label className="check">
            <input type="checkbox" name="acceptTerms" required aria-invalid={Boolean(e.acceptTerms)} />
            <span>
              {p.t.terms}{' '}
              <Link href={`/${p.locale}/legal/terms`} target="_blank">
                {p.common.readMore}
              </Link>
            </span>
          </label>
          {e.acceptTerms ? <span className="field-error">{p.t.errors.terms}</span> : null}
        </div>

        <div role="status" aria-live="polite">
          {errMsg ? <p className="form-status err">{errMsg}</p> : null}
        </div>
        <div>
          <Submit label={p.t.submit} pending={p.common.sending} />
        </div>
      </form>

      <aside className="gift-aside" aria-label={p.t.summary}>
        <figure style={{ margin: 0 }}>
          <div className="gift-preview" style={p.cardDesignUrl ? { backgroundImage: `url(${p.cardDesignUrl})`, backgroundSize: 'cover' } : undefined}>
            {!p.cardDesignUrl ? (
              <div className="art-field" aria-hidden="true">
                <AuraStatic className="art-aura" rings={6} strokeOpacity={0.5} />
              </div>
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
              <dt>{p.surcharge?.label || p.t.fee}</dt>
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
