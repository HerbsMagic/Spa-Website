import type { Metadata } from 'next'
import { Breadcrumbs } from '@/components/blocks'
import { DataRequestForm } from '@/components/forms/Forms'
import { getDictionary } from '@/i18n/dictionaries'
import { getActiveLocales } from '@/lib/data'
import { siteUrl } from '@/lib/env'
import { buildMetadata, samePath } from '@/lib/seo'
import type { Locale } from '@/lib/locales'

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params
  const t = getDictionary(locale)
  return buildMetadata({ locale, paths: samePath('/privacy-request', await getActiveLocales()), title: t.privacyRequest.title })
}

export default async function PrivacyRequestPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  const t = getDictionary(locale)
  return (
    <section className="section">
      <div className="container-narrow">
        <Breadcrumbs base={siteUrl()} label={t.common.breadcrumb} items={[{ name: t.nav.home, href: `/${locale}` }, { name: t.privacyRequest.title }]} />
        <h1 style={{ fontSize: 'var(--step-4)' }}>{t.privacyRequest.title}</h1>
        <p className="lede" style={{ margin: 'var(--s-5) 0 var(--s-7)' }}>
          {t.privacyRequest.intro}
        </p>
        <div className="panel">
          <DataRequestForm t={t.privacyRequest} forms={t.forms} common={t.common} locale={locale} />
        </div>
      </div>
    </section>
  )
}
