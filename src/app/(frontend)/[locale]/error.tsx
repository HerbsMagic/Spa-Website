'use client'

import { useParams } from 'next/navigation'
import { getDictionary } from '@/i18n/dictionaries'

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const params = useParams<{ locale: string }>()
  const t = getDictionary(params?.locale ?? 'ka')
  return (
    <section className="section">
      <div className="container-narrow">
        <h1 style={{ fontSize: 'var(--step-4)' }}>{t.common.errorTitle}</h1>
        <p className="lede" style={{ marginTop: 'var(--s-5)' }}>
          {t.common.errorText}
        </p>
        <div className="hero-ctas">
          <button className="btn" type="button" onClick={reset}>
            {t.common.tryAgain}
          </button>
          <a className="btn btn-ghost" href={`/${params?.locale ?? 'ka'}`}>
            {t.common.goHome}
          </a>
        </div>
      </div>
    </section>
  )
}
