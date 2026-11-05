import Link from 'next/link'
import { headers } from 'next/headers'
import { AuraStatic } from '@/components/Aura'
import { getDictionary } from '@/i18n/dictionaries'

export default async function NotFound() {
  const h = await headers()
  const locale = (h.get('x-aura-locale') as string) || 'ka'
  const t = getDictionary(locale)
  return (
    <section className="detail-hero" style={{ minHeight: '60vh' }}>
      <AuraStatic className="detail-aura" rings={7} strokeOpacity={0.45} />
      <div className="container-narrow">
        <h1 style={{ fontSize: 'var(--step-4)' }}>{t.common.notFoundTitle}</h1>
        <p className="lede" style={{ marginTop: 'var(--s-5)' }}>
          {t.common.notFoundText}
        </p>
        <div className="hero-ctas">
          <Link className="btn" href={`/${locale}/procedures`}>
            {t.nav.procedures}
          </Link>
          <Link className="btn btn-ghost" href={`/${locale}`}>
            {t.common.goHome}
          </Link>
        </div>
      </div>
    </section>
  )
}
