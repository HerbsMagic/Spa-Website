import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { AuraStatic } from '@/components/Aura'
import { Breadcrumbs, FaqList, JsonLd, PersonCard, RichText } from '@/components/blocks'
import { TrackView } from '@/components/client-bits'
import { EnquiryForm } from '@/components/forms/Forms'
import { Media } from '@/components/Media'
import { getDictionary } from '@/i18n/dictionaries'
import { alternateSlugs, findBySlug, previewMode } from '@/lib/data'
import { siteUrl } from '@/lib/env'
import { formatMoney } from '@/lib/money'
import { buildMetadata } from '@/lib/seo'
import { redirectToLocalizedSlug } from '@/lib/localized-redirect'
import type { Locale } from '@/lib/locales'
import type { Faq, Media as MediaDoc, Procedure, Specialist } from '@/payload-types'

export const revalidate = 600

type P = { params: Promise<{ locale: Locale; slug: string }>; searchParams: Promise<Record<string, string>> }

export async function generateMetadata({ params, searchParams }: P): Promise<Metadata> {
  const { locale, slug } = await params
  const draft = await previewMode(await searchParams)
  const doc = await findBySlug('procedures', decodeURIComponent(slug), locale, draft)
  if (!doc) return {}
  const alts = await alternateSlugs('procedures', doc.id)
  const meta = (doc as { meta?: { title?: string; description?: string; image?: MediaDoc } }).meta
  return buildMetadata({
    locale,
    paths: Object.fromEntries(Object.entries(alts).map(([l, s]) => [l, `/procedures/${s}`])),
    title: meta?.title || doc.title,
    description: meta?.description || doc.summary,
    image: meta?.image ?? (doc.heroImage as MediaDoc),
    noindex: draft,
  })
}

