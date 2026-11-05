import type { Metadata } from 'next'
import Link from 'next/link'
import { AuraStatic } from '@/components/Aura'
import { ArticleCard, Breadcrumbs } from '@/components/blocks'
import { SavedArticles } from '@/components/client-bits'
import { getDictionary } from '@/i18n/dictionaries'
import { getActiveLocales, listPublic, payloadClient } from '@/lib/data'
import { siteUrl } from '@/lib/env'
import { buildMetadata, samePath } from '@/lib/seo'
import type { Locale } from '@/lib/locales'

export const revalidate = 600
type P = { params: Promise<{ locale: Locale }>; searchParams: Promise<{ topic?: string }> }

export async function generateMetadata({ params, searchParams }: P): Promise<Metadata> {
  const { locale } = await params
  const { topic } = await searchParams
  const t = getDictionary(locale)
  // Filtered views are not separate indexable pages.
  return buildMetadata({ locale, paths: samePath('/journal', await getActiveLocales()), title: t.journal.title, description: t.journal.intro, noindex: Boolean(topic) })
}

export default async function JournalPage({ params, searchParams }: P) {
  const { locale } = await params
  const { topic } = await searchParams
  const t = getDictionary(locale)
  const payload = await payloadClient()
  const cats = await payload.find({ collection: 'journal-categories', locale, sort: 'sortOrder', limit: 30 })
  const current = cats.docs.find((c) => c.slug === topic)
  const articles = await listPublic('articles', { locale, limit: 60, sort: '-publishedAt', where: current ? { category: { equals: current.id } } : undefined })
  return (
    <>
      <section className="detail-hero">
        <AuraStatic className="detail-aura" rings={6} strokeOpacity={0.45} />
        <div className="container">
          <Breadcrumbs base={siteUrl()} label={t.common.breadcrumb} items={[{ name: t.nav.home, href: `/${locale}` }, { name: t.journal.title }]} />
          <h1>{t.journal.title}</h1>
          <p className="lede" style={{ marginTop: 'var(--s-5)' }}>
            {t.journal.intro}
          </p>
        </div>
      </section>
      <section className="section-tight" style={{ paddingTop: 0 }}>
        <div className="container">
          <SavedArticles label={t.journal.savedList} />
          {cats.docs.length ? (
            <nav className="filter-row" aria-label={t.journal.all} style={{ marginBottom: 'var(--s-7)' }}>
              <Link className="chip" href={`/${locale}/journal`} aria-current={!current ? 'true' : undefined}>
                {t.journal.all}
              </Link>
              {cats.docs.map((c) => (
                <Link key={c.id} className="chip" href={`/${locale}/journal?topic=${c.slug}`} aria-current={current?.id === c.id ? 'true' : undefined}>
                  {c.title}
                </Link>
              ))}
            </nav>
          ) : null}
          {articles.length ? (
            <div className="journal-grid">
              {articles.map((a, i) => (
                <ArticleCard key={a.id} a={a} locale={locale} lead={i === 0 && !current} />
              ))}
            </div>
          ) : (
            <p className="empty">{t.journal.none}</p>
          )}
        </div>
      </section>
    </>
  )
}
