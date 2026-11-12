import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { Breadcrumbs } from '@/components/blocks'
import { CentreFilms, CentreGallery } from '@/components/CentreMedia'
import { getDictionary } from '@/i18n/dictionaries'
import { getActiveLocales, payloadClient } from '@/lib/data'
import { siteUrl } from '@/lib/env'
import { hoursByDay } from '@/lib/hours'
import { buildMetadata, samePath } from '@/lib/seo'
import type { Locale } from '@/lib/locales'

export const revalidate = 600

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params
  const t = getDictionary(locale)
  return buildMetadata({ locale, paths: samePath('/the-centre', await getActiveLocales()), title: t.centre.title, description: t.centre.intro })
}

const PHOTOS = [
  { src: '/centre/centre-1.jpg', w: 1092, h: 1440 },
  { src: '/centre/treatment-room.jpg', w: 1280, h: 960 },
  { src: '/centre/interior-1.jpg', w: 960, h: 1280 },
  { src: '/centre/centre-2.jpg', w: 1448, h: 921 },
  { src: '/centre/interior-2.jpg', w: 1280, h: 960 },
  { src: '/centre/centre-3.jpg', w: 1086, h: 1448 },
]
const FILMS = [1, 2, 3].map((n) => ({ src: `/centre/video-${n}.mp4`, poster: `/centre/video-${n}-poster.jpg` }))
const DAY_KEYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'] as const

export default async function CentrePage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  const t = getDictionary(locale)
  const payload = await payloadClient()
  const site = await payload.findGlobal({ slug: 'site-settings', locale })
  const hours = hoursByDay(site.openingHours)
  const dayName = (i: number) => new Intl.DateTimeFormat(locale === 'ka' ? 'ka-GE' : 'en-GB', { weekday: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2026, 10, 2 + i)))
  const address = [site.streetAddress, site.city].filter(Boolean).join(', ')
  const wa = site.whatsappNumber ? `https://wa.me/${site.whatsappNumber.replace(/\D/g, '')}` : null

  return (
    <>
      <section className="centre-hero on-dark">
        <video className="centre-hero-video" src="/centre/video-1.mp4" poster="/centre/video-1-poster.jpg" muted loop playsInline autoPlay preload="metadata" aria-hidden="true" />
        <Image className="centre-hero-still" src="/centre/centre-2.jpg" alt="" fill priority sizes="100vw" />
        <div className="centre-hero-shade" aria-hidden="true" />
        <div className="container">
          <Breadcrumbs base={siteUrl()} label={t.common.breadcrumb} items={[{ name: t.nav.home, href: `/${locale}` }, { name: t.centre.title }]} />
          <p className="centre-kicker">{t.centre.since}</p>
          <h1>{t.centre.title}</h1>
          <p className="lede">{t.centre.intro}</p>
          <div className="hero-ctas">
            <Link className="btn btn-gold" href={`/${locale}/booking`}>
              {t.centre.book}
            </Link>
            <a className="btn btn-ghost-light" href="#visit">
              {t.centre.visit}
            </a>
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="container">
          <h2 className="centre-h">{t.centre.gallery}</h2>
          <CentreGallery photos={PHOTOS} alt={t.centre.gallery} />
        </div>
      </section>

      <section className="section-tight surface-linen">
        <div className="container">
          <h2 className="centre-h">{t.centre.films}</h2>
          <CentreFilms films={FILMS} />
        </div>
      </section>

      <section className="section-tight" id="visit">
        <div className="container centre-visit">
          <div>
            <h2 className="centre-h">{t.centre.visit}</h2>
            <dl className="centre-facts">
              {address ? (
                <div>
                  <dt>{t.centre.address}</dt>
                  <dd>
                    {address}
                    {site.directionsUrl ? (
                      <>
                        {' '}
                        <a href={site.directionsUrl} target="_blank" rel="noopener">
                          {t.centre.directions} ↗
                        </a>
                      </>
                    ) : null}
                  </dd>
                </div>
              ) : null}
              {site.phone ? (
                <div>
                  <dt>{t.centre.phone}</dt>
                  <dd>
                    <a href={`tel:${site.phone.replace(/\s/g, '')}`}>{site.phone}</a>
                    {wa ? (
                      <>
                        {' · '}
                        <a href={wa} target="_blank" rel="noopener">
                          WhatsApp
                        </a>
                      </>
                    ) : null}
                  </dd>
                </div>
              ) : null}
              {site.email ? (
                <div>
                  <dt>{t.centre.email}</dt>
                  <dd>
                    <a href={`mailto:${site.email}`}>{site.email}</a>
                  </dd>
                </div>
              ) : null}
              {site.openingHours?.length ? (
                <div>
                  <dt>{t.centre.hours}</dt>
                  <dd>
                    <ul className="centre-hours">
                      {DAY_KEYS.map((d, i) => (
                        <li key={d}>
                          <span>{dayName(i)}</span>
                          <span className="tabular">{hours[d] ? `${hours[d]!.opens}–${hours[d]!.closes}` : '—'}</span>
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              ) : null}
            </dl>
          </div>
          <figure className="centre-price">
            <a href={`/centre/price-list-${locale === 'ka' ? 'ka' : 'en'}.jpg`} target="_blank" rel="noopener">
              <Image src={`/centre/price-list-${locale === 'ka' ? 'ka' : 'en'}.jpg`} alt={t.centre.priceListAlt} width={1055} height={1491} sizes="(min-width: 900px) 420px, 100vw" />
            </a>
            <figcaption>
              <Link href={`/${locale}/procedures`}>{t.centre.priceList} →</Link>
            </figcaption>
          </figure>
        </div>
      </section>
    </>
  )
}
