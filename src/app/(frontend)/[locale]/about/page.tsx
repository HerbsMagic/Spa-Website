import type { Metadata } from 'next'
import Link from 'next/link'
import { AuraStatic } from '@/components/Aura'
import { Breadcrumbs, RichText } from '@/components/blocks'
import { Media } from '@/components/Media'
import { getDictionary } from '@/i18n/dictionaries'
import { getActiveLocales, getGlobal } from '@/lib/data'
import { siteUrl } from '@/lib/env'
import { buildMetadata, samePath } from '@/lib/seo'
import type { Locale } from '@/lib/locales'
import type { Media as MediaDoc, Specialist } from '@/payload-types'

export const revalidate = 600

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params
  const page = await getGlobal('about-page', locale)
  const meta = (page as { meta?: { title?: string; description?: string } }).meta
  return buildMetadata({ locale, paths: samePath('/about', await getActiveLocales()), title: meta?.title || page.heading, description: meta?.description || page.intro })
}

export default async function AboutPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  const t = getDictionary(locale)
  const page = await getGlobal('about-page', locale)
  const founder = page.founder && typeof page.founder === 'object' ? (page.founder as Specialist) : null
  return (
    <>
      <section className="detail-hero">
        <AuraStatic className="detail-aura" rings={7} strokeOpacity={0.45} />
        <div className="container">
          <Breadcrumbs base={siteUrl()} label={t.common.breadcrumb} items={[{ name: t.nav.home, href: `/${locale}` }, { name: t.nav.aboutUs }]} />
          <h1 style={{ maxWidth: '16ch' }}>{page.heading}</h1>
          {page.intro ? (
            <p className="lede" style={{ marginTop: 'var(--s-5)' }}>
              {page.intro}
            </p>
          ) : null}
        </div>
      </section>
      <section className="section-tight" style={{ paddingTop: 0 }}>
        <div className="container split" style={{ alignItems: 'start' }}>
          <div>
            <RichText data={page.history} />
            <RichText data={page.approach} />
          </div>
          <div className="media-arch">
            <Media media={page.image as MediaDoc} sizes="(min-width: 900px) 45vw, 100vw" fallbackSrc="/images/about-studio.webp" />
          </div>
        </div>
      </section>
      {page.standards?.length ? (
        <section className="section-tight surface-linen">
          <div className="container">
            <ul className="standards" style={{ maxWidth: 900 }}>
              {page.standards.map((s) => (
                <li key={s.id}>
                  <strong>{s.title}</strong>
                  <span>{s.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
      {founder ? (
        <section className="section">
          <div className="container split">
            <div className="media-arch" style={{ maxWidth: 420 }}>
              <Media media={founder.photo as MediaDoc} sizes="420px" fallback="navy" />
            </div>
            <div>
              <p className="proc-cat">{t.specialists.founder}</p>
              <h2>{founder.name}</h2>
              {founder.shortBio ? <p className="lede" style={{ marginTop: 'var(--s-4)' }}>{founder.shortBio}</p> : null}
              {page.associationApproved && page.associationStatement ? <p style={{ marginTop: 'var(--s-4)' }}>{page.associationStatement}</p> : null}
              <Link className="link-arrow" href={`/${locale}/specialists/${founder.slug}`}>
                {founder.name}
              </Link>
            </div>
          </div>
        </section>
      ) : null}
    </>
  )
}
