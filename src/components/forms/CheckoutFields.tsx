'use client'

import Link from 'next/link'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useState } from 'react'
import type { Dictionary } from '@/i18n/dictionaries'
import type { CheckoutMethod } from '@/lib/data'
import { Field } from './Forms'

/*
 * Shared checkout block (gift cards and bookings): billing type (individual /
 * company, spec §4 & §10), contact details and payment methods in the client's
 * exact order — Bank transfer, Visa, Mastercard, American Express, PayPal
 * (visible, greyed out). Methods not enabled by Aura Plus are shown disabled.
 */

type Props = {
  t: Dictionary['checkout']
  gift: Dictionary['gift']
  common: Dictionary['common']
  locale: string
  methods: CheckoutMethod[]
  errors: Record<string, string>
  phoneRequired?: boolean
  method: string
  onMethod: (m: string) => void
  policyHref: string
}

function MethodMark({ id }: { id: string }) {
  if (id === 'bank_transfer')
    return (
      <svg viewBox="0 0 32 24" aria-hidden="true">
        <path d="M4 10 16 4l12 6M6 11v8m5-8v8m5-8v8m5-8v8m5-8v8M3 20h26" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  const label = { visa: 'VISA', mastercard: '', amex: 'AMEX', paypal: 'PayPal' }[id] ?? ''
  if (id === 'mastercard')
    return (
      <svg viewBox="0 0 32 24" aria-hidden="true">
        <circle cx="12.5" cy="12" r="7" fill="#eb001b" />
        <circle cx="19.5" cy="12" r="7" fill="#f79e1b" fillOpacity="0.9" />
      </svg>
    )
  return (
    <svg viewBox="0 0 32 24" aria-hidden="true">
      <text x="16" y="15.5" textAnchor="middle" fontSize={id === 'paypal' ? 8 : 8.5} fontWeight="700" fontStyle={id === 'visa' ? 'italic' : 'normal'} fill="currentColor" fontFamily="Arial, sans-serif">
        {label}
      </text>
    </svg>
  )
}

export function CheckoutFields(p: Props) {
  const reduce = useReducedMotion()
  const [type, setType] = useState<'individual' | 'company'>('individual')
  const e = p.errors
  const g = p.gift

  return (
    <>
      <fieldset className="field">
        <legend>{p.t.billingAs}</legend>
        <div className="segmented" role="radiogroup" style={{ marginTop: 8 }}>
          {(['individual', 'company'] as const).map((v) => (
            <label key={v} className={type === v ? 'is-active' : ''}>
              {type === v ? <motion.span layoutId="bill-thumb" className="thumb" style={{ left: 0, right: 0 }} transition={reduce ? { duration: 0 } : { type: 'spring', bounce: 0.15, duration: 0.4 }} /> : null}
              <input type="radio" name="customerType" value={v} checked={type === v} onChange={() => setType(v)} />
              <span style={{ position: 'relative' }}>{p.t[v]}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <AnimatePresence initial={false}>
        {type === 'company' ? (
          <motion.fieldset
            key="company"
            className="field"
            initial={reduce ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: 0.32, ease: [0.23, 1, 0.32, 1] }}
            style={{ overflow: 'hidden' }}
          >
            <legend className="checkout-legend">{p.t.company}</legend>
            <p className="field-hint" style={{ margin: '0 0 var(--s-4)' }}>
              {p.t.companyHint}
            </p>
            <div className="form-grid two">
              <Field label={p.t.companyName} name="companyName" error={e.companyName && p.t.errors.company}>
                {(i) => <input className="input" id={i.id} name="companyName" autoComplete="organization" required aria-invalid={i.invalid} aria-describedby={i.describedBy} />}
              </Field>
              <Field label={p.t.companyId} name="companyId" error={e.companyId && p.t.errors.company}>
                {(i) => <input className="input" id={i.id} name="companyId" inputMode="numeric" required aria-invalid={i.invalid} aria-describedby={i.describedBy} />}
              </Field>
              <Field label={p.t.companyAddress} name="companyAddress" error={e.companyAddress && p.t.errors.company}>
                {(i) => <input className="input" id={i.id} name="companyAddress" autoComplete="street-address" required aria-invalid={i.invalid} aria-describedby={i.describedBy} />}
              </Field>
              <Field label={p.t.companyContact} name="companyContact" optional optionalLabel={p.common.optional}>
                {(i) => <input className="input" id={i.id} name="companyContact" autoComplete="name" aria-describedby={i.describedBy} />}
              </Field>
            </div>
          </motion.fieldset>
        ) : null}
      </AnimatePresence>

      <fieldset className="field">
        <legend className="checkout-legend">{g.yourDetails}</legend>
        <div className="form-grid two">
          <Field label={g.name} name="purchaserName" error={e.purchaserName && g.errors.name}>
            {(i) => <input className="input" id={i.id} name="purchaserName" autoComplete="name" required aria-invalid={i.invalid} aria-describedby={i.describedBy} />}
          </Field>
          <Field label={g.email} name="purchaserEmail" hint={g.whyEmail} error={e.purchaserEmail && g.errors.email}>
            {(i) => <input className="input" id={i.id} name="purchaserEmail" type="email" autoComplete="email" required aria-invalid={i.invalid} aria-describedby={i.describedBy} />}
          </Field>
          <Field
            label={p.t.phone}
            name="purchaserPhone"
            optional={!p.phoneRequired}
            optionalLabel={p.common.optional}
            hint={p.phoneRequired ? p.t.phoneHint : undefined}
            error={e.purchaserPhone && p.t.errors.phone}
          >
            {(i) => <input className="input" id={i.id} name="purchaserPhone" type="tel" autoComplete="tel" placeholder="+995 5XX XXX XXX" required={p.phoneRequired} aria-invalid={i.invalid} aria-describedby={i.describedBy} />}
          </Field>
        </div>
      </fieldset>

      <fieldset className="field">
        <legend className="checkout-legend">{p.t.method}</legend>
        <div className="pay-methods" role="radiogroup">
          {p.methods.map((m) => (
            <label key={m.id} className={`pay-method${m.usable ? '' : ' is-off'}${p.method === m.id ? ' is-on' : ''}`} aria-disabled={!m.usable}>
              <input type="radio" name="method" value={m.id} checked={p.method === m.id} disabled={!m.usable} onChange={() => p.onMethod(m.id)} />
              <span className="pay-mark" data-m={m.id}>
                <MethodMark id={m.id} />
              </span>
              <span className="pay-text">
                <strong>{p.t.methods[m.id] ?? m.id}</strong>
                <small>{m.usable ? p.t.methodNotes[m.id] : m.id === 'paypal' ? p.t.methodNotes.paypal : p.t.unavailable}</small>
              </span>
            </label>
          ))}
        </div>
        <p className="field-hint" style={{ marginTop: 8 }}>
          {p.t.noFee}
        </p>
        {e.method ? <span className="field-error">{p.t.errors.method}</span> : null}
      </fieldset>

      <div className="field">
        <label className="check">
          <input type="checkbox" name="acceptTerms" required aria-invalid={Boolean(e.acceptTerms)} />
          <span>
            {p.t.terms}{' '}
            <Link href={p.policyHref} target="_blank">
              {p.t.policyLink}
            </Link>
          </span>
        </label>
        {e.acceptTerms ? <span className="field-error">{g.errors.terms}</span> : null}
      </div>
    </>
  )
}

export function checkoutError(message: string | undefined, t: Dictionary['checkout'], g: Dictionary['gift']) {
  switch (message) {
    case undefined:
      return null
    case 'unavailable':
      return t.errors.unavailable
    case 'method_unavailable':
      return t.errors.method
    case 'slot_taken':
      return t.errors.slot
    case 'procedure_unavailable':
    case 'option_unavailable':
    case 'specialist_unavailable':
    case 'price_on_request':
      return t.errors.service
    case 'denomination_unavailable':
      return g.errors.denomination
    case 'rate':
      return g.errors.rate
    default:
      return g.errors.generic
  }
}
