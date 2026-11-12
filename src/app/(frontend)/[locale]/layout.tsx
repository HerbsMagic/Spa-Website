import type { Metadata, Viewport } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'
import '../fonts.css'
import '../styles.css'
import '../home.css'
import '../rituals.css'
import '../loom.css'
import '../journey.css'
import '../tension.css'
import '../treatments.css'
import '../booking.css'
import { ConsentProvider, CookieSettingsButton } from '@/components/Consent'
import { FloatingWhatsapp } from '@/components/client-bits'
import { NewsletterForm } from '@/components/forms/Forms'
import { Header } from '@/components/Header'
import { Brand } from '@/components/Brand'
import { getDictionary } from '@/i18n/dictionaries'
import { getActiveLocales, getSiteSettings, hasDemoContent } from '@/lib/data'
import { isIndexable, isProduction, siteUrl } from '@/lib/env'
import { isActiveLocale, type Locale } from '@/lib/locales'
import { safeExternalUrl } from '@/lib/contact'
import { formatHoursShort } from '@/lib/hours'


export const viewport: Viewport = { themeColor: '#0F3B2E', width: 'device-width', initialScale: 1 }

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const site = await getSiteSettings((isActiveLocale(locale, ['ka', 'en', 'ru']) ? locale : 'ka') as Locale)
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: site.businessName || 'Aura Plus', template: `%s | ${site.businessName || 'Aura Plus'}` },
    verification: site.searchConsoleToken ? { google: site.searchConsoleToken } : undefined,
    robots: isIndexable() ? undefined : { index: false, follow: false },
    icons: { icon: '/brand/favicon.svg' },
  }
}

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params
  const active = await getActiveLocales()
  if (!isActiveLocale(raw, active)) notFound()
  const locale = raw as Locale
  const t = getDictionary(locale)
  const site = await getSiteSettings(locale)
  const demo = !isProduction() && (await hasDemoContent())
  const logo = site.logo && typeof site.logo === 'object' ? site.logo.url : null
  const wa = site.whatsappNumber && site.whatsappMessage ? { number: site.whatsappNumber, message: site.whatsappMessage } : null
  const L = (p: string) => `/${locale}${p}`

  return (
    <html lang={locale === 'ka' ? 'ka' : locale}>
      <head>
        <link rel="preload" href={locale === 'ka' ? '/fonts/noto-sans-georgian-georgian-wght-normal.woff2' : '/fonts/onest-latin-wght-normal.woff2'} as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>
        <a className="skip-link" href="#main">
          {t.skip}
        </a>
        <ConsentProvider t={t.consent} locale={locale} gaId={site.ga4MeasurementId}>
          {demo ? <div className="dev-banner">{t.common.demoBanner}</div> : null}
          <Header
            locale={locale}
            activeLocales={active}
            t={t.nav}
            hoursLabel={formatHoursShort(site.openingHours, locale)}
            whatsappBase={wa}
            instagram={safeExternalUrl(site.instagramUrl)}
            email={site.email}
            logoUrl={logo}
            businessName={site.businessName || 'Aura Plus'}
          />
          <main id="main" tabIndex={-1}>
            {children}
          </main>
          <footer className="site-footer on-dark" style={{ background: 'var(--navy)' }}>
            <div className="container">
              <div className="footer-grid">
                <div>
                  <Link href={L('')} className="wordmark" aria-label={site.businessName || 'Aura Plus'}><Brand inverse /></Link>
                  <p style={{ marginTop: 'var(--s-4)', color: 'var(--text-2)', maxWidth: '36ch' }}>{t.newsletter.text}</p>
                  <h2 className="visually-hidden">{t.newsletter.title}</h2>
                  <NewsletterForm t={t.newsletter} forms={t.forms} common={t.common} locale={locale} />
                </div>
                <div>
                  <h2>{t.footer.explore}</h2>
                  <ul>
                    <li><Link href={L('/procedures')}>{t.nav.procedures}</Link></li>
                    <li><Link href={L('/the-centre')}>{t.nav.centre}</Link></li>
                    <li><Link href={L('/specialists')}>{t.nav.ourSpecialists}</Link></li>
                    <li><Link href={L('/gift-cards')}>{t.nav.giftCards}</Link></li>
                    <li><Link href={L('/herbaura')}>{t.nav.herbaura}</Link></li>
                    <li><Link href={L('/business')}>{t.nav.business}</Link></li>
                    <li><Link href={L('/journal')}>{t.nav.journal}</Link></li>
                  </ul>
                </div>
                <div>
                  <h2>{t.footer.help}</h2>
                  <ul>
                    <li><Link href={L('/contact')}>{t.nav.contact}</Link></li>
                    <li><Link href={L('/faq')}>{t.nav.faq}</Link></li>
                    <li><Link href={L('/booking')}>{t.nav.booking}</Link></li>
                    <li><Link href={L('/about')}>{t.nav.aboutUs}</Link></li>
                    <li><Link href={L('/testimonials')}>{t.nav.testimonials}</Link></li>
                  </ul>
                </div>
                <div>
                  <h2>{t.footer.legal}</h2>
                  <ul>
                    <li><Link href={L('/legal/privacy')}>{t.footer.privacy}</Link></li>
                    <li><Link href={L('/legal/cookies')}>{t.footer.cookies}</Link></li>
                    <li><Link href={L('/legal/booking')}>{t.footer.bookingPolicy}</Link></li>
                    <li><Link href={L('/legal/terms')}>{t.footer.terms}</Link></li>
                    <li><Link href={L('/legal/accessibility')}>{t.footer.accessibility}</Link></li>
                    <li><Link href={L('/privacy-request')}>{t.footer.dataRequest}</Link></li>
                  </ul>
                </div>
              </div>
              <div className="footer-bottom">
                <span>
                  © {new Date().getFullYear()} {site.businessName || 'Aura Plus'}. {t.footer.rights}
                </span>
                <CookieSettingsButton label={t.footer.cookieSettings} />
              </div>
            </div>
          </footer>
          {wa && site.showFloatingWhatsapp ? <FloatingWhatsapp number={wa.number} message={wa.message} label={t.common.whatsapp} /> : null}
        </ConsentProvider>
      </body>
    </html>
  )
}
