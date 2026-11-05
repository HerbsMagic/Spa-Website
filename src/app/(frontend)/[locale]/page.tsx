import Link from 'next/link'
import type { Metadata } from 'next'
import { Aura } from '@/components/Aura'
import { ArticleCard, FaqList, JsonLd, PersonCard, ProgramCard, QuoteList, SectionLink } from '@/components/blocks'
import { HeroVideo } from '@/components/client-bits'
import { IconArrow } from '@/components/icons'
import { Media } from '@/components/Media'
import { getDictionary } from '@/i18n/dictionaries'
import { getActiveLocales, getGlobal, getSiteSettings, getTestimonials, listPublic } from '@/lib/data'
import { formatMoney } from '@/lib/money'
import { buildMetadata, samePath } from '@/lib/seo'
import { localBusinessSchema } from '@/lib/schema'
import { formatHoursShort } from '@/lib/hours'
import type { Locale } from '@/lib/locales'
import type { Media as MediaDoc } from '@/payload-types'

export const revalidate = 600

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params
  const home = await getGlobal('home-page', locale)
  const site = await getSiteSettings(locale)
  const meta = (home as { meta?: { title?: string; description?: string; image?: MediaDoc } }).meta
  return buildMetadata({
    locale,
    paths: samePath('', await getActiveLocales()),
    title: meta?.title || `${site.businessName || 'Aura Plus'} — ${site.tagline || 'Health & Wellness Centre'}`,
    description: meta?.description || home.heroText,
    image: meta?.image ?? (home.heroPoster as MediaDoc),
  })
}

