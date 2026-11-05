import type { Metadata } from 'next'
import { AuraStatic } from '@/components/Aura'
import { Breadcrumbs } from '@/components/blocks'
import { EnquiryForm } from '@/components/forms/Forms'
import { getDictionary } from '@/i18n/dictionaries'
import { getActiveLocales } from '@/lib/data'
import { siteUrl } from '@/lib/env'
import { buildMetadata, samePath } from '@/lib/seo'
import type { Locale } from '@/lib/locales'

export const revalidate = 3600

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params
  const t = getDictionary(locale)
  return buildMetadata({ locale, paths: samePath('/booking', await getActiveLocales()), title: t.booking.title, description: t.booking.text })
}

// NAV-10: a visible entry point with an honest "coming soon" state. The booking
// engine itself is future scope and is intentionally not built.
export default async function BookingPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  const t = getDictionary(locale)
  return (
    <section className="detail-hero">
      <AuraStatic className="detail-aura" rings={7} strokeOpacity={0.45} />
      <div className="container split" style={{ alignItems: 'start' }}>
        <div>
          <Breadcrumbs base={siteUrl()} label={t.common.breadcrumb} items={[{ name: t.nav.home, href: `/${locale}` }, { name: t.booking.title }]} />
          <span className="badge-soon">{t.herbaura.soon}</span>
          <h1 style={{ marginTop: 'var(--s-4)', maxWidth: '14ch' }}>{t.booking.soon}</h1>
          <p className="lede" style={{ marginTop: 'var(--s-5)' }}>
            {t.booking.text}
          </p>
        </div>
        <div className="panel">
          <EnquiryForm t={t.forms} common={t.common} locale={locale} sourcePath={`/${locale}/booking`} subjectLine="Appointment request" />
        </div>
      </div>
    </section>
  )
}
