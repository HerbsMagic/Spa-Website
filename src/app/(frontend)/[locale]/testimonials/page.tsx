import type { Metadata } from 'next'
import { Breadcrumbs, QuoteList, SectionLink } from '@/components/blocks'
import { getDictionary } from '@/i18n/dictionaries'
import { getActiveLocales, getSiteSettings, getTestimonials } from '@/lib/data'
import { siteUrl } from '@/lib/env'
import { buildMetadata, samePath } from '@/lib/seo'
import type { Locale } from '@/lib/locales'

export const revalidate = 600

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params
  const t = getDictionary(locale)
  return buildMetadata({ locale, paths: samePath('/testimonials', await getActiveLocales()), title: t.testimonials.title, description: t.testimonials.intro })
}

export default async function TestimonialsPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  const t = getDictionary(locale)
  const [items, site] = await Promise.all([getTestimonials(locale, 60), getSiteSettings(locale)])
  return (
    <section className="section">
      <div className="container">
        <Breadcrumbs base={siteUrl()} label={t.common.breadcrumb} items={[{ name: t.nav.home, href: `/${locale}` }, { name: t.testimonials.title }]} />
        <h1>{t.testimonials.title}</h1>
        <p className="lede" style={{ margin: 'var(--s-5) 0 var(--s-7)' }}>
          {t.testimonials.intro}
        </p>
        {items.length ? <QuoteList items={items} /> : <p className="empty">{t.testimonials.none}</p>}
        {site.googleBusinessUrl ? (
          <p style={{ marginTop: 'var(--s-7)' }}>
            <SectionLink href={site.googleBusinessUrl} label={t.testimonials.google} />
          </p>
        ) : null}
      </div>
    </section>
  )
}
