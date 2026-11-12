import type { Metadata } from 'next'
import { Aura } from '@/components/Aura'
import { Breadcrumbs } from '@/components/blocks'
import { CorporateForm } from '@/components/forms/Forms'
import { IconArrow } from '@/components/icons'
import { getDictionary } from '@/i18n/dictionaries'
import { getActiveLocales, getGlobal } from '@/lib/data'
import { siteUrl } from '@/lib/env'
import { buildMetadata, samePath } from '@/lib/seo'
import type { Locale } from '@/lib/locales'
import { Media } from '@/components/Media'

export const revalidate = 600

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params
  const page = await getGlobal('corporate-page', locale)
  const t = getDictionary(locale)
  const meta = (page as { meta?: { title?: string; description?: string } }).meta
  return buildMetadata({ locale, paths: samePath('/business', await getActiveLocales()), title: meta?.title || t.nav.business, description: meta?.description || page.intro })
}

export default async function BusinessPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  const t = getDictionary(locale)
  const page = await getGlobal('corporate-page', locale)
  const offers = page.offers?.length
    ? page.offers.map((o) => ({ key: o.key, title: o.title, text: o.text ?? '' }))
    : Object.entries(t.corporate.defaultOffers).map(([key, title]) => ({ key, title, text: '' }))

  return (
    <>
      <section className="detail-hero on-dark" style={{ position: 'relative', overflow: 'hidden', paddingBlock: 'var(--s-9)' }}>
        <Aura className="band-aura" rings={8} strokeOpacity={0.5} />
        <div className="container split" style={{ position: 'relative' }}>
          <div>
            <Breadcrumbs base={siteUrl()} label={t.common.breadcrumb} items={[{ name: t.nav.home, href: `/${locale}` }, { name: t.nav.business }]} />
            {/* Section name is fixed by the brief: "Aura for Business Customers" */}
            <h1 style={{ maxWidth: '14ch' }}>{t.nav.business}</h1>
            {page.intro ? (
              <p className="lede" style={{ marginTop: 'var(--s-5)' }}>
                {page.intro}
              </p>
            ) : null}
            <div className="hero-ctas">
              <a className="btn btn-gold" href="#proposal-form">
                {t.corporate.cta}
                <IconArrow />
              </a>
            </div>
          </div>
          <div className="media-arch"><Media fallbackSrc="/images/business-wellness.webp" priority sizes="(min-width: 900px) 45vw, 100vw" /></div>
        </div>
      </section>
      <section className="section">
        <div className="container">
          {page.heading ? <h2 style={{ marginBottom: 'var(--s-6)', maxWidth: '20ch' }}>{page.heading}</h2> : null}
          <ul className="offer-list">
            {offers.map((o) => (
              <li key={o.key}>
                <h3>{o.title}</h3>
                {o.text ? <p>{o.text}</p> : null}
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="section surface-linen" id="proposal-form">
        <div className="container split" style={{ alignItems: 'start' }}>
          <div>
            <h2>{t.corporate.formTitle}</h2>
            {page.closingText ? (
              <p className="lede" style={{ marginTop: 'var(--s-5)' }}>
                {page.closingText}
              </p>
            ) : null}
          </div>
          <div className="panel">
            <CorporateForm t={t.corporate} forms={t.forms} common={t.common} locale={locale} offers={offers} />
          </div>
        </div>
      </section>
    </>
  )
}
