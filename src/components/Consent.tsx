'use client'

import Link from 'next/link'
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { CONSENT_KEY, CONSENT_VERSION, loadAnalytics, readConsent, revokeAnalytics, type ConsentState } from '@/lib/analytics-client'
import type { Dictionary } from '@/i18n/dictionaries'
import { recordConsent } from '@/app/(frontend)/actions'

type Ctx = {
  consent: ConsentState | null
  open: () => void
  grant: (patch: Partial<Pick<ConsentState, 'analytics' | 'marketing' | 'externalMedia'>>) => void
}
const ConsentCtx = createContext<Ctx>({ consent: null, open: () => {}, grant: () => {} })
export const useConsent = () => useContext(ConsentCtx)

type Choice = Pick<ConsentState, 'analytics' | 'marketing' | 'externalMedia'>

export function ConsentProvider({ children, t, locale, gaId }: { children: ReactNode; t: Dictionary['consent']; locale: string; gaId?: string | null }) {
  const [consent, setConsent] = useState<ConsentState | null>(null)
  const [show, setShow] = useState<'closed' | 'banner' | 'manage'>('closed')

  useEffect(() => {
    const c = readConsent()
    setConsent(c)
    if (!c) setShow('banner')
    else if (c.analytics) loadAnalytics(gaId)
  }, [gaId])

  const save = useCallback(
    (choice: Choice, action: 'accept_all' | 'reject_non_essential' | 'custom' | 'withdraw') => {
      const prev = readConsent()
      const next: ConsentState = {
        v: CONSENT_VERSION,
        id: prev?.id ?? crypto.randomUUID(),
        ...choice,
        at: new Date().toISOString(),
      }
      window.localStorage.setItem(CONSENT_KEY, JSON.stringify(next))
      setConsent(next)
      setShow('closed')
      if (next.analytics) loadAnalytics(gaId)
      else if (prev?.analytics) revokeAnalytics()
      // Versioned consent record (anonymous browser id only).
      void recordConsent({ consentId: next.id, ...choice, action, version: CONSENT_VERSION, locale }).catch(() => {})
    },
    [gaId, locale],
  )

  const value: Ctx = {
    consent,
    open: () => setShow('manage'),
    grant: (patch) => save({ analytics: consent?.analytics ?? false, marketing: consent?.marketing ?? false, externalMedia: consent?.externalMedia ?? false, ...patch }, 'custom'),
  }

  return (
    <ConsentCtx.Provider value={value}>
      {children}
      {show !== 'closed' ? <ConsentDialog t={t} locale={locale} mode={show} current={consent} onSave={save} onManage={() => setShow('manage')} /> : null}
    </ConsentCtx.Provider>
  )
}

function ConsentDialog({
  t,
  locale,
  mode,
  current,
  onSave,
  onManage,
}: {
  t: Dictionary['consent']
  locale: string
  mode: 'banner' | 'manage'
  current: ConsentState | null
  onSave: (c: Choice, a: 'accept_all' | 'reject_non_essential' | 'custom' | 'withdraw') => void
  onManage: () => void
}) {
  const [choice, setChoice] = useState<Choice>({
    analytics: current?.analytics ?? false,
    marketing: current?.marketing ?? false,
    externalMedia: current?.externalMedia ?? false,
  })
  // No marketing tags are used on the site (cookie audit, Nov 2026), so marketing is never switched on.
  const all = { analytics: true, marketing: false, externalMedia: true }
  const none = { analytics: false, marketing: false, externalMedia: false }
  const cat = (key: keyof Choice, label: string, text: string) => (
    <div className="consent-cat">
      <div>
        <strong id={`c-${key}`}>{label}</strong>
        {text}
      </div>
      <span className="switch">
        <input type="checkbox" role="switch" aria-labelledby={`c-${key}`} checked={choice[key]} onChange={(e) => setChoice((c) => ({ ...c, [key]: e.target.checked }))} />
        <span />
      </span>
    </div>
  )
  return (
    <section className="consent" role="dialog" aria-modal="false" aria-labelledby="consent-title" data-open="true">
      <h2 id="consent-title">{t.title}</h2>
      <p>{t.text}</p>
      {mode === 'manage' ? (
        <div className="consent-cats">
          <div className="consent-cat">
            <div>
              <strong>{t.necessary}</strong>
              {t.necessaryText}
            </div>
            <span className="switch">
              <input type="checkbox" role="switch" checked disabled aria-label={`${t.necessary}: ${t.alwaysOn}`} />
              <span />
            </span>
          </div>
          {cat('analytics', t.analytics, t.analyticsText)}
          {cat('externalMedia', t.externalMedia, t.externalMediaText)}
        </div>
      ) : null}
      <div className="consent-actions">
        <button className="btn btn-sm" type="button" onClick={() => onSave(all, 'accept_all')}>
          {t.accept}
        </button>
        <button className="btn btn-sm" type="button" onClick={() => onSave(none, current?.analytics ? 'withdraw' : 'reject_non_essential')}>
          {t.reject}
        </button>
        {mode === 'manage' ? (
          <button className="btn btn-ghost btn-sm wide" type="button" onClick={() => onSave(choice, current?.analytics && !choice.analytics ? 'withdraw' : 'custom')}>
            {t.save}
          </button>
        ) : (
          <button className="btn btn-ghost btn-sm wide" type="button" onClick={onManage}>
            {t.manage}
          </button>
        )}
      </div>
      <p style={{ marginTop: 12, marginBottom: 0 }}>
        <Link href={`/${locale}/legal/cookies`}>{t.policy}</Link>
      </p>
    </section>
  )
}

export function CookieSettingsButton({ label }: { label: string }) {
  const { open } = useConsent()
  return (
    <button type="button" onClick={open}>
      {label}
    </button>
  )
}
