import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Breadcrumbs, JsonLd, RichText } from '@/components/blocks'
import { Media } from '@/components/Media'
import { getDictionary, tpl } from '@/i18n/dictionaries'
import { alternateSlugs, findBySlug, listPublic, previewMode } from '@/lib/data'
import { siteUrl } from '@/lib/env'
import { buildMetadata } from '@/lib/seo'
import { redirectToLocalizedSlug } from '@/lib/localized-redirect'
import type { Locale } from '@/lib/locales'
import type { Media as MediaDoc, Specialist } from '@/payload-types'

export const revalidate = 600
type P = { params: Promise<{ locale: Locale; slug: string }>; searchParams: Promise<Record<string, string>> }

export async function generateMetadata({ params, searchParams }: P): Promise<Metadata> {
  const { locale, slug } = await params
  const draft = await previewMode(await searchParams)
  const doc = await findBySlug('specialists', decodeURIComponent(slug), locale, draft)
  if (!doc) return {}
  const alts = await alternateSlugs('specialists', doc.id)
  return buildMetadata({
    locale,
    paths: Object.fromEntries(Object.entries(alts).map(([l, s]) => [l, `/specialists/${s}`])),
    title: `${doc.name} — ${doc.role}`,
    description: doc.shortBio,
    image: doc.photo as MediaDoc,
    noindex: draft,
  })
}

export default async function SpecialistPage({ params, searchParams }: P) {
  const { locale, slug: raw } = await params
  const slug = decodeURIComponent(raw)
  const draft = await previewMode(await searchParams)
  const t = getDictionary(locale)
  const s = (await findBySlug('specialists', slug, locale, draft)) as Specialist | null
  if (!s) {
    await redirectToLocalizedSlug('specialists', slug, locale, '/specialists')
    notFound()
  }
  const base = siteUrl()
  const services = await listPublic('procedures', { locale, where: { specialists: { contains: s.id } }, limit: 20, depth: 0 })
  const showCredentials = s.credentialsApproved && (s.credentials?.length ?? 0) > 0

  return (
    <>
      <section className="detail-hero">
        <div className="container">
          <Breadcrumbs base={base} label={t.common.breadcrumb} items={[{ name: t.nav.home, href: `/${locale}` }, { name: t.specialists.title, href: `/${locale}/specialists` }, { name: s.name }]} />
          <div className="split" style={{ alignItems: 'start' }}>
            <div className="media-arch" style={{ maxWidth: 440 }}>
              <Media media={s.photo as MediaDoc} priority sizes="(min-width: 900px) 440px, 100vw" fallback="navy" />
            </div>
            <div>
              <p className="proc-cat">{s.isFounder ? `${t.specialists.founder}, ${s.role}` : s.role}</p>
              <h1 style={{ fontSize: 'var(--step-4)' }}>{s.name}</h1>
              {s.experienceYears ? <p style={{ color: 'var(--text-2)', marginTop: 'var(--s-3)' }}>{tpl(t.specialists.experience, { n: s.experienceYears })}</p> : null}
              {s.shortBio ? (
                <p className="lede" style={{ marginTop: 'var(--s-5)' }}>
                  {s.shortBio}
                </p>
              ) : null}
              <RichText data={s.bio} />
              {showCredentials ? (
                <div className="detail-section">
                  <h2 style={{ fontSize: 'var(--step-2)' }}>{t.specialists.credentials}</h2>
                  <ul className="standards">
                    {s.credentials!.map((c) => (
                      <li key={c.id}>
                        <strong>{c.title}</strong>
                        <span>{[c.issuer, c.year].filter(Boolean).join(', ')}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {services.length ? (
                <div className="detail-section">
                  <h2 style={{ fontSize: 'var(--step-2)' }}>{t.specialists.services}</h2>
                  <ul className="tag-list">
                    {services.map((p) => (
                      <li key={p.id}>
                        <Link className="chip" href={`/${locale}/procedures/${p.slug}`}>
                          {p.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              <p style={{ marginTop: 'var(--s-6)' }}>
                <Link className="btn" href={`/${locale}/contact?specialist=${encodeURIComponent(s.name)}#enquiry`}>
                  {t.specialists.enquire}
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Person',
          name: s.name,
          jobTitle: s.role,
          url: `${base}/${locale}/specialists/${s.slug}`,
          worksFor: { '@id': `${base}/#business` },
          ...(showCredentials ? { hasCredential: s.credentials!.map((c) => ({ '@type': 'EducationalOccupationalCredential', name: c.title })) } : {}),
        }}
      />
    </>
  )
}