export default async function ProcedurePage({ params, searchParams }: P) {
  const { locale, slug: raw } = await params
  const slug = decodeURIComponent(raw)
  const draft = await previewMode(await searchParams)
  const t = getDictionary(locale)
  const p = (await findBySlug('procedures', slug, locale, draft)) as Procedure | null
  if (!p) {
    await redirectToLocalizedSlug('procedures', slug, locale, '/procedures')
    notFound()
  }
  const base = siteUrl()
  const cat = typeof p.category === 'object' && p.category ? p.category : null
  const specialists = (p.specialists ?? []).filter((s): s is Specialist => typeof s === 'object')
  const related = (p.related ?? []).filter((r): r is Procedure => typeof r === 'object' && r._status === 'published')
  const faqs = (p.faqs ?? []).filter((f): f is Faq => typeof f === 'object')
  const fmt = (m: number) => formatMoney(m, 'GEL', locale)

  return (
    <>
      {draft ? <div className="preview-banner">{t.common.previewBanner}</div> : null}
      <TrackView event="view_item" params={{ item_id: `procedure-${p.id}`, item_category: 'procedure' }} once={`proc-${p.id}`} />
      <section className="detail-hero">
        <AuraStatic className="detail-aura" rings={6} strokeOpacity={0.4} />
        <div className="container">
          <Breadcrumbs
            base={base}
            label={t.common.breadcrumb}
            items={[{ name: t.nav.home, href: `/${locale}` }, { name: t.procedures.title, href: `/${locale}/procedures` }, { name: p.title }]}
          />
          <div className="detail-grid">
            <div>
              {cat ? <div className="proc-cat">{cat.title}</div> : null}
              <h1 style={{ fontSize: 'var(--step-4)' }}>{p.title}</h1>
              <p className="lede" style={{ marginTop: 'var(--s-5)' }}>
                {p.summary}
              </p>
              <ul className="facts tabular">
                {(p.options ?? []).map((o) => (
                  <li key={o.id}>
                    {o.label || `${o.minutes} ${t.common.min}`}
                    {p.priceOnRequest ? '' : ` — ${fmt(o.priceMinor)}`}
                  </li>
                ))}
              </ul>
            </div>
            <div className="media-arch" style={{ maxHeight: 520 }}>
              <Media media={p.heroImage as MediaDoc} priority sizes="(min-width: 980px) 360px, 100vw" fallback="green" />
            </div>
          </div>
        </div>
      </section>

      <section className="section-tight" style={{ paddingTop: 0 }}>
        <div className="container detail-grid">
          <div>
            {p.whatHappens ? (
              <div className="detail-section">
                <h2>{t.procedures.whatHappens}</h2>
                <RichText data={p.whatHappens} />
              </div>
            ) : null}
            {p.body ? (
              <div className="detail-section">
                <RichText data={p.body} />
              </div>
            ) : null}
            {p.purpose ? (
              <div className="detail-section">
                <h2>{t.procedures.purpose}</h2>
                <RichText data={p.purpose} />
              </div>
            ) : null}
            {p.suitability ? (
              <div className="detail-section">
                <h2>{t.procedures.suitability}</h2>
                <RichText data={p.suitability} />
              </div>
            ) : null}
            {p.consultation ? (
              <div className="detail-section">
                <h2>{t.procedures.consultation}</h2>
                <RichText data={p.consultation} />
              </div>
            ) : null}
            {p.preparation ? (
              <div className="detail-section">
                <h2>{t.procedures.preparation}</h2>
                <p className="prose">{p.preparation}</p>
              </div>
            ) : null}
            <p className="note">{t.procedures.healthNote}</p>
            {faqs.length ? (
              <div className="detail-section">
                <h2>{t.nav.faq}</h2>
                <FaqList faqs={faqs} withSchema />
              </div>
            ) : null}
          </div>
          <aside className="detail-aside">
            <div className="panel">
              <h2>{t.procedures.options}</h2>
              <dl className="price-table tabular">
                {(p.options ?? []).map((o) => (
                  <div key={o.id}>
                    <dt>{o.label || `${o.minutes} ${t.common.min}`}</dt>
                    <dd>{p.priceOnRequest ? t.common.priceOnRequest : fmt(o.priceMinor)}</dd>
                  </div>
                ))}
              </dl>
              <h3 style={{ marginTop: 'var(--s-6)', fontSize: 'var(--step-1)' }} id="enquiry">
                {t.procedures.enquireTitle}
              </h3>
              <EnquiryForm t={t.forms} common={t.common} locale={locale} kind="procedure" procedureId={p.id} subjectLine={p.title} sourcePath={`/${locale}/procedures/${p.slug}`} />
            </div>
          </aside>
        </div>
      </section>

      {specialists.length ? (
        <section className="section-tight surface-linen">
          <div className="container">
            <h2 style={{ fontSize: 'var(--step-3)', marginBottom: 'var(--s-6)' }}>{t.procedures.specialists}</h2>
            <div className="people">
              {specialists.map((s) => (
                <PersonCard key={s.id} p={s} locale={locale} t={t.specialists} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {related.length ? (
        <section className="section-tight">
          <div className="container">
            <h2 style={{ fontSize: 'var(--step-3)', marginBottom: 'var(--s-5)' }}>{t.procedures.related}</h2>
            <ul className="routes">
              {related.map((r) => (
                <li key={r.id} className="route">
                  <Link href={`/${locale}/procedures/${r.slug}`}>
                    <span className="route-title" style={{ fontSize: 'var(--step-2)' }}>
                      {r.title}
                    </span>
                    <span className="route-meta">{r.summary}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: p.title,
          description: p.summary,
          url: `${base}/${locale}/procedures/${p.slug}`,
          provider: { '@id': `${base}/#business` },
          areaServed: { '@type': 'City', name: 'Tbilisi' },
          ...(p.priceOnRequest || !p.options?.length
            ? {}
            : {
                offers: p.options.map((o) => ({ '@type': 'Offer', priceCurrency: 'GEL', price: (o.priceMinor / 100).toFixed(2), name: o.label || `${o.minutes} min` })),
              }),
        }}
      />
    </>
  )
}
