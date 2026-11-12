import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Breadcrumbs, JsonLd, RichText } from '@/components/blocks'
import { Media } from '@/components/Media'
import { SignatureMark, TreatmentIcons, initialsOf, treatmentsOf } from '@/components/SpecialistCard'
import { getDictionary, tpl } from '@/i18n/dictionaries'
import { alternateSlugs, findBySlug, previewMode } from '@/lib/data'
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
  const treatments = treatmentsOf(s)
  const consultationId = s.offersConsultation ? (typeof s.consultation === 'object' && s.consultation ? s.consultation.id : s.consultation) : null
  const lines = (s.cardLines ?? []).map((l) => l.text)
  const showCredentials = s.credentialsApproved && (s.credentials?.length ?? 0) > 0

  return (
    <>
      <section className="detail-hero spec-hero">
        <div className="container">
          <Breadcrumbs base={base} label={t.common.breadcrumb} items={[{ name: t.nav.home, href: `/${locale}` }, { name: t.specialists.title2, href: `/${locale}/specialists` }, { name: s.name }]} />
          <div className="spec-profile">
            <div className="spec-profile-photo">
              {s.photo ? <Media media={s.photo as MediaDoc} priority sizes="(min-width: 900px) 420px, 100vw" /> : <span className="spec-initials">{initialsOf(s.name)}</span>}
            </div>
            <div className="spec-profile-body">
              {s.isFounder ? <p className="spec-kicker">{t.specialists.founder}</p> : null}
              <h1 className="spec-name">{s.name}</h1>
              <p className="spec-role">{s.role}</p>
              <p className="spec-years">
                {[s.yearsAtAura ? tpl(t.specialists.yearsAt, { n: s.yearsAtAura }) : null, s.experienceYears ? tpl(t.specialists.yearsPro, { n: s.experienceYears }) : null].filter(Boolean).join(' • ')}
              </p>
              {lines.length ? (
                <ul className="spec-facts">
                  {lines.map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                </ul>
              ) : s.highlights ? (
                <p className="spec-highlights">{s.highlights}</p>
              ) : null}
              {treatments.length ? (
                <div className="spec-treat">
                  <p className="spec-label">{t.specialists.treatments}</p>
                  <TreatmentIcons items={treatments} locale={locale} size={56} />
                </div>
              ) : null}
              <div className="spec-foot">
                <SignatureMark s={s} />
                <div className="spec-book">
                  {consultationId ? (
                    <Link className="btn btn-ghost btn-sm" href={`/${locale}/booking?s=${s.id}&p=${consultationId}&step=date`}>
                      {t.specialists.bookConsultation}
                    </Link>
                  ) : null}
                  {treatments.length ? (
                    <Link className="btn btn-sm" href={`/${locale}/booking?s=${s.id}&step=service`}>
                      {t.specialists.bookTreatment}
                    </Link>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="section-tight">
        <div className="container-narrow spec-bio">
          <h2>{t.specialists.biography}</h2>
          {s.shortBio ? <p className="lede">{s.shortBio}</p> : null}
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
          <p style={{ marginTop: 'var(--s-6)' }}>
            <Link className="spec-more" href={`/${locale}/specialists`}>
              ← {t.specialists.allSpecialists}
            </Link>
          </p>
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
