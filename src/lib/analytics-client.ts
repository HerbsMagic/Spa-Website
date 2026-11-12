'use client'

// Measurement plan: docs/analytics.md. Never send personal data (names, emails,
// phone numbers, free text, order access tokens) as event parameters.

export type ConsentState = {
  v: string
  id: string
  analytics: boolean
  marketing: boolean
  externalMedia: boolean
  at: string
}

// Bump when the cookie policy or banner changes: visitors are asked again.
export const CONSENT_VERSION = '2026-11-09'
export const CONSENT_KEY = 'aura-consent'

export function readConsent(): ConsentState | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(CONSENT_KEY)
    if (!raw) return null
    const c = JSON.parse(raw) as ConsentState
    return c.v === CONSENT_VERSION ? c : null // re-ask when the policy version changes
  } catch {
    return null
  }
}

type Gtag = (...args: unknown[]) => void
declare global {
  interface Window {
    gtag?: Gtag
    dataLayer?: unknown[]
    __auraGaLoaded?: boolean
  }
}

const ALLOWED_PARAM = /^[a-z_]{1,40}$/
const sent = new Set<string>()

export function track(event: string, params: Record<string, string | number | boolean | undefined> = {}, once?: string) {
  if (typeof window === 'undefined') return
  const c = readConsent()
  if (!c?.analytics || !window.gtag) return
  if (once) {
    if (sent.has(once) || sessionStorage.getItem(`ev:${once}`)) return
    sent.add(once)
    sessionStorage.setItem(`ev:${once}`, '1')
  }
  const clean: Record<string, string | number | boolean> = {}
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || !ALLOWED_PARAM.test(k)) continue
    clean[k] = typeof v === 'string' ? v.slice(0, 100) : v
  }
  window.gtag('event', event, clean)
}

/** Load GA4 only after analytics consent. Consent Mode defaults are denied. */
export function loadAnalytics(measurementId: string | null | undefined) {
  if (!measurementId || typeof window === 'undefined' || window.__auraGaLoaded) return
  window.__auraGaLoaded = true
  window.dataLayer = window.dataLayer || []
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments)
  }
  window.gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'granted',
  })
  window.gtag('js', new Date())
  window.gtag('config', measurementId, { anonymize_ip: true, allow_google_signals: false })
  const s = document.createElement('script')
  s.async = true
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`
  document.head.appendChild(s)
}

/** On withdrawal: stop further collection and remove GA cookies set on this domain. */
export function revokeAnalytics() {
  if (typeof window === 'undefined') return
  window.gtag?.('consent', 'update', { analytics_storage: 'denied' })
  for (const c of document.cookie.split(';')) {
    const name = c.split('=')[0]?.trim()
    if (name && (name === '_ga' || name.startsWith('_ga_') || name === '_gid')) {
      const host = location.hostname
      const parts = host.split('.')
      const domains = [host, `.${host}`, parts.length > 1 ? `.${parts.slice(-2).join('.')}` : host]
      for (const d of domains) document.cookie = `${name}=; Max-Age=0; path=/; domain=${d}`
      document.cookie = `${name}=; Max-Age=0; path=/`
    }
  }
}
