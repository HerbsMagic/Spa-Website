import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ChapterNav, ProcedureHero } from '@/components/ProcedureHero'
import { intensityOf } from '@/lib/intensity'
import { Breadcrumbs, FaqList, JsonLd, PersonCard, RichText } from '@/components/blocks'
import { TrackView } from '@/components/client-bits'
import { EnquiryForm } from '@/components/forms/Forms'
import { Media } from '@/components/Media'
import { getDictionary } from '@/i18n/dictionaries'
import { listPublic, alternateSlugs, findBySlug, previewMode } from '@/lib/data'
import { siteUrl } from '@/lib/env'
import { formatMoney } from '@/lib/money'
import { buildMetadata } from '@/lib/seo'
import { redirectToLocalizedSlug } from '@/lib/localized-redirect'
import type { Locale } from '@/lib/locales'
import { procedureArtwork } from '@/lib/artwork'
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
  // Specialists confirmed for this treatment (set on each specialist profile).
  const specialists = (await listPublic('specialists', { locale, where: { treatments: { contains: p.id } }, limit: 20, depth: 1 })) as Specialist[]
  const related = (p.related ?? []).filter((r): r is Procedure => typeof r === 'object' && r._status === 'published')
  const faqs = (p.faqs ?? []).filter((f): f is Faq => typeof f === 'object')
  const fmt = (m: number) => formatMoney(m, 'GEL', locale)
  const experience = (p.experience ?? []) as string[]
  const chapters = [
    p.whatHappens && { id: 'what-happens', label: t.procedures.whatHappens },
    p.purpose && { id: 'purpose', label: t.procedures.purpose },
    p.suitability && { id: 'suitability', label: t.procedures.suitability },
    p.consultation && { id: 'consultation', label: t.procedures.consultation },
    p.preparation && { id: 'preparation', label: t.procedures.preparation },
    faqs.length && { id: 'faq', label: t.nav.faq },
  ].filter(Boolean) as { id: string; label: string }[]

  return (
    <>
      {draft ? <div className="preview-banner">{t.common.previewBanner}</div> : null}
      <TrackView event="view_item" params={{ item_id: `procedure-${p.id}`, item_category: 'procedure' }} once={`proc-${p.id}`} />
      <ProcedureHero
        crumbs={
          <Breadcrumbs
            base={base}
            label={t.common.breadcrumb}
            items={[{ name: t.nav.home, href: `/${locale}` }, { name: t.procedures.title, href: `/${locale}/procedures` }, { name: p.title }]}
          />
        }
        title={p.title}
        summary={p.summary}
        category={cat?.title}
        slug={p.slug}
        image={<Media media={p.heroImage as MediaDoc} priority sizes="(min-width: 980px) 420px, 90vw" fallbackSrc={procedureArtwork(cat?.slug, p.slug)} />}
        options={(p.options ?? []).map((o) => ({ minutes: o.minutes, price: fmt(o.priceMinor), label: o.label }))}
        priceOnRequest={Boolean(p.priceOnRequest)}
        level={intensityOf(experience)}
        bookHref={p.bookable !== false && !p.priceOnRequest ? `/${locale}/booking?p=${p.id}` : null}
        feels={experience[0] ? t.procedures.feelsLabels[experience[0] as keyof typeof t.procedures.feelsLabels] : null}
        t={{
          yourTime: t.procedures.yourTime,
          chooseTime: t.procedures.chooseTime,
          enquireFor: t.procedures.enquireFor,
          intensity: t.procedures.intensity,
          feels: t.procedures.feels,
          min: t.common.min,
          priceOnRequest: t.common.priceOnRequest,
          lanes: t.procedures.atlas.lanes,
        }}
      />

      <section className="section-tight" style={{ paddingTop: 0 }}>
        <div className="container detail-grid">
          <div>
            <ChapterNav items={chapters} label={t.procedures.chapters} />
            {p.whatHappens ? (
              <div className="detail-section chapter" id="what-happens">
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
              <div className="detail-section chapter" id="purpose">
                <h2>{t.procedures.purpose}</h2>
                <RichText data={p.purpose} />
              </div>
            ) : null}
            {p.suitability ? (
              <div className="detail-section chapter" id="suitability">
                <h2>{t.procedures.suitability}</h2>
                <RichText data={p.suitability} />
              </div>
            ) : null}
            {p.consultation ? (
              <div className="detail-section chapter" id="consultation">
                <h2>{t.procedures.consultation}</h2>
                <RichText data={p.consultation} />
              </div>
            ) : null}
            {p.preparation ? (
              <div className="detail-section chapter" id="preparation">
                <h2>{t.procedures.preparation}</h2>
                <p className="prose">{p.preparation}</p>
              </div>
            ) : null}
            <p className="note">{t.procedures.healthNote}</p>
            {faqs.length ? (
              <div className="detail-section chapter" id="faq">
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
            <ul className="related-cards">
              {related.map((r) => {
                const rc = typeof r.category === 'object' && r.category ? r.category : null
                return (
                  <li key={r.id}>
                    <Link href={`/${locale}/procedures/${r.slug}`} className="related-card">
                      <span className="related-art">
                        <Media media={r.heroImage as MediaDoc} sizes="(min-width: 900px) 30vw, 90vw" fallbackSrc={procedureArtwork(rc?.slug, r.slug)} />
                      </span>
                      <span className="related-body">
                        <strong>{r.title}</strong>
                        <span>{r.summary}</span>
                      </span>
                    </Link>
                  </li>
                )
              })}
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
