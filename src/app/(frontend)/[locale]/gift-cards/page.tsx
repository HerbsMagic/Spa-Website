import type { Metadata } from 'next'
import Link from 'next/link'
import { AuraStatic } from '@/components/Aura'
import { Breadcrumbs, FaqList } from '@/components/blocks'
import { GiftCardForm } from '@/components/forms/GiftCardForm'
import { getDictionary } from '@/i18n/dictionaries'
import Image from 'next/image'
import { getActiveLocales, getCheckoutPublic, getGiftCardPublic, listPublic } from '@/lib/data'
import { siteUrl } from '@/lib/env'
import { localMediaUrl } from '@/lib/media-url'
import { buildMetadata, samePath } from '@/lib/seo'
import type { Locale } from '@/lib/locales'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params
  const t = getDictionary(locale)
  return buildMetadata({ locale, paths: samePath('/gift-cards', await getActiveLocales()), title: t.gift.title, description: t.gift.intro })
}

export default async function GiftCardsPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  const t = getDictionary(locale)
  const [gift, faqs, checkout] = await Promise.all([getGiftCardPublic(locale), listPublic('faqs', { locale, where: { topic: { equals: 'gift-cards' } }, limit: 10 }), getCheckoutPublic()])
  const canCheckout = checkout.ready && gift.denominations.length > 0
  const designs = [gift.cardDesign, gift.seasonalDesign].filter(Boolean) as { url?: string; alt?: string; width?: number; height?: number }[]
  return (
    <>
      <section className="detail-hero">
        <AuraStatic className="detail-aura" rings={6} strokeOpacity={0.45} />
        <div className="container">
          <Breadcrumbs base={siteUrl()} label={t.common.breadcrumb} items={[{ name: t.nav.home, href: `/${locale}` }, { name: t.gift.title }]} />
          <h1>{t.gift.title}</h1>
          <p className="lede" style={{ marginTop: 'var(--s-5)' }}>
            {gift.introText || t.gift.intro}
          </p>
        </div>
      </section>
      {designs.length ? (
        <section className="section-tight" style={{ paddingTop: 0 }}>
          <div className="container gift-designs">
            {designs.map((d, i) =>
              d.url ? (
                <figure key={i} className="gift-design">
                  <Image src={localMediaUrl(d.url)!} alt={d.alt || t.gift.preview} width={d.width || 1400} height={d.height || 933} sizes="(min-width: 900px) 46vw, 100vw" priority={i === 0} />
                </figure>
              ) : null,
            )}
            <p className="gift-designs-note">{t.gift.validity.replace('{n}', String(gift.validityMonths))}</p>
          </div>
        </section>
      ) : null}
      <section className="section-tight" style={{ paddingTop: 0 }}>
        <div className="container">
          {canCheckout ? (
            <GiftCardForm t={t.gift} forms={t.forms} common={t.common} checkout={t.checkout} locale={locale} denominations={gift.denominations} methods={checkout.methods} amexFeeBp={checkout.amexFeeBp} policyHref={`/${locale}/legal/booking`} />
          ) : (
            <div className="panel" style={{ maxWidth: 680 }}>
              <p>{t.gift.unavailable}</p>
              <Link className="btn" href={`/${locale}/contact#enquiry`}>
                {t.common.enquire}
              </Link>
            </div>
          )}
        </div>
      </section>
      {faqs.length ? (
        <section className="section-tight surface-linen">
          <div className="container-narrow">
            <h2 style={{ fontSize: 'var(--step-3)', marginBottom: 'var(--s-5)' }}>{t.nav.faq}</h2>
            <FaqList faqs={faqs} withSchema />
          </div>
        </section>
      ) : null}
    </>
  )
}
