import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getDictionary } from '@/i18n/dictionaries'
import { payloadClient } from '@/lib/data'
import { hashToken } from '@/lib/tokens'
import type { Locale } from '@/lib/locales'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { robots: { index: false, follow: false }, referrer: 'no-referrer' }

// Double opt-in confirmation and one-click unsubscribe.
export default async function NewsletterAction({ params, searchParams }: { params: Promise<{ locale: Locale; action: string }>; searchParams: Promise<{ token?: string; u?: string }> }) {
  const { locale, action } = await params
  const { token, u } = await searchParams
  if (action !== 'confirm' && action !== 'unsubscribe') notFound()
  const t = getDictionary(locale).newsletter
  const payload = await payloadClient()
  let message = t.invalidLink
  const tok = action === 'confirm' ? token : (u ?? token)
  if (tok && /^[A-Za-z0-9_-]{40,64}$/.test(tok)) {
    const field = action === 'confirm' ? 'confirmTokenHash' : 'unsubscribeTokenHash'
    const r = await payload.find({ collection: 'newsletter-subscribers', where: { [field]: { equals: hashToken(tok) } }, overrideAccess: true, limit: 1 })
    const sub = r.docs[0]
    if (sub) {
      if (action === 'confirm' && sub.status === 'pending') {
        await payload.update({ collection: 'newsletter-subscribers', id: sub.id, overrideAccess: true, data: { status: 'confirmed', confirmedAt: new Date().toISOString(), confirmTokenHash: null } })
        message = t.confirmed
      } else if (action === 'unsubscribe') {
        await payload.update({ collection: 'newsletter-subscribers', id: sub.id, overrideAccess: true, data: { status: 'unsubscribed', unsubscribedAt: new Date().toISOString() } })
        message = t.unsubscribed
      } else if (sub.status === 'confirmed') {
        message = t.confirmed
      }
    }
  }
  return (
    <section className="section">
      <div className="container-narrow">
        <h1 style={{ fontSize: 'var(--step-4)' }}>{t.title}</h1>
        <p className="lede" role="status" style={{ marginTop: 'var(--s-5)' }}>
          {message}
        </p>
      </div>
    </section>
  )
}
