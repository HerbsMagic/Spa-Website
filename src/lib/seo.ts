import type { Metadata } from 'next'
import { HREFLANG, type Locale } from './locales'
import { isIndexable, siteUrl } from './env'
import { pageArtwork } from './artwork'

type MetaInput = {
  locale: Locale
  /** Path per locale WITHOUT the locale prefix, e.g. { ka: '/procedures/x', en: '/procedures/y' }. Only published translations. */
  paths: Partial<Record<Locale, string>>
  title: string
  description?: string | null
  image?: { url?: string | null; width?: number | null; height?: number | null; alt?: string | null } | null
  noindex?: boolean
  type?: 'website' | 'article'
}

export function buildMetadata(m: MetaInput): Metadata {
  const base = siteUrl()
  const self = m.paths[m.locale] ?? ''
  const canonical = `${base}/${m.locale}${self}`
  const languages: Record<string, string> = {}
  for (const [l, p] of Object.entries(m.paths) as [Locale, string][]) languages[HREFLANG[l]] = `${base}/${l}${p}`
  if (m.paths.ka !== undefined) languages['x-default'] = `${base}/ka${m.paths.ka}`
  const index = isIndexable() && !m.noindex
  const img = m.image?.url ? [{ url: m.image.url.startsWith('http') ? m.image.url : `${base}${m.image.url}`, width: m.image.width ?? undefined, height: m.image.height ?? undefined, alt: m.image.alt ?? undefined }] : [{ url: `${base}${pageArtwork(self)}`, width: 1536, height: 1024, alt: 'Aura Plus wellness artwork' }]
  return {
    title: m.title,
    description: m.description ?? undefined,
    alternates: { canonical, languages },
    robots: index ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: {
      type: m.type ?? 'website',
      url: canonical,
      title: m.title,
      description: m.description ?? undefined,
      siteName: 'Aura Plus',
      locale: m.locale === 'ka' ? 'ka_GE' : m.locale === 'ru' ? 'ru_RU' : 'en_GB',
      images: img,
    },
    twitter: { card: img ? 'summary_large_image' : 'summary', title: m.title, description: m.description ?? undefined },
  }
}

/** Static pages exist in every active locale under the same path. */
export function samePath(path: string, locales: Locale[]): Partial<Record<Locale, string>> {
  return Object.fromEntries(locales.map((l) => [l, path]))
}
