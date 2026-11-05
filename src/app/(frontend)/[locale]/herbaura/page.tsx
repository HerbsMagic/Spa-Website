import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { AuraStatic } from '@/components/Aura'
import { Breadcrumbs, RichText } from '@/components/blocks'
import { Media } from '@/components/Media'
import { getDictionary } from '@/i18n/dictionaries'
import { getActiveLocales, getGlobal, getSiteSettings } from '@/lib/data'
import { siteUrl } from '@/lib/env'
import { safeExternalUrl } from '@/lib/contact'
import { buildMetadata, samePath } from '@/lib/seo'
import type { Locale } from '@/lib/locales'
import type { Media as MediaDoc } from '@/payload-types'

export const revalidate = 600

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params
  const page = await getGlobal('herbaura-page', locale)
  return buildMetadata({ locale, paths: samePath('/herbaura', await getActiveLocales()), title: 'Herbaura', description: page.intro })
}

export default async function HerbauraPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  const site = await getSiteSettings(locale)
  const external = safeExternalUrl(site.herbaura?.externalUrl)
  // Destination is configurable (NAV-07 / OD-06): landing page here, or the separate Herbaura site.
  if (site.herbaura?.mode === 'external' && external) redirect(external)
  const t = getDictionary(locale)
  const page = await getGlobal('herbaura-page', locale)
  const accent = page.accent || '#4F6B3A'
  return (
    <>
      <section className="detail-hero" style={{ background: `color-mix(in srgb, ${accent} 12%, var(--ivory))` }}>
        <AuraStatic className="detail-aura" rings={6} strokeOpacity={0.4} />
        <div className="container split">
          <div>
            <Breadcrumbs base={siteUrl()} label={t.common.breadcrumb} items={[{ name: t.nav.home, href: `/${locale}` }, { name: 'Herbaura' }]} />
            <p className="proc-cat">{t.herbaura.from}</p>
            {/* Name is fixed by the brief: one word, "Herbaura" */}
            <h1 style={{ color: accent }}>{page.heading || 'Herbaura'}</h1>
            {page.intro ? (
              <p className="lede" style={{ marginTop: 'var(--s-5)' }}>
                {page.intro}
              </p>
            ) : null}
            <p style={{ marginTop: 'var(--s-5)' }}>
              <span className="badge-soon">{page.launchNote || t.herbaura.soon}</span>
            </p>
          </div>
          <div className="media-arch">
            <Media media={page.image as MediaDoc} sizes="(min-width: 900px) 45vw, 100vw" fallback="linen" />
          </div>
        </div>
      </section>
      {page.body ? (
        <section className="section-tight">
          <div className="container-narrow">
            <RichText data={page.body} />
          </div>
        </section>
      ) : null}
    </>
  )
}
