import type { Metadata } from 'next'
import { AuraStatic } from '@/components/Aura'
import { Breadcrumbs } from '@/components/blocks'
import { Finder } from '@/components/Finder'
import { getDictionary } from '@/i18n/dictionaries'
import { getActiveLocales, listPublic } from '@/lib/data'
import { siteUrl } from '@/lib/env'
import { buildMetadata, samePath } from '@/lib/seo'
import type { Locale } from '@/lib/locales'

export const revalidate = 600

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params
  const t = getDictionary(locale)
  return buildMetadata({ locale, paths: samePath('/find-your-aura', await getActiveLocales()), title: t.finder.title, description: t.finder.intro })
}

export default async function FinderPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  const t = getDictionary(locale)
  const procs = await listPublic('procedures', { locale, limit: 200, depth: 0 })
  const items = procs.map((p) => ({
    id: p.id,
    title: p.title,
    summary: p.summary,
    href: `/${locale}/procedures/${p.slug}`,
    minutes: (p.options ?? []).map((o) => o.minutes),
    experience: (p.experience ?? []) as string[],
    featured: Boolean(p.featured),
    sortOrder: p.sortOrder ?? 100,
  }))
  return (
    <section className="detail-hero" style={{ minHeight: '70vh' }}>
      <AuraStatic className="detail-aura" rings={7} strokeOpacity={0.45} />
      <div className="container">
        <Breadcrumbs base={siteUrl()} label={t.common.breadcrumb} items={[{ name: t.nav.home, href: `/${locale}` }, { name: t.finder.title }]} />
        <h1 style={{ marginBottom: 'var(--s-5)' }}>{t.finder.title}</h1>
        <Finder items={items} t={t.finder} locale={locale} />
      </div>
    </section>
  )
}
