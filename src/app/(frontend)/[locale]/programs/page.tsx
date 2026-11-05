import type { Metadata } from 'next'
import { AuraStatic } from '@/components/Aura'
import { Breadcrumbs, ProgramCard } from '@/components/blocks'
import { getDictionary } from '@/i18n/dictionaries'
import { getActiveLocales, listPublic } from '@/lib/data'
import { siteUrl } from '@/lib/env'
import { buildMetadata, samePath } from '@/lib/seo'
import type { Locale } from '@/lib/locales'

export const revalidate = 600

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params
  const t = getDictionary(locale)
  return buildMetadata({ locale, paths: samePath('/programs', await getActiveLocales()), title: t.programs.title, description: t.programs.intro })
}

export default async function ProgramsPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  const t = getDictionary(locale)
  const programs = await listPublic('programs', { locale, limit: 50 })
  return (
    <>
      <section className="detail-hero">
        <AuraStatic className="detail-aura" rings={6} strokeOpacity={0.45} />
        <div className="container">
          <Breadcrumbs base={siteUrl()} label={t.common.breadcrumb} items={[{ name: t.nav.home, href: `/${locale}` }, { name: t.programs.title }]} />
          <h1>{t.programs.title}</h1>
          <p className="lede" style={{ marginTop: 'var(--s-5)' }}>
            {t.programs.intro}
          </p>
        </div>
      </section>
      <section className="section-tight" style={{ paddingTop: 0 }}>
        <div className="container">
          {programs.length ? (
            <div className="program-strip">
              {programs.map((p) => (
                <ProgramCard key={p.id} p={p} locale={locale} common={t.common} priceFromLabel={t.programs.priceFrom} />
              ))}
            </div>
          ) : (
            <p className="empty">{t.programs.none}</p>
          )}
        </div>
      </section>
    </>
  )
}
