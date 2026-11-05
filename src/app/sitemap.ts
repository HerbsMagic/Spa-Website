import type { MetadataRoute } from 'next'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { isIndexable, isProduction, siteUrl } from '@/lib/env'
import { HREFLANG, normaliseActiveLocales, type Locale } from '@/lib/locales'

export const revalidate = 3600

const STATIC = ['', '/procedures', '/programs', '/specialists', '/gift-cards', '/herbaura', '/journal', '/business', '/booking', '/contact', '/faq', '/testimonials', '/about', '/find-your-aura']

/** Published, translation-approved pages in active locales only. Russian is excluded until activated. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!isIndexable()) return []
  const base = siteUrl()
  const payload = await getPayload({ config: configPromise })
  const site = await payload.findGlobal({ slug: 'site-settings', depth: 0 })
  const locales = normaliseActiveLocales(site.activeLocales)
  const out: MetadataRoute.Sitemap = []
  const alt = (paths: Partial<Record<Locale, string>>) => Object.fromEntries(Object.entries(paths).map(([l, p]) => [HREFLANG[l as Locale], `${base}/${l}${p}`]))

  for (const p of STATIC) {
    const paths = Object.fromEntries(locales.map((l) => [l, p]))
    for (const l of locales) out.push({ url: `${base}/${l}${p}`, alternates: { languages: alt(paths) } })
  }

  const collections = [
    ['procedures', '/procedures'],
    ['programs', '/programs'],
    ['specialists', '/specialists'],
    ['articles', '/journal'],
  ] as const
  for (const [collection, prefix] of collections) {
    const res = await payload.find({
      collection,
      locale: 'all',
      where: isProduction() ? { isDemo: { not_equals: true } } : {},
      limit: 1000,
      depth: 0,
      overrideAccess: false,
    })
    for (const doc of res.docs as unknown as { slug: Record<string, string>; translationReady: Record<string, boolean>; updatedAt: string }[]) {
      const paths: Partial<Record<Locale, string>> = {}
      for (const l of locales) if (doc.translationReady?.[l] && doc.slug?.[l]) paths[l] = `${prefix}/${doc.slug[l]}`
      for (const [l, p] of Object.entries(paths)) out.push({ url: `${base}/${l}${p}`, lastModified: doc.updatedAt, alternates: { languages: alt(paths) } })
    }
  }
  return out
}
