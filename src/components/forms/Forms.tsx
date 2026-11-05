'use client'

import Link from 'next/link'
import { useActionState, useEffect, useId, useRef, type ReactNode } from 'react'
import { useFormStatus } from 'react-dom'
import { submitCorporate, submitDataRequest, submitEnquiry, subscribeNewsletter, type FormState } from '@/app/(frontend)/actions'
import { tpl, type Dictionary } from '@/i18n/dictionaries'
import { track } from '@/lib/analytics-client'

const initial: FormState = { status: 'idle' }

export function Field({
  label,
  name,
  error,
  hint,
  optional,
  optionalLabel,
  children,
}: {
  label: string
  name: string
  error?: string
  hint?: string
  optional?: boolean
  optionalLabel?: string
  children: (ids: { id: string; describedBy?: string; invalid: boolean }) => ReactNode
}) {
  const id = `f-${name}-${useId().replace(/:/g, '')}`
  const hintId = hint ? `${id}-hint` : undefined
  const errId = error ? `${id}-err` : undefined
  return (
    <div className="field">
      <label htmlFor={id}>
        {label} {optional ? <span className="opt">({optionalLabel})</span> : null}
      </label>
      {children({ id, describedBy: [hintId, errId].filter(Boolean).join(' ') || undefined, invalid: Boolean(error) })}
      {hint ? (
        <span className="hint" id={hintId}>
          {hint}
        </span>
      ) : null}
      {error ? (
        <span className="field-error" id={errId}>
          {error}
        </span>
      ) : null}
    </div>
  )
}

export function Submit({ label, pending }: { label: string; pending: string }) {
  const { pending: isPending } = useFormStatus()
  return (
    <button className="btn" type="submit" disabled={isPending} aria-disabled={isPending}>
      {isPending ? pending : label}
    </button>
  )
}

export function Honeypot() {
  return (
    <div className="hp" aria-hidden="true">
      <label>
        Website
        <input type="text" name="website" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  )
}

function Status({ state, ok, t }: { state: FormState; ok: string; t: Dictionary['forms'] }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (state.status !== 'idle') ref.current?.focus()
  }, [state])
  return (
    <div ref={ref} tabIndex={-1} role="status" aria-live="polite">
      {state.status === 'ok' ? (
        <p className="form-status ok">
          {ok} {state.reference ? <span>{tpl(t.successRef, { r: state.reference })}</span> : null}
        </p>
      ) : state.status === 'error' ? (
        <p className="form-status err">{state.message === 'rate' ? t.rate : state.message === 'server' ? t.serverError : t.error}</p>
      ) : null}
    </div>
  )
}

function PrivacyCheck({ t, locale, error }: { t: Dictionary['forms']; locale: string; error?: string }) {
  const id = useId()
  return (
    <div className="field">
      <label className="check" htmlFor={id}>
        <input id={id} type="checkbox" name="privacy" required aria-invalid={Boolean(error)} />
        <span>
          {t.privacy}{' '}
          <Link href={`/${locale}/legal/privacy`} target="_blank">
            {t.privacyLink}
          </Link>
        </span>
      </label>
      {error ? <span className="field-error">{error}</span> : null}
    </div>
  )
}

