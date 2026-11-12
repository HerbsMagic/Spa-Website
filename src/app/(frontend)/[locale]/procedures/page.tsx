import type { Metadata } from 'next'
import { Suspense } from 'react'
import { AuraStatic } from '@/components/Aura'
import { Breadcrumbs, JsonLd } from '@/components/blocks'
import { ProcedureExplorer, type ProcedureCard } from '@/components/ProcedureExplorer'
import { getDictionary } from '@/i18n/dictionaries'
import { getActiveLocales, listPublic, payloadClient } from '@/lib/data'
import { siteUrl } from '@/lib/env'
import { buildMetadata, samePath } from '@/lib/seo'
import type { Locale } from '@/lib/locales'
import type { Media as MediaDoc } from '@/payload-types'

export const revalidate = 600

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params
  const t = getDictionary(locale)
  return buildMetadata({ locale, paths: samePath('/procedures', await getActiveLocales()), title: t.procedures.title, description: t.procedures.intro })
}

export default async function ProceduresPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  const t = getDictionary(locale)
  const payload = await payloadClient()
  const [procs, cats] = await Promise.all([
    listPublic('procedures', { locale, limit: 200, depth: 1 }),
    payload.find({ collection: 'procedure-categories', locale, sort: 'sortOrder', limit: 50 }),
  ])
  const items: ProcedureCard[] = procs.map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    summary: p.summary,
    categorySlug: typeof p.category === 'object' && p.category ? p.category.slug : null,
    categoryTitle: typeof p.category === 'object' && p.category ? p.category.title : null,
    options: (p.options ?? []).map((o) => ({ minutes: o.minutes, priceMinor: o.priceMinor, label: o.label })),
    priceOnRequest: Boolean(p.priceOnRequest),
    image: typeof p.heroImage === 'object' ? p.heroImage as MediaDoc : null,
    experience: (p.experience ?? []) as string[],
  }))
  const usedCats = new Set(items.map((i) => i.categorySlug))
  const categories = cats.docs.filter((c) => usedCats.has(c.slug)).map((c) => ({ slug: c.slug, title: c.title }))
  const base = siteUrl()

  return (
    <>
      <section className="detail-hero">
        <AuraStatic className="detail-aura" rings={6} strokeOpacity={0.45} />
        <div className="container">
          <Breadcrumbs base={base} label={t.common.breadcrumb} items={[{ name: t.nav.home, href: `/${locale}` }, { name: t.procedures.title }]} />
          <h1 style={{ maxWidth: '14ch' }}>{t.procedures.title}</h1>
          <p className="lede" style={{ marginTop: 'var(--s-5)' }}>
            {t.procedures.intro}
          </p>
        </div>
      </section>
      <section className="section-tight" style={{ paddingTop: 0 }}>
        <div className="container">
          {items.length ? (
            <Suspense>
              <ProcedureExplorer items={items} categories={categories} locale={locale} t={t.procedures} common={t.common} />
            </Suspense>
          ) : (
            <p className="empty">{t.procedures.none}</p>
          )}
          <p className="note">{t.procedures.healthNote}</p>
        </div>
      </section>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'OfferCatalog',
          name: t.procedures.title,
          itemListElement: items.map((p) => ({
            '@type': 'Offer',
            itemOffered: { '@type': 'Service', name: p.title, url: `${base}/${locale}/procedures/${p.slug}` },
            ...(p.priceOnRequest || !p.options[0] ? {} : { priceCurrency: 'GEL', price: (Math.min(...p.options.map((o) => o.priceMinor)) / 100).toFixed(2) }),
          })),
        }}
      />
    </>
  )
}
