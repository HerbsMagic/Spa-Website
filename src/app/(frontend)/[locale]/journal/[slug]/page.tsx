import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Breadcrumbs, JsonLd, RichText } from '@/components/blocks'
import { BookmarkButton, ReadingProgress } from '@/components/client-bits'
import { Media } from '@/components/Media'
import { articleArtwork } from '@/lib/artwork'
import { getDictionary } from '@/i18n/dictionaries'
import { alternateSlugs, findBySlug, previewMode } from '@/lib/data'
import { siteUrl } from '@/lib/env'
import { buildMetadata } from '@/lib/seo'
import { redirectToLocalizedSlug } from '@/lib/localized-redirect'
import type { Locale } from '@/lib/locales'
import type { Article, Media as MediaDoc, Procedure, Program, Specialist } from '@/payload-types'

export const revalidate = 600
type P = { params: Promise<{ locale: Locale; slug: string }>; searchParams: Promise<Record<string, string>> }

export async function generateMetadata({ params, searchParams }: P): Promise<Metadata> {
  const { locale, slug } = await params
  const draft = await previewMode(await searchParams)
  const doc = await findBySlug('articles', decodeURIComponent(slug), locale, draft)
  if (!doc) return {}
  const alts = await alternateSlugs('articles', doc.id)
  const meta = (doc as { meta?: { title?: string; description?: string; image?: MediaDoc } }).meta
  return buildMetadata({
    locale,
    type: 'article',
    paths: Object.fromEntries(Object.entries(alts).map(([l, s]) => [l, `/journal/${s}`])),
    title: meta?.title || doc.title,
    description: meta?.description || doc.excerpt,
    image: meta?.image ?? (doc.heroImage as MediaDoc),
    noindex: draft,
  })
}

export default async function ArticlePage({ params, searchParams }: P) {
  const { locale, slug: raw } = await params
  const slug = decodeURIComponent(raw)
  const draft = await previewMode(await searchParams)
  const t = getDictionary(locale)
  const a = (await findBySlug('articles', slug, locale, draft)) as Article | null
  if (!a) {
    await redirectToLocalizedSlug('articles', slug, locale, '/journal')
    notFound()
  }
  const base = siteUrl()
  const author = typeof a.author === 'object' ? (a.author as Specialist | null) : null
  const reviewer = typeof a.reviewer === 'object' ? (a.reviewer as Specialist | null) : null
  const df = (d?: string | null) => (d ? new Intl.DateTimeFormat(locale === 'ka' ? 'ka-GE' : 'en-GB', { dateStyle: 'long', timeZone: 'Asia/Tbilisi' }).format(new Date(d)) : null)
  const relP = (a.relatedProcedures ?? []).filter((x): x is Procedure => typeof x === 'object' && x._status === 'published')
  const relG = (a.relatedPrograms ?? []).filter((x): x is Program => typeof x === 'object' && x._status === 'published')
  const url = `${base}/${locale}/journal/${a.slug}`

  return (
    <article>
      <ReadingProgress label={t.journal.readingProgress} />
      {draft ? <div className="preview-banner">{t.common.previewBanner}</div> : null}
      <header className="section-tight">
        <div className="container-narrow">
          <Breadcrumbs base={base} label={t.common.breadcrumb} items={[{ name: t.nav.home, href: `/${locale}` }, { name: t.journal.title, href: `/${locale}/journal` }, { name: a.title }]} />
          <h1 style={{ fontSize: 'var(--step-4)' }}>{a.title}</h1>
          <p className="lede" style={{ marginTop: 'var(--s-5)' }}>
            {a.excerpt}
          </p>
          <p style={{ color: 'var(--text-2)', fontSize: 'var(--step--1)', marginTop: 'var(--s-5)' }}>
            {author ? (
              <>
                {t.journal.by} <Link href={`/${locale}/specialists/${author.slug}`}>{author.name}</Link>.{' '}
              </>
            ) : null}
            {a.publishedAt ? `${t.common.published} ${df(a.publishedAt)}. ` : ''}
            {reviewer ? (
              <>
                {t.common.reviewedBy} <Link href={`/${locale}/specialists/${reviewer.slug}`}>{reviewer.name}</Link>
                {a.reviewedAt ? `, ${df(a.reviewedAt)}` : ''}.
              </>
            ) : null}
          </p>
          <BookmarkButton id={`a-${a.id}`} title={a.title} href={`/${locale}/journal/${a.slug}`} saveLabel={t.journal.save} savedLabel={t.journal.saved} />
        </div>
      </header>
      <div className="container" style={{ marginBottom: 'var(--s-7)' }}>
        <div style={{ position: 'relative', aspectRatio: '16 / 8', borderRadius: 'var(--r-lg)', overflow: 'hidden' }}>
          <Media media={a.heroImage as MediaDoc} priority sizes="(min-width: 1260px) 1260px, 100vw" fallbackSrc={articleArtwork(a.slug)} />
        </div>
      </div>
      <div className="container-narrow" style={{ paddingBottom: 'var(--s-9)' }}>
        <RichText data={a.body} />
        {a.references?.length ? (
          <section className="detail-section">
            <h2 style={{ fontSize: 'var(--step-2)' }}>{t.journal.references}</h2>
            <ol className="prose" style={{ fontSize: 'var(--step--1)' }}>
              {a.references.map((r) => (
                <li key={r.id}>{r.url ? <a href={r.url} target="_blank" rel="noopener">{r.title}</a> : r.title}</li>
              ))}
            </ol>
          </section>
        ) : null}
        {relP.length || relG.length ? (
          <section className="detail-section">
            <h2 style={{ fontSize: 'var(--step-2)' }}>{t.journal.related}</h2>
            <ul className="tag-list">
              {relP.map((p) => (
                <li key={`p${p.id}`}>
                  <Link className="chip" href={`/${locale}/procedures/${p.slug}`}>
                    {p.title}
                  </Link>
                </li>
              ))}
              {relG.map((p) => (
                <li key={`g${p.id}`}>
                  <Link className="chip" href={`/${locale}/programs/${p.slug}`}>
                    {p.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        <p className="note">{t.procedures.healthNote}</p>
      </div>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: a.title,
          description: a.excerpt,
          url,
          mainEntityOfPage: url,
          datePublished: a.publishedAt ?? undefined,
          dateModified: a.updatedAt,
          inLanguage: locale,
          author: author ? { '@type': 'Person', name: author.name, url: `${base}/${locale}/specialists/${author.slug}` } : { '@type': 'Organization', name: 'Aura Plus' },
          ...(reviewer ? { reviewedBy: { '@type': 'Person', name: reviewer.name } } : {}),
          publisher: { '@id': `${base}/#business` },
          image: typeof a.heroImage === 'object' && a.heroImage?.url ? `${base}${a.heroImage.url}` : undefined,
        }}
      />
    </article>
  )
}
