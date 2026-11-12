import type { Metadata } from 'next'
import { Suspense } from 'react'
import { AuraStatic } from '@/components/Aura'
import { Breadcrumbs } from '@/components/blocks'
import { BookingFlow, type FlowProcedure, type FlowSpecialist } from '@/components/BookingFlow'
import { EnquiryForm } from '@/components/forms/Forms'
import { getDictionary } from '@/i18n/dictionaries'
import { getActiveLocales, getCheckoutPublic, payloadClient } from '@/lib/data'
import { siteUrl } from '@/lib/env'
import { localMediaUrl } from '@/lib/media-url'
import { buildMetadata, samePath } from '@/lib/seo'
import type { Locale } from '@/lib/locales'
import { tbilisiToday } from '@/server/availability'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params
  const t = getDictionary(locale)
  return buildMetadata({ locale, paths: samePath('/booking', await getActiveLocales()), title: t.flow.title, description: t.flow.intro })
}

const mediaUrl = (m: unknown) => (m && typeof m === 'object' && 'url' in m ? localMediaUrl((m as { url?: string }).url) : null)
const ids = (v: unknown) => ((v ?? []) as (number | { id: number })[]).map((x) => (typeof x === 'object' ? x.id : x))

export default async function BookingPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  const t = getDictionary(locale)
  const payload = await payloadClient()
  const [settings, checkout, procs, people] = await Promise.all([
    payload.findGlobal({ slug: 'booking-settings', overrideAccess: true }),
    getCheckoutPublic(),
    payload.find({ collection: 'procedures', locale, depth: 1, limit: 200, sort: 'sortOrder', where: { _status: { equals: 'published' } }, overrideAccess: false }),
    payload.find({ collection: 'specialists', locale, depth: 1, limit: 100, sort: 'sortOrder', where: { _status: { equals: 'published' } }, overrideAccess: false }),
  ])

  const procedures: FlowProcedure[] = procs.docs
    .filter((p) => p.bookable !== false && !p.priceOnRequest && (p.options ?? []).length)
    .map((p) => {
      const cat = typeof p.category === 'object' && p.category ? p.category : null
      return {
        id: p.id as number,
        title: p.title,
        note: p.note ?? null,
        kind: (p.kind ?? 'treatment') as 'treatment' | 'consultation',
        icon: p.icon ?? 'waves',
        category: cat?.title ?? '',
        categoryOrder: cat?.sortOrder ?? 99,
        options: (p.options ?? []).map((o) => ({ minutes: o.minutes, priceMinor: o.priceMinor })),
      }
    })
  const specialists: FlowSpecialist[] = people.docs
    .filter((s) => s.bookable !== false)
    .map((s) => ({
      id: s.id as number,
      name: s.name,
      role: s.role,
      photo: mediaUrl(s.photo),
      treatments: ids(s.treatments),
      consultation: s.offersConsultation ? (ids(s.consultation ? [s.consultation] : [])[0] ?? null) : null,
    }))
    .filter((s) => s.treatments.length || s.consultation)

  const enabled = settings.enabled !== false && checkout.ready && procedures.length > 0

  return (
    <>
      <section className="detail-hero booking-hero">
        <AuraStatic className="detail-aura" rings={7} strokeOpacity={0.45} />
        <div className="container">
          <Breadcrumbs base={siteUrl()} label={t.common.breadcrumb} items={[{ name: t.nav.home, href: `/${locale}` }, { name: t.flow.title }]} />
          <h1>{t.flow.title}</h1>
          <p className="lede" style={{ marginTop: 'var(--s-5)' }}>
            {t.flow.intro}
          </p>
        </div>
      </section>
      <section className="section-tight" style={{ paddingTop: 0 }}>
        <div className="container">
          {enabled ? (
            <Suspense>
            <BookingFlow
              locale={locale}
              t={t.flow}
              checkoutT={t.checkout}
              giftT={t.gift}
              common={t.common}
              specT={t.specialists}
              procedures={procedures}
              specialists={specialists}
              methods={checkout.methods}
              amexFeeBp={checkout.amexFeeBp}
              today={tbilisiToday()}
              horizonDays={settings.horizonDays || 60}
            />
            </Suspense>
          ) : (
            <div className="split" style={{ alignItems: 'start' }}>
              <p className="lede">{t.flow.disabled}</p>
              <div className="panel">
                <EnquiryForm t={t.forms} common={t.common} locale={locale} sourcePath={`/${locale}/booking`} subjectLine="Appointment request" />
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  )
}
