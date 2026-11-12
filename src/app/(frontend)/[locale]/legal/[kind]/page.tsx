import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Breadcrumbs, RichText } from '@/components/blocks'
import { CookieSettingsButton } from '@/components/Consent'
import { COOKIE_INVENTORY, COOKIE_TABLE_LABELS } from '@/lib/cookie-inventory'
import { getDictionary } from '@/i18n/dictionaries'
import { getActiveLocales, payloadClient } from '@/lib/data'
import { siteUrl } from '@/lib/env'
import { buildMetadata, samePath } from '@/lib/seo'
import type { Locale } from '@/lib/locales'
import type { LegalPage } from '@/payload-types'

export const revalidate = 600
const KINDS = ['privacy', 'cookies', 'terms', 'booking', 'accessibility'] as const

async function load(kind: string, locale: Locale) {
  if (!(KINDS as readonly string[]).includes(kind)) return null
  const payload = await payloadClient()
  const r = await payload.find({ collection: 'legal-pages', locale, where: { and: [{ kind: { equals: kind } }, { translationReady: { equals: true } }] }, limit: 1, overrideAccess: false })
  return (r.docs[0] as LegalPage | undefined) ?? null
}

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale; kind: string }> }): Promise<Metadata> {
  const { locale, kind } = await params
  const doc = await load(kind, locale)
  if (!doc) return {}
  return buildMetadata({ locale, paths: samePath(`/legal/${kind}`, await getActiveLocales()), title: doc.title, noindex: !doc.legalApproved })
}

export default async function LegalPageView({ params }: { params: Promise<{ locale: Locale; kind: string }> }) {
  const { locale, kind } = await params
  const t = getDictionary(locale)
  const doc = await load(kind, locale)
  if (!doc) notFound()
  return (
    <section className="section">
      <div className="container-narrow">
        <Breadcrumbs base={siteUrl()} label={t.common.breadcrumb} items={[{ name: t.nav.home, href: `/${locale}` }, { name: doc.title }]} />
        <h1 style={{ fontSize: 'var(--step-4)' }}>{doc.title}</h1>
        {!doc.legalApproved ? (
          <p className="form-status err" style={{ marginTop: 'var(--s-5)' }}>
            {t.legal.draft}
          </p>
        ) : null}
        <p style={{ color: 'var(--text-2)', fontSize: 'var(--step--1)', marginTop: 'var(--s-4)' }}>
          {doc.effectiveFrom ? `${t.legal.effective} ${new Intl.DateTimeFormat(locale === 'ka' ? 'ka-GE' : 'en-GB', { dateStyle: 'long' }).format(new Date(doc.effectiveFrom))} · ` : ''}v{doc.version}
        </p>
        <div style={{ marginTop: 'var(--s-6)' }}>
          <RichText data={doc.body} />
        </div>
        {kind === 'cookies' ? <CookieTable locale={locale} /> : null}
      </div>
    </section>
  )
}

function CookieTable({ locale }: { locale: Locale }) {
  const l = locale === 'ka' ? 'ka' : 'en'
  const t = COOKIE_TABLE_LABELS[l]
  return (
    <div className="cookie-inventory">
      <h2>{t.title}</h2>
      <p>{t.intro}</p>
      <div className="cookie-table-wrap">
        <table className="cookie-table">
          <thead>
            <tr>
              <th scope="col">{t.name}</th>
              <th scope="col">{t.provider}</th>
              <th scope="col">{t.purpose}</th>
              <th scope="col">{t.category}</th>
              <th scope="col">{t.duration}</th>
              <th scope="col">{t.party}</th>
            </tr>
          </thead>
          <tbody>
            {COOKIE_INVENTORY.map((r) => (
              <tr key={r.name}>
                <th scope="row">
                  <code>{r.name}</code>
                  <small>{t.types[r.type]}</small>
                </th>
                <td>{r.provider[l]}</td>
                <td>{r.purpose[l]}</td>
                <td>{t.cats[r.category]}</td>
                <td>{r.duration[l]}</td>
                <td>{r.party === 'first' ? t.first : t.third}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="cookie-settings-link">
        <CookieSettingsButton label={t.change} />
      </p>
    </div>
  )
}
