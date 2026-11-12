import Link from 'next/link'
import { localMediaUrl } from '@/lib/media-url'
import type { Metadata } from 'next'
import { Aura } from '@/components/Aura'
import { ArticleCard, FaqList, JsonLd, PersonCard, ProgramCard, QuoteList, SectionLink } from '@/components/blocks'
import { AuraQuiz } from '@/components/home/AuraQuiz'
import { HeroLoom, type Intention } from '@/components/home/HeroLoom'
import { RitualShowcase } from '@/components/home/RitualShowcase'
import { RitualJourney, type JourneyCopy } from '@/components/home/RitualJourney'
import { Rail, Spotlight, TiltGiftCard } from '@/components/home/Playful'
import { IconArrow } from '@/components/icons'
import { Media } from '@/components/Media'
import { procedureArtwork } from '@/lib/artwork'
import { getDictionary } from '@/i18n/dictionaries'
import { getActiveLocales, getGiftCardPublic, getGlobal, getSiteSettings, getTestimonials, listPublic } from '@/lib/data'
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
  const h = t.home
  const L = (p: string) => `/${locale}${p}`
  const [home, site, featured, allProcs, programs, specialists, testimonials, articles, faqs, gift] = await Promise.all([
    getGlobal('home-page', locale),
    getSiteSettings(locale),
    listPublic('procedures', { locale, limit: 6, where: { featured: { equals: true } } }),
    listPublic('procedures', { locale, limit: 200, depth: 1 }),
    listPublic('programs', { locale, limit: 8 }),
    listPublic('specialists', { locale, limit: 4 }),
    getTestimonials(locale, 3),
    listPublic('articles', { locale, limit: 3, sort: '-publishedAt' }),
    listPublic('faqs', { locale, limit: 5, where: { topic: { in: ['visit', 'general'] } } }),
    getGiftCardPublic(locale),
  ])
  const video = home.heroVideo as MediaDoc | null
  const poster = home.heroPoster as MediaDoc | null
  const minPrice = (p: { options?: { priceMinor: number }[] | null; priceOnRequest?: boolean | null }) =>
    p.priceOnRequest || !p.options?.length ? null : `${t.common.from} ${formatMoney(Math.min(...p.options.map((o) => o.priceMinor)), 'GEL', locale)}`

  const routes = [
    { href: L('/procedures'), title: t.nav.procedures, meta: h.routes.procedures },
    { href: L('/programs'), title: t.nav.programs, meta: h.routes.programs },
    { href: L('/gift-cards'), title: t.nav.giftCards, meta: h.routes.gifts },
    { href: L('/herbaura'), title: t.nav.herbaura, meta: h.routes.herbaura },
    { href: L('/business'), title: t.nav.business, meta: h.routes.business },
  ]
  const quizItems = allProcs.map((p) => ({
    id: p.id,
    title: p.title,
    summary: p.summary,
    href: L(`/procedures/${p.slug}`),
    minutes: (p.options ?? []).map((o) => o.minutes),
    experience: (p.experience ?? []) as string[],
    featured: Boolean(p.featured),
    sortOrder: p.sortOrder ?? 100,
    priceLabel: minPrice(p),
  }))
  // Featured procedures first, then the rest of the menu, up to six rituals.
  const featuredIds = new Set(featured.map((p) => p.id))
  const ritualSource = [...featured, ...[...allProcs].filter((p) => !featuredIds.has(p.id)).sort((a, b) => (a.sortOrder ?? 100) - (b.sortOrder ?? 100))].slice(0, 6)
  const rituals = ritualSource.map((p) => {
    const cat = typeof p.category === 'object' && p.category ? p.category : null
    const img = typeof p.heroImage === 'object' && p.heroImage ? localMediaUrl((p.heroImage as MediaDoc).url) : null
    return {
      id: p.id,
      title: p.title,
      summary: p.summary,
      category: cat?.title ?? null,
      href: L(`/procedures/${p.slug}`),
      image: img || procedureArtwork(cat?.slug, p.slug),
      minutes: (p.options ?? []).map((o) => o.minutes),
      priceLabel: minPrice(p),
      experience: (p.experience ?? []) as string[],
    }
  })
  // One matching ritual per hero intention: featured first, then menu order.
  const heroRituals: Partial<Record<Intention, { title: string; href: string; minutes: number[]; priceLabel: string | null }>> = {}
  for (const k of ['deep', 'gentle', 'restore', 'face'] as Intention[]) {
    const m = quizItems.filter((q) => q.experience.includes(k)).sort((a, b) => Number(b.featured) - Number(a.featured) || a.sortOrder - b.sortOrder)[0]
    if (m) heroRituals[k] = { title: m.title, href: m.href, minutes: m.minutes, priceLabel: m.priceLabel }
  }
  const aroma = allProcs.find((p) => p.slug === 'sultan-four-hands-massage') ?? allProcs.find((p) => (p.experience ?? []).includes('gentle'))
  const aromaHref = aroma ? L(`/procedures/${aroma.slug}`) : L('/procedures')
  const campaignActive = home.campaign?.active && home.campaign.text && (!home.campaign.endsAt || new Date(home.campaign.endsAt) > new Date())

  return (
    <>
      <JsonLd data={localBusinessSchema(site, locale)} />
      {campaignActive ? (
        <div className="preview-banner" style={{ background: 'var(--gold-soft)' }}>
          {home.campaign!.href ? <Link href={home.campaign!.href}>{home.campaign!.text}</Link> : home.campaign!.text}
        </div>
      ) : null}

      <HeroLoom
        heading={home.heroHeading}
        text={home.heroText}
        primary={{ label: home.primaryCta?.label || t.common.enquire, href: home.primaryCta?.href || L('/contact#enquiry') }}
        secondary={{ label: home.secondaryCta?.label || t.nav.procedures, href: home.secondaryCta?.href || L('/procedures') }}
        video={video?.url ? { src: video.url, poster: poster?.url } : null}
        principles={(home.principles ?? []).map((p) => ({ title: p.title, text: p.text }))}
        rituals={heroRituals}
        browseHref={L('/procedures')}
        enquireHref={L('/contact#enquiry')}
        t={{
          ...h.tension,
          steps: h.tension.steps as [string, string, string, string],
          pause: t.common.pause,
          play: t.common.play,
        }}
      />

      {/* Discovery routes */}
      <section className="section-tight" aria-labelledby="routes-title">
        <div className="container">
          <h2 id="routes-title" className="reveal-heading" style={{ fontSize: 'var(--step-3)', marginBottom: 'var(--s-5)' }}>
            {h.discover}
          </h2>
          <Spotlight>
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
          </Spotlight>
        </div>
      </section>

      {/* Aura game */}
      {quizItems.length ? (
        <section className="section quiz-section" id="discover" aria-label={h.quiz.title}>
          <div className="container">
            <AuraQuiz
              items={quizItems}
              copy={{
                ...h.quiz,
                gift: h.quiz.gift,
                giftHref: L('/gift-cards'),
                browseHref: L('/procedures'),
                steps: [
                  { key: 'time', q: t.finder.q.time.q, a: t.finder.q.time.a },
                  { key: 'feel', q: t.finder.q.feel.q, a: t.finder.q.feel.a },
                  { key: 'setting', q: t.finder.q.setting.q, a: t.finder.q.setting.a },
                ],
              }}
            />
          </div>
        </section>
      ) : null}

      {/* A visit, in four movements: pinned scroll story + blend game */}
      <RitualJourney copy={h.journey as JourneyCopy} aromaHref={aromaHref} />

      {/* Signature rituals: product-showcase carousel */}
      {rituals.length >= 3 ? (
        <RitualShowcase
          items={rituals}
          copy={{
            ...h.rituals,
            enquire: t.common.enquire,
            enquireHref: L('/contact#enquiry'),
            onRequest: t.common.priceOnRequest,
            priceList: t.procedures.priceList,
            min: t.common.min,
            priceListHref: L('/procedures'),
            words: h.quiz.names.feel,
            feelLabels: { ...t.finder.q.feel.a, none: h.rituals.feelNone },
          }}
        />
      ) : null}

      {/* Programs rail */}
      <section className="section surface-linen" aria-labelledby="prog-title">
        <div className="container">
          <div className="section-head">
            <h2 id="prog-title" className="reveal-heading">
              {h.programsTitle}
            </h2>
            <SectionLink href={L('/programs')} label={t.common.viewAll} />
          </div>
          {programs.length ? (
            <Rail label={h.rail}>
              {programs.map((p) => (
                <div className="rail-item" key={p.id}>
                  <ProgramCard p={p} locale={locale} common={t.common} priceFromLabel={t.programs.priceFrom} />
                </div>
              ))}
            </Rail>
          ) : (
            <p className="empty">{t.programs.none}</p>
          )}
        </div>
      </section>

      {/* Gift card */}
      {gift.denominations.length ? (
        <section className="section gift-home" aria-labelledby="gift-title">
          <div className="container split">
            <div>
              <h2 id="gift-title" className="reveal-heading">
                {h.giftTitle}
              </h2>
              <p className="lede" style={{ marginTop: 'var(--s-5)' }}>
                {h.giftText}
              </p>
            </div>
            <TiltGiftCard
              values={gift.denominations.slice(0, 5).map((d) => formatMoney(d.amountMinor, 'GEL', locale))}
              label={t.gift.preview}
              previewNote={t.gift.previewNote}
              cta={t.nav.giftCards}
              href={L('/gift-cards')}
            />
          </div>
        </section>
      ) : null}

      {/* About */}
      {home.aboutHeading ? (
        <section className="section surface-linen" aria-labelledby="about-title">
          <div className="container split">
            <div className="media-arch">
              <Media media={home.aboutImage as MediaDoc} sizes="(min-width: 900px) 45vw, 100vw" fallbackSrc="/images/home-about.webp" />
            </div>
            <div>
              <h2 id="about-title" className="reveal-heading">
                {home.aboutHeading}
              </h2>
              {home.aboutText ? <p className="lede" style={{ marginTop: 'var(--s-5)' }}>{home.aboutText}</p> : null}
              <SectionLink href={L('/about')} label={t.nav.aboutUs} />
            </div>
          </div>
        </section>
      ) : null}

      {/* Corporate band */}
      <section className="section-tight on-dark corporate-band" aria-labelledby="corp-title">
        <Aura className="band-aura" rings={6} animate={false} strokeOpacity={0.35} />
        <div className="container">
          <h2 id="corp-title" style={{ fontSize: 'var(--step-3)' }}>
            {t.nav.business}
          </h2>
          <p style={{ margin: 0, color: 'var(--text-2)' }}>
            {t.corporate.defaultOffers['employee-wellness']}, {t.corporate.defaultOffers['corporate-gifts'].toLowerCase()}, {t.corporate.defaultOffers.executive.toLowerCase()}.
          </p>
          <Link className="btn btn-gold" href={L('/business#proposal-form')}>
            {t.corporate.cta}
          </Link>
        </div>
      </section>

      {specialists.length ? (
        <section className="section" aria-labelledby="team-title">
          <div className="container">
            <div className="section-head">
              <h2 id="team-title" className="reveal-heading">
                {h.specialistsTitle}
              </h2>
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

      {testimonials.length ? (
        <section className="section surface-linen" aria-labelledby="quotes-title">
          <div className="container">
            <div className="section-head">
              <h2 id="quotes-title" className="reveal-heading">
                {h.testimonialsTitle}
              </h2>
              {site.googleBusinessUrl ? <SectionLink href={site.googleBusinessUrl} label={t.testimonials.google} /> : <SectionLink href={L('/testimonials')} label={t.common.viewAll} />}
            </div>
            <QuoteList items={testimonials} />
          </div>
        </section>
      ) : null}

      {articles.length ? (
        <section className="section" aria-labelledby="journal-title">
          <div className="container">
            <div className="section-head">
              <h2 id="journal-title" className="reveal-heading">
                {h.journalTitle}
              </h2>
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

      <section className="section surface-linen" aria-labelledby="visit-title">
        <div className="container split" style={{ alignItems: 'start' }}>
          <div>
            <h2 id="visit-title" className="reveal-heading">
              {h.visitTitle}
            </h2>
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
            <p style={{ marginTop: 'var(--s-6)' }}>{h.bookingNote}</p>
            <SectionLink href={L('/contact')} label={t.nav.contact} />
          </div>
          {faqs.length ? (
            <div>
              <h3 style={{ marginBottom: 'var(--s-4)' }}>{h.faqTitle}</h3>
              <FaqList faqs={faqs} />
              <p style={{ marginTop: 'var(--s-5)' }}>
                <SectionLink href={L('/faq')} label={t.nav.faq} />
              </p>
            </div>
          ) : null}
        </div>
      </section>

      <section className="section closing" aria-labelledby="closing-title">
        <Aura className="closing-aura" rings={7} animate={false} strokeOpacity={0.45} />
        <div className="container-narrow" style={{ position: 'relative' }}>
          <h2 id="closing-title" className="reveal-heading">
            {h.closingTitle}
          </h2>
          <p className="lede" style={{ margin: 'var(--s-5) auto 0' }}>
            {h.closingText}
          </p>
          <div className="hero-ctas" style={{ justifyContent: 'center' }}>
            <Link className="btn" href={L('/contact#enquiry')}>
              {t.common.enquire}
            </Link>
            <a className="btn btn-ghost" href="#discover">
              {h.quiz.title}
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
