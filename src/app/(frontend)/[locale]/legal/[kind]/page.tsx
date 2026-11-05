import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Breadcrumbs, RichText } from '@/components/blocks'
import { getDictionary } from '@/i18n/dictionaries'
import { getActiveLocales, payloadClient } from '@/lib/data'
import { siteUrl } from '@/lib/env'
import { buildMetadata, samePath } from '@/lib/seo'
import type { Locale } from '@/lib/locales'
import type { LegalPage } from '@/payload-types'

export const revalidate = 600
const KINDS = ['privacy', 'cookies', 'terms', 'accessibility'] as const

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
      </div>
    </section>
  )
}
