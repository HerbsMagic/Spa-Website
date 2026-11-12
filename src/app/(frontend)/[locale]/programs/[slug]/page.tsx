import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Breadcrumbs, FaqList, JsonLd, PersonCard, RichText } from '@/components/blocks'
import { TrackView } from '@/components/client-bits'
import { EnquiryForm } from '@/components/forms/Forms'
import { IconArrow, IconCheck } from '@/components/icons'
import { Media } from '@/components/Media'
import { programArtwork } from '@/lib/artwork'
import { ProgramTimeline } from '@/components/ProgramTimeline'
import { getDictionary, plural } from '@/i18n/dictionaries'
import { alternateSlugs, findBySlug, previewMode } from '@/lib/data'
import { siteUrl } from '@/lib/env'
import { formatMoney } from '@/lib/money'
import { buildMetadata } from '@/lib/seo'
import { redirectToLocalizedSlug } from '@/lib/localized-redirect'
import type { Locale } from '@/lib/locales'
import type { Faq, Media as MediaDoc, Procedure, Program, Specialist } from '@/payload-types'

export const revalidate = 600
type P = { params: Promise<{ locale: Locale; slug: string }>; searchParams: Promise<Record<string, string>> }

export async function generateMetadata({ params, searchParams }: P): Promise<Metadata> {
  const { locale, slug } = await params
  const draft = await previewMode(await searchParams)
  const doc = await findBySlug('programs', decodeURIComponent(slug), locale, draft)
  if (!doc) return {}
  const alts = await alternateSlugs('programs', doc.id)
  const meta = (doc as { meta?: { title?: string; description?: string; image?: MediaDoc } }).meta
  return buildMetadata({
    locale,
    paths: Object.fromEntries(Object.entries(alts).map(([l, s]) => [l, `/programs/${s}`])),
    title: meta?.title || doc.title,
    description: meta?.description || doc.summary,
    image: meta?.image ?? (doc.heroImage as MediaDoc),
    noindex: draft,
  })
}

export default async function ProgramPage({ params, searchParams }: P) {
  const { locale, slug: raw } = await params
  const slug = decodeURIComponent(raw)
  const draft = await previewMode(await searchParams)
  const t = getDictionary(locale)
  const p = (await findBySlug('programs', slug, locale, draft)) as Program | null
  if (!p) {
    await redirectToLocalizedSlug('programs', slug, locale, '/programs')
    notFound()
  }
  const base = siteUrl()
  const days = [...(p.itinerary ?? [])]
    .sort((a, b) => a.day - b.day)
    .map((d) => ({
      day: d.day,
      title: d.title,
      description: d.description,
      procedures: (d.procedures ?? [])
        .filter((x): x is Procedure => typeof x === 'object' && x._status === 'published')
        .map((x) => ({ title: x.title, href: `/${locale}/procedures/${x.slug}` })),
    }))
  const specialists = (p.specialists ?? []).filter((s): s is Specialist => typeof s === 'object')
  const faqs = (p.faqs ?? []).filter((f): f is Faq => typeof f === 'object')

  return (
    <>
      {draft ? <div className="preview-banner">{t.common.previewBanner}</div> : null}
      <TrackView event="view_item" params={{ item_id: `program-${p.id}`, item_category: 'program' }} once={`prog-${p.id}`} />
      <section className="program-cover on-dark" style={{ background: 'var(--green-900)' }}>
        <div className="media">
          <Media media={p.heroImage as MediaDoc} priority sizes="100vw" fallbackSrc={programArtwork(p.slug)} />
        </div>
        <div className="container">
          <Breadcrumbs base={base} label={t.common.breadcrumb} items={[{ name: t.nav.home, href: `/${locale}` }, { name: t.programs.title, href: `/${locale}/programs` }, { name: p.title }]} />
          <span className="badge-soon">{plural(p.durationDays, t.common.dayOne, t.common.days)}</span>
          <h1 style={{ marginTop: 'var(--s-4)' }}>{p.title}</h1>
          {p.positioning ? <p className="lede">{p.positioning}</p> : null}
          <div className="hero-ctas">
            <a className="btn btn-gold" href="#enquiry">
              {t.programs.request}
              <IconArrow />
            </a>
            {p.priceFromMinor ? (
              <span className="btn btn-ghost tabular" style={{ pointerEvents: 'none' }}>
                {t.programs.priceFrom} {formatMoney(p.priceFromMinor, 'GEL', locale)}
              </span>
            ) : null}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container detail-grid">
          <div>
            <p className="lede" style={{ color: 'var(--text)' }}>
              {p.summary}
            </p>
            {p.intro ? <RichText data={p.intro} /> : null}

            {days.length ? (
              <div className="detail-section">
                <h2>{t.programs.structure}</h2>
                <ProgramTimeline days={days} dayLabel={t.programs.day} />
              </div>
            ) : null}

            {p.inclusions?.length || p.exclusions?.length ? (
              <div className="detail-section inclusions">
                {p.inclusions?.length ? (
                  <div>
                    <h3>{t.programs.inclusions}</h3>
                    <ul className="tick-list">
                      {p.inclusions.map((i) => (
                        <li key={i.id}>
                          <IconCheck />
                          {i.item}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {p.exclusions?.length ? (
                  <div>
                    <h3>{t.programs.exclusions}</h3>
                    <ul className="tick-list">
                      {p.exclusions.map((i) => (
                        <li key={i.id}>{i.item}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            ) : null}
            {p.preparation ? (
              <div className="detail-section">
                <h2>{t.programs.preparation}</h2>
                <RichText data={p.preparation} />
              </div>
            ) : null}
            {p.consultation ? (
              <div className="detail-section">
                <h2>{t.programs.consultation}</h2>
                <RichText data={p.consultation} />
              </div>
            ) : null}
            {faqs.length ? (
              <div className="detail-section">
                <h2>{t.nav.faq}</h2>
                <FaqList faqs={faqs} withSchema />
              </div>
            ) : null}
            <p className="note">{t.procedures.healthNote}</p>
          </div>
          <aside className="detail-aside">
            <div className="panel" id="enquiry">
              <h2>{t.programs.enquireTitle}</h2>
              {p.priceNote ? <p style={{ color: 'var(--text-2)' }}>{p.priceNote}</p> : null}
              <EnquiryForm t={t.forms} common={t.common} locale={locale} kind="program" programId={p.id} subjectLine={p.title} sourcePath={`/${locale}/programs/${p.slug}`} />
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

      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: p.title,
          description: p.summary,
          url: `${base}/${locale}/programs/${p.slug}`,
          provider: { '@id': `${base}/#business` },
          ...(p.priceFromMinor ? { offers: { '@type': 'Offer', priceCurrency: 'GEL', price: (p.priceFromMinor / 100).toFixed(2) } } : {}),
        }}
      />
    </>
  )
}
