import type { Metadata } from 'next'
import { AuraStatic } from '@/components/Aura'
import { Breadcrumbs } from '@/components/blocks'
import { SpecialistCard } from '@/components/SpecialistCard'
import { getDictionary } from '@/i18n/dictionaries'
import { getActiveLocales, listPublic } from '@/lib/data'
import { siteUrl } from '@/lib/env'
import { buildMetadata, samePath } from '@/lib/seo'
import type { Locale } from '@/lib/locales'

export const revalidate = 600

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params
  const t = getDictionary(locale)
  return buildMetadata({ locale, paths: samePath('/specialists', await getActiveLocales()), title: t.specialists.title2, description: t.specialists.lead })
}

export default async function SpecialistsPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  const t = getDictionary(locale)
  const people = (await listPublic('specialists', { locale, limit: 100, depth: 1 })).sort((a, b) => Number(Boolean(b.isFounder)) - Number(Boolean(a.isFounder)))
  return (
    <>
      <section className="detail-hero">
        <AuraStatic className="detail-aura" rings={6} strokeOpacity={0.45} />
        <div className="container">
          <Breadcrumbs base={siteUrl()} label={t.common.breadcrumb} items={[{ name: t.nav.home, href: `/${locale}` }, { name: t.specialists.title }]} />
          <h1>{t.specialists.title2}</h1>
          <p className="lede" style={{ marginTop: 'var(--s-5)' }}>
            {t.specialists.lead}
          </p>
        </div>
      </section>
      <section className="section-tight" style={{ paddingTop: 0 }}>
        <div className="container">
          {people.length ? (
            <div className="spec-list">
              {people.map((s, i) => (
                <SpecialistCard key={s.id} s={s} locale={locale} t={t.specialists} priority={i === 0} />
              ))}
            </div>
          ) : (
            <p className="empty">{t.specialists.none}</p>
          )}
        </div>
      </section>
    </>
  )
}