export default async function Home({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  const t = getDictionary(locale)
  const L = (p: string) => `/${locale}${p}`
  const [home, site, procedures, programs, specialists, testimonials, articles, faqs] = await Promise.all([
    getGlobal('home-page', locale),
    getSiteSettings(locale),
    listPublic('procedures', { locale, limit: 6, where: { featured: { equals: true } } }),
    listPublic('programs', { locale, limit: 2 }),
    listPublic('specialists', { locale, limit: 4 }),
    getTestimonials(locale, 3),
    listPublic('articles', { locale, limit: 3, sort: '-publishedAt' }),
    listPublic('faqs', { locale, limit: 5, where: { topic: { in: ['visit', 'general'] } } }),
  ])
  const poster = home.heroPoster as MediaDoc | null
  const video = home.heroVideo as MediaDoc | null
  const routes = [
    { href: L('/procedures'), title: t.nav.procedures, meta: t.home.routes.procedures },
    { href: L('/programs'), title: t.nav.programs, meta: t.home.routes.programs },
    { href: L('/gift-cards'), title: t.nav.giftCards, meta: t.home.routes.gifts },
    { href: L('/herbaura'), title: t.nav.herbaura, meta: t.home.routes.herbaura },
    { href: L('/business'), title: t.nav.business, meta: t.home.routes.business },
  ]
  const campaignActive = home.campaign?.active && home.campaign.text && (!home.campaign.endsAt || new Date(home.campaign.endsAt) > new Date())

  return (
    <>
      <JsonLd data={localBusinessSchema(site, locale)} />
      {campaignActive ? (
        <div className="preview-banner" style={{ background: 'var(--gold-soft)' }}>
          {home.campaign!.href ? <Link href={home.campaign!.href}>{home.campaign!.text}</Link> : home.campaign!.text}
        </div>
      ) : null}

      {/* Hero */}
      <section className="hero" aria-labelledby="hero-title">
        <div className="aura-glow" />
        <Aura className="hero-aura" rings={8} />
        <div className="container hero-grid">
          <div>
            <h1 id="hero-title">{home.heroHeading}</h1>
            {home.heroText ? <p className="lede">{home.heroText}</p> : null}
            <div className="hero-ctas">
              <Link className="btn" href={home.primaryCta?.href || L('/contact#enquiry')}>
                {home.primaryCta?.label || t.common.enquire}
                <IconArrow />
              </Link>
              <Link className="btn btn-ghost" href={home.secondaryCta?.href || L('/procedures')}>
                {home.secondaryCta?.label || t.nav.procedures}
              </Link>
            </div>
            {home.principles?.length ? (
              <ul className="hero-principles">
                {home.principles.map((p) => (
                  <li key={p.id}>
                    <strong>{p.title}</strong>
                    {p.text}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          <div className="hero-visual">
            <div className="arch">
              <Media media={poster} priority sizes="(min-width: 960px) 45vw, 100vw" fallback="green" />
              {video?.url ? <HeroVideo src={video.url} poster={poster?.url} pauseLabel={t.common.pause} playLabel={t.common.play} /> : null}
            </div>
          </div>
        </div>
      </section>

      {/* Discovery routes */}
      <section className="section-tight" aria-labelledby="routes-title">
        <div className="container">
          <h2 id="routes-title" className="visually-hidden">
            {t.home.discover}
          </h2>
          <ul className="routes">
            {routes.map((r) => (
              <li className="route" key={r.href}>
                <Link href={r.href}>
                  <span className="route-title">{r.title}</span>
                  <span className="route-meta">{r.meta}</span>
                  <span className="route-arrow" aria-hidden="true">
                    <IconArrow />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Procedures */}
      {procedures.length ? (
        <section className="section" aria-labelledby="proc-title">
          <div className="container">
            <div className="section-head">
              <h2 id="proc-title">{t.home.proceduresTitle}</h2>
              <SectionLink href={L('/procedures')} label={t.procedures.priceList} />
            </div>
            <ul className="proc-list">
              {procedures.map((p) => {
                const first = p.options?.[0]
                return (
                  <li key={p.id} className="proc-row">
                    <div>
                      {typeof p.category === 'object' && p.category ? <div className="proc-cat">{p.category.title}</div> : null}
                      <h3>
                        <Link href={L(`/procedures/${p.slug}`)}>{p.title}</Link>
                      </h3>
                      <p className="proc-summary">{p.summary}</p>
                    </div>
                    <dl className="price-table tabular">
                      {first ? (
                        <div>
                          <dt>{p.options!.map((o) => `${o.minutes} ${t.common.min}`).join(' / ')}</dt>
                          <dd>{p.priceOnRequest ? t.common.priceOnRequest : `${t.common.from} ${formatMoney(Math.min(...p.options!.map((o) => o.priceMinor)), 'GEL', locale)}`}</dd>
                        </div>
                      ) : null}
                    </dl>
                    <Link className="route-arrow" href={L(`/procedures/${p.slug}`)} aria-label={`${t.common.readMore}: ${p.title}`}>
                      <IconArrow />
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        </section>
      ) : null}

      {/* About / founder */}
      {home.aboutHeading ? (
        <section className="section surface-linen" aria-labelledby="about-title">
          <div className="container split">
            <div className="media-arch">
              <Media media={home.aboutImage as MediaDoc} sizes="(min-width: 900px) 45vw, 100vw" fallback="linen" />
            </div>
            <div>
              <h2 id="about-title">{home.aboutHeading}</h2>
              {home.aboutText ? <p className="lede" style={{ marginTop: 'var(--s-5)' }}>{home.aboutText}</p> : null}
              <SectionLink href={L('/about')} label={t.nav.aboutUs} />
            </div>
          </div>
        </section>
      ) : null}

      {/* Programs */}
      <section className="section" aria-labelledby="prog-title">
        <div className="container">
          <div className="section-head">
            <h2 id="prog-title">{t.home.programsTitle}</h2>
            <SectionLink href={L('/programs')} label={t.common.viewAll} />
          </div>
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

      {/* Corporate band */}
      <section className="section-tight on-dark corporate-band" aria-labelledby="corp-title">
        <Aura className="band-aura" rings={6} animate={false} strokeOpacity={0.35} />
        <div className="container">
          <h2 id="corp-title" style={{ fontSize: 'var(--step-3)' }}>
            {t.nav.business}
          </h2>
          <p style={{ margin: 0, color: 'var(--text-2)' }}>{t.corporate.defaultOffers['employee-wellness']}, {t.corporate.defaultOffers['corporate-gifts'].toLowerCase()}, {t.corporate.defaultOffers.executive.toLowerCase()}.</p>
          <Link className="btn btn-gold" href={L('/business#proposal')}>
            {t.corporate.cta}
          </Link>
        </div>
      </section>

      {/* Specialists */}
      {specialists.length ? (
        <section className="section" aria-labelledby="team-title">
          <div className="container">
            <div className="section-head">
              <h2 id="team-title">{t.home.specialistsTitle}</h2>
              <SectionLink href={L('/specialists')} label={t.common.viewAll} />
            </div>
            <div className="people">
              {specialists.map((s) => (
                <PersonCard key={s.id} p={s} locale={locale} t={t.specialists} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Testimonials */}
      {testimonials.length ? (
        <section className="section surface-linen" aria-labelledby="quotes-title">
          <div className="container">
            <div className="section-head">
              <h2 id="quotes-title">{t.home.testimonialsTitle}</h2>
              {site.googleBusinessUrl ? <SectionLink href={site.googleBusinessUrl} label={t.testimonials.google} /> : <SectionLink href={L('/testimonials')} label={t.common.viewAll} />}
            </div>
            <QuoteList items={testimonials} />
          </div>
        </section>
      ) : null}

      {/* Journal */}
      {articles.length ? (
        <section className="section" aria-labelledby="journal-title">
          <div className="container">
            <div className="section-head">
              <h2 id="journal-title">{t.home.journalTitle}</h2>
              <SectionLink href={L('/journal')} label={t.common.viewAll} />
            </div>
            <div className="journal-grid">
              {articles.map((a, i) => (
                <ArticleCard key={a.id} a={a} locale={locale} lead={i === 0} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Visit + FAQ */}
      <section className="section surface-linen" aria-labelledby="visit-title">
        <div className="container split" style={{ alignItems: 'start' }}>
          <div>
            <h2 id="visit-title">{t.home.visitTitle}</h2>
            <dl className="dl-list" style={{ marginTop: 'var(--s-6)' }}>
              {site.streetAddress ? (
                <div>
                  <dt>{t.contact.address}</dt>
                  <dd>
                    {site.streetAddress}
                    {site.city ? `, ${site.city}` : ''}
                  </dd>
                </div>
              ) : null}
              {site.openingHours?.length ? (
                <div>
                  <dt>{t.contact.hours}</dt>
                  <dd className="tabular">{formatHoursShort(site.openingHours, locale)}</dd>
                </div>
              ) : null}
            </dl>
            {!site.streetAddress && !site.openingHours?.length ? <p>{t.contact.tbc}</p> : null}
            <p style={{ marginTop: 'var(--s-6)' }}>{t.home.bookingNote}</p>
            <SectionLink href={L('/contact')} label={t.nav.contact} />
          </div>
          {faqs.length ? (
            <div>
              <h3 style={{ marginBottom: 'var(--s-4)' }}>{t.home.faqTitle}</h3>
              <FaqList faqs={faqs} />
              <p style={{ marginTop: 'var(--s-5)' }}>
                <SectionLink href={L('/faq')} label={t.nav.faq} />
              </p>
            </div>
          ) : null}
        </div>
      </section>

      {/* Closing CTA */}
      <section className="section" aria-labelledby="closing-title" style={{ position: 'relative', overflow: 'hidden', textAlign: 'center' }}>
        <Aura className="closing-aura" rings={7} animate={false} strokeOpacity={0.45} />
        <div className="container-narrow" style={{ position: 'relative' }}>
          <h2 id="closing-title">{t.home.closingTitle}</h2>
          <p className="lede" style={{ margin: 'var(--s-5) auto 0' }}>
            {t.home.closingText}
          </p>
          <div className="hero-ctas" style={{ justifyContent: 'center' }}>
            <Link className="btn" href={L('/contact#enquiry')}>
              {t.common.enquire}
            </Link>
            <Link className="btn btn-ghost" href={L('/find-your-aura')}>
              {t.nav.finder}
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