export function EnquiryForm({
  t,
  common,
  locale,
  kind = 'general',
  procedureId,
  programId,
  subjectLine,
  sourcePath,
}: {
  t: Dictionary['forms']
  common: Dictionary['common']
  locale: string
  kind?: 'general' | 'procedure' | 'program'
  procedureId?: number
  programId?: number
  subjectLine?: string
  sourcePath?: string
}) {
  const [state, action] = useActionState(submitEnquiry, initial)
  const e = state.errors ?? {}
  useEffect(() => {
    if (state.status === 'ok') track('generate_lead', { form: kind }, `lead:${state.reference}`)
  }, [state, kind])
  if (state.status === 'ok') return <Status state={state} ok={t.success} t={t} />
  return (
    <form action={action} className="form" noValidate>
      <Honeypot />
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="locale" value={locale} />
      {procedureId ? <input type="hidden" name="procedureId" value={procedureId} /> : null}
      {programId ? <input type="hidden" name="programId" value={programId} /> : null}
      {subjectLine ? <input type="hidden" name="subjectLine" value={subjectLine} /> : null}
      {sourcePath ? <input type="hidden" name="sourcePath" value={sourcePath} /> : null}
      <div className="form-grid two">
        <Field label={t.name} name="name" error={e.name && t.invalid.name}>
          {(i) => <input className="input" id={i.id} name="name" autoComplete="name" required aria-invalid={i.invalid} aria-describedby={i.describedBy} />}
        </Field>
        <Field label={t.email} name="email" error={e.email && t.invalid.email}>
          {(i) => <input className="input" id={i.id} name="email" type="email" autoComplete="email" required aria-invalid={i.invalid} aria-describedby={i.describedBy} />}
        </Field>
      </div>
      <Field label={t.phone} name="phone" optional optionalLabel={common.optional} error={e.phone && t.invalid.phone}>
        {(i) => <input className="input" id={i.id} name="phone" type="tel" autoComplete="tel" inputMode="tel" aria-invalid={i.invalid} aria-describedby={i.describedBy} />}
      </Field>
      <Field label={t.message} name="message" hint={t.messageHint} error={e.message && t.invalid.message}>
        {(i) => <textarea className="textarea" id={i.id} name="message" required maxLength={2000} aria-invalid={i.invalid} aria-describedby={i.describedBy} />}
      </Field>
      <fieldset className="field">
        <legend>{t.preferred}</legend>
        <div className="filter-row" style={{ marginTop: 6 }}>
          {(['email', 'phone', 'whatsapp'] as const).map((v, idx) => (
            <label key={v} className="check" style={{ gridTemplateColumns: '24px auto' }}>
              <input type="radio" name="preferredContact" value={v} defaultChecked={idx === 0} />
              <span>{v === 'email' ? t.viaEmail : v === 'phone' ? t.viaPhone : t.viaWhatsapp}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <PrivacyCheck t={t} locale={locale} error={e.privacy && t.invalid.privacy} />
      <Status state={state} ok={t.success} t={t} />
      <div>
        <Submit label={t.submit} pending={common.sending} />
      </div>
    </form>
  )
}

export function CorporateForm({
  t,
  forms,
  common,
  locale,
  offers,
}: {
  t: Dictionary['corporate']
  forms: Dictionary['forms']
  common: Dictionary['common']
  locale: string
  offers: { key: string; title: string }[]
}) {
  const [state, action] = useActionState(submitCorporate, initial)
  const e = state.errors ?? {}
  useEffect(() => {
    if (state.status === 'ok') track('generate_lead', { form: 'corporate' }, `lead:${state.reference}`)
  }, [state])
  if (state.status === 'ok') return <Status state={state} ok={t.success} t={forms} />
  return (
    <form action={action} className="form" noValidate id="proposal">
      <Honeypot />
      <input type="hidden" name="locale" value={locale} />
      <div className="form-grid two">
        <Field label={t.company} name="company" error={e.company && forms.invalid.company}>
          {(i) => <input className="input" id={i.id} name="company" autoComplete="organization" required aria-invalid={i.invalid} aria-describedby={i.describedBy} />}
        </Field>
        <Field label={t.contact} name="name" error={e.name && forms.invalid.name}>
          {(i) => <input className="input" id={i.id} name="name" autoComplete="name" required aria-invalid={i.invalid} aria-describedby={i.describedBy} />}
        </Field>
        <Field label={t.businessEmail} name="email" error={e.email && forms.invalid.email}>
          {(i) => <input className="input" id={i.id} name="email" type="email" autoComplete="work email" required aria-invalid={i.invalid} aria-describedby={i.describedBy} />}
        </Field>
        <Field label={forms.phone} name="phone" error={e.phone && forms.invalid.phone}>
          {(i) => <input className="input" id={i.id} name="phone" type="tel" autoComplete="tel" required aria-invalid={i.invalid} aria-describedby={i.describedBy} />}
        </Field>
      </div>
      <Field label={t.employees} name="employeeCount" optional optionalLabel={common.optional}>
        {(i) => (
          <select className="select input" id={i.id} name="employeeCount" defaultValue="">
            <option value="">—</option>
            <option>1–10</option>
            <option>11–50</option>
            <option>51–200</option>
            <option>201–500</option>
            <option>500+</option>
          </select>
        )}
      </Field>
      <fieldset className="field">
        <legend>{t.services}</legend>
        <div style={{ display: 'grid', gap: 8, marginTop: 6 }}>
          {offers.map((o) => (
            <label key={o.key} className="check">
              <input type="checkbox" name="services" value={o.key} />
              <span>{o.title}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <Field label={t.requirements} name="message" optional optionalLabel={common.optional} hint={forms.messageHint}>
        {(i) => <textarea className="textarea" id={i.id} name="message" maxLength={2000} aria-describedby={i.describedBy} />}
      </Field>
      <PrivacyCheck t={forms} locale={locale} error={e.privacy && forms.invalid.privacy} />
      <Status state={state} ok={t.success} t={forms} />
      <div>
        <Submit label={t.submit} pending={common.sending} />
      </div>
    </form>
  )
}

export function NewsletterForm({ t, forms, common, locale }: { t: Dictionary['newsletter']; forms: Dictionary['forms']; common: Dictionary['common']; locale: string }) {
  const [state, action] = useActionState(subscribeNewsletter, initial)
  const e = state.errors ?? {}
  useEffect(() => {
    if (state.status === 'ok') track('newsletter_signup_requested', {}, 'newsletter')
  }, [state])
  if (state.status === 'ok') return <p className="form-status ok" role="status">{t.check}</p>
  return (
    <form action={action} className="form newsletter" noValidate>
      <Honeypot />
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="consentText" value={t.consent} />
      <div className="form-grid two">
        <Field label={t.name} name="name" optional optionalLabel={common.optional}>
          {(i) => <input className="input" id={i.id} name="name" autoComplete="given-name" />}
        </Field>
        <Field label={t.email} name="email" error={e.email && forms.invalid.email}>
          {(i) => <input className="input" id={i.id} name="email" type="email" autoComplete="email" required aria-invalid={i.invalid} aria-describedby={i.describedBy} />}
        </Field>
      </div>
      <label className="check">
        <input type="checkbox" name="consent" />
        <span>{t.consent}</span>
      </label>
      {e.consent ? <span className="field-error">{t.consentRequired}</span> : null}
      {state.status === 'error' && state.message ? <p className="form-status err">{state.message === 'rate' ? forms.rate : forms.serverError}</p> : null}
      <div>
        <Submit label={t.submit} pending={common.sending} />
      </div>
    </form>
  )
}

export function DataRequestForm({ t, forms, common, locale }: { t: Dictionary['privacyRequest']; forms: Dictionary['forms']; common: Dictionary['common']; locale: string }) {
  const [state, action] = useActionState(submitDataRequest, initial)
  const e = state.errors ?? {}
  if (state.status === 'ok') return <Status state={state} ok={t.success} t={forms} />
  return (
    <form action={action} className="form" noValidate>
      <Honeypot />
      <input type="hidden" name="locale" value={locale} />
      <Field label={t.kind} name="kind">
        {(i) => (
          <select className="select input" id={i.id} name="kind" required>
            {Object.entries(t.kinds).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        )}
      </Field>
      <div className="form-grid two">
        <Field label={forms.name} name="name" optional optionalLabel={common.optional}>
          {(i) => <input className="input" id={i.id} name="name" autoComplete="name" />}
        </Field>
        <Field label={forms.email} name="email" error={e.email && forms.invalid.email}>
          {(i) => <input className="input" id={i.id} name="email" type="email" autoComplete="email" required aria-invalid={i.invalid} aria-describedby={i.describedBy} />}
        </Field>
      </div>
      <Field label={t.details} name="details" optional optionalLabel={common.optional}>
        {(i) => <textarea className="textarea" id={i.id} name="details" maxLength={2000} />}
      </Field>
      <PrivacyCheck t={forms} locale={locale} error={e.privacy && forms.invalid.privacy} />
      <Status state={state} ok={t.success} t={forms} />
      <div>
        <Submit label={t.submit} pending={common.sending} />
      </div>
    </form>
  )
}
