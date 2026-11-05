import type { Metadata } from 'next'
import { AuraStatic } from '@/components/Aura'
import { Breadcrumbs, PersonCard } from '@/components/blocks'
import { getDictionary } from '@/i18n/dictionaries'
import { getActiveLocales, listPublic } from '@/lib/data'
import { siteUrl } from '@/lib/env'
import { buildMetadata, samePath } from '@/lib/seo'
import type { Locale } from '@/lib/locales'

export const revalidate = 600

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params
  const t = getDictionary(locale)
  return buildMetadata({ locale, paths: samePath('/specialists', await getActiveLocales()), title: t.specialists.title, description: t.specialists.intro })
}

export default async function SpecialistsPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  const t = getDictionary(locale)
  const people = await listPublic('specialists', { locale, limit: 100 })
  return (
    <>
      <section className="detail-hero">
        <AuraStatic className="detail-aura" rings={6} strokeOpacity={0.45} />
        <div className="container">
          <Breadcrumbs base={siteUrl()} label={t.common.breadcrumb} items={[{ name: t.nav.home, href: `/${locale}` }, { name: t.specialists.title }]} />
          <h1>{t.specialists.title}</h1>
          <p className="lede" style={{ marginTop: 'var(--s-5)' }}>
            {t.specialists.intro}
          </p>
        </div>
      </section>
      <section className="section-tight" style={{ paddingTop: 0 }}>
        <div className="container">
          {people.length ? (
            <div className="people">
              {people.map((s) => (
                <PersonCard key={s.id} p={s} locale={locale} t={t.specialists} />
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
