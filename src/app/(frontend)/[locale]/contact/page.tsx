import type { Metadata } from 'next'
import { Breadcrumbs, JsonLd } from '@/components/blocks'
import { MapEmbed } from '@/components/client-bits'
import { EnquiryForm } from '@/components/forms/Forms'
import { IconMail, IconPhone, IconWhatsapp } from '@/components/icons'
import { getDictionary } from '@/i18n/dictionaries'
import { getActiveLocales, getSiteSettings } from '@/lib/data'
import { siteUrl } from '@/lib/env'
import { mailHref, safeExternalUrl, telHref, whatsappHref } from '@/lib/contact'
import { DAY_ORDER, hoursByDay } from '@/lib/hours'
import { localBusinessSchema } from '@/lib/schema'
import { buildMetadata, samePath } from '@/lib/seo'
import type { Locale } from '@/lib/locales'

export const revalidate = 600

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params
  const t = getDictionary(locale)
  const site = await getSiteSettings(locale)
  return buildMetadata({ locale, paths: samePath('/contact', await getActiveLocales()), title: t.contact.title, description: [site.streetAddress, site.city].filter(Boolean).join(', ') || undefined })
}

export default async function ContactPage({ params, searchParams }: { params: Promise<{ locale: Locale }>; searchParams: Promise<{ specialist?: string }> }) {
  const { locale } = await params
  const { specialist } = await searchParams
  const t = getDictionary(locale)
  const site = await getSiteSettings(locale)
  const tel = telHref(site.phone)
  const mail = mailHref(site.email)
  const wa = site.whatsappMessage ? whatsappHref(site.whatsappNumber, site.whatsappMessage, `/${locale}/contact`) : null
  const map = safeExternalUrl(site.mapEmbedUrl)
  const directions = safeExternalUrl(site.directionsUrl)
  const byDay = hoursByDay(site.openingHours)

  return (
    <>
      <JsonLd data={localBusinessSchema(site, locale)} />
      <section className="section">
        <div className="container">
          <Breadcrumbs base={siteUrl()} label={t.common.breadcrumb} items={[{ name: t.nav.home, href: `/${locale}` }, { name: t.contact.title }]} />
          <h1 style={{ marginBottom: 'var(--s-7)' }}>{t.contact.title}</h1>
          <div className="contact-grid">
            <div>
              <dl className="dl-list">
                {site.streetAddress ? (
                  <div>
                    <dt>{t.contact.address}</dt>
                    <dd>
                      <address style={{ fontStyle: 'normal' }}>
                        {site.businessName}
                        <br />
                        {site.streetAddress}
                        {site.city ? `, ${site.city}` : ''} {site.postalCode}
                      </address>
                    </dd>
                  </div>
                ) : null}
                {tel ? (
                  <div>
                    <dt>{t.contact.phone}</dt>
                    <dd>
                      <a href={tel} className="link-arrow">
                        <IconPhone /> {site.phone}
                      </a>
                    </dd>
                  </div>
                ) : null}
                {mail ? (
                  <div>
                    <dt>{t.contact.email}</dt>
                    <dd>
                      <a href={mail} className="link-arrow">
                        <IconMail /> {site.email}
                      </a>
                    </dd>
                  </div>
                ) : null}
                {wa ? (
                  <div>
                    <dt>WhatsApp</dt>
                    <dd>
                      <a href={wa} className="link-arrow" target="_blank" rel="noopener">
                        <IconWhatsapp /> {t.common.whatsapp}
                      </a>
                    </dd>
                  </div>
                ) : null}
              </dl>
              {!site.streetAddress && !tel && !mail ? <p>{t.contact.tbc}</p> : null}
              {site.openingHours?.length ? (
                <div style={{ marginTop: 'var(--s-7)' }}>
                  <h2 style={{ fontSize: 'var(--step-2)', marginBottom: 'var(--s-3)' }}>{t.contact.hours}</h2>
                  <table className="hours-table tabular">
                    <tbody>
                      {DAY_ORDER.map((d) => (
                        <tr key={d}>
                          <th scope="row">{t.contact.days[d]}</th>
                          <td>{byDay[d] ? `${byDay[d]!.opens}–${byDay[d]!.closes}` : t.contact.closed}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {site.hoursNote ? <p className="note">{site.hoursNote}</p> : null}
                </div>
              ) : null}
              {site.arrivalInfo ? (
                <div style={{ marginTop: 'var(--s-7)' }}>
                  <h2 style={{ fontSize: 'var(--step-2)', marginBottom: 'var(--s-3)' }}>{t.contact.arrival}</h2>
                  <p style={{ whiteSpace: 'pre-line' }}>{site.arrivalInfo}</p>
                </div>
              ) : null}
            </div>
            <div>
              {map ? <MapEmbed src={map} title={t.contact.map} consentText={t.contact.mapConsent} showLabel={t.contact.showMap} directionsHref={directions} directionsLabel={t.contact.directions} /> : null}
              {directions ? (
                <p style={{ marginTop: 'var(--s-4)' }}>
                  <a className="btn btn-ghost" href={directions} target="_blank" rel="noopener">
                    {t.contact.directions}
                  </a>
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </section>
      <section className="section surface-linen" id="enquiry">
        <div className="container split" style={{ alignItems: 'start' }}>
          <div>
            <h2>{t.common.enquire}</h2>
            <p className="lede" style={{ marginTop: 'var(--s-4)' }}>
              {t.home.bookingNote}
            </p>
          </div>
          <div className="panel">
            <EnquiryForm t={t.forms} common={t.common} locale={locale} sourcePath={`/${locale}/contact`} subjectLine={specialist ? `Specialist: ${specialist.slice(0, 80)}` : undefined} />
          </div>
        </div>
      </section>
    </>
  )
}
