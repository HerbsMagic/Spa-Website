import 'server-only'
import configPromise from '@payload-config'
import { headers } from 'next/headers'
import { cache } from 'react'
import { getPayload, type Where } from 'payload'
import type { Locale } from './locales'
import { normaliseActiveLocales } from './locales'
import { isProduction } from './env'

export const payloadClient = cache(async () => getPayload({ config: configPromise }))

/** Staff session (for draft previews only). Never used to widen public data. */
export const staffUser = cache(async () => {
  const payload = await payloadClient()
  try {
    const { user } = await payload.auth({ headers: await headers() })
    return user ?? null
  } catch {
    return null
  }
})

export async function previewMode(searchParams?: Record<string, string | string[] | undefined>) {
  if (searchParams?.preview !== '1') return false
  return Boolean(await staffUser())
}

/** Public visibility rules: published (via access control), translation approved, and no demo data in production. */
function publicWhere(extra?: Where): Where {
  const and: Where[] = [{ translationReady: { equals: true } }]
  if (isProduction()) and.push({ isDemo: { not_equals: true } })
  if (extra) and.push(extra)
  return { and }
}

export const getSiteSettings = cache(async (locale: Locale) => {
  const payload = await payloadClient()
  const s = await payload.findGlobal({ slug: 'site-settings', locale, depth: 1 })
  return { ...s, activeLocales: normaliseActiveLocales(s.activeLocales) }
})

export const getActiveLocales = cache(async () => (await getSiteSettings('ka')).activeLocales)

export async function getGlobal<T extends 'home-page' | 'about-page' | 'corporate-page' | 'herbaura-page'>(slug: T, locale: Locale, draft = false) {
  const payload = await payloadClient()
  return payload.findGlobal({ slug, locale, depth: 2, draft, overrideAccess: draft ? true : false })
}

type ListOpts = { locale: Locale; limit?: number; where?: Where; sort?: string; depth?: number }

export async function listPublic<C extends 'procedures' | 'programs' | 'specialists' | 'articles' | 'faqs'>(collection: C, o: ListOpts) {
  const payload = await payloadClient()
  const res = await payload.find({
    collection,
    locale: o.locale,
    where: publicWhere(o.where),
    limit: o.limit ?? 100,
    sort: o.sort ?? 'sortOrder',
    depth: o.depth ?? 1,
    overrideAccess: false,
  })
  return res.docs
}

export async function findBySlug<C extends 'procedures' | 'programs' | 'specialists' | 'articles' | 'legal-pages'>(
  collection: C,
  slug: string,
  locale: Locale,
  draft = false,
) {
  const payload = await payloadClient()
  const res = await payload.find({
    collection,
    locale,
    where: draft ? { slug: { equals: slug } } : publicWhere({ slug: { equals: slug } }),
    limit: 1,
    depth: 2,
    draft,
    overrideAccess: draft, // draft previews only after staffUser() was verified by the caller
  })
  return res.docs[0] ?? null
}

/** Slugs of the same document in every language where that translation is approved (for hreflang + switcher). */
export async function alternateSlugs(collection: 'procedures' | 'programs' | 'specialists' | 'articles' | 'legal-pages', id: number | string) {
  const payload = await payloadClient()
  const active = await getActiveLocales()
  const doc = (await payload.findByID({ collection, id, locale: 'all', depth: 0, overrideAccess: false }).catch(() => null)) as
    | { slug?: Record<string, string>; translationReady?: Record<string, boolean> }
    | null
  const out: Partial<Record<Locale, string>> = {}
  if (!doc) return out
  for (const l of active) {
    if (doc.translationReady?.[l] && doc.slug?.[l]) out[l] = doc.slug[l]
  }
  return out
}

export async function getTestimonials(locale: Locale, limit = 12) {
  const payload = await payloadClient()
  const res = await payload.find({
    collection: 'testimonials',
    locale,
    where: isProduction() ? { isDemo: { not_equals: true } } : {},
    limit,
    sort: 'sortOrder',
    depth: 1,
    overrideAccess: false,
  })
  return res.docs.filter((t) => t.quote)
}

export async function getGiftCardPublic(locale: Locale) {
  const payload = await payloadClient()
  const settings = await payload.findGlobal({ slug: 'gift-card-settings', locale, depth: 1, overrideAccess: true })
  const denoms = await payload.find({
    collection: 'gift-denominations',
    locale,
    where: { active: { equals: true } },
    sort: 'sortOrder',
    limit: 20,
  })
  // Only safe, public fields leave the server.
  return {
    checkoutEnabled: Boolean(settings.checkoutEnabled),
    introText: settings.introText ?? null,
    cardDesign: settings.cardDesign && typeof settings.cardDesign === 'object' ? settings.cardDesign : null,
    methods: (settings.methods ?? ['card']) as string[],
    surcharge: settings.surcharge?.enabled
      ? { basisPoints: settings.surcharge.basisPoints ?? 0, label: settings.surcharge.label ?? null }
      : null,
    termsVersion: settings.termsVersion ?? 'draft-1',
    seasonalDesign: settings.seasonalDesign && typeof settings.seasonalDesign === 'object' ? settings.seasonalDesign : null,
    validityMonths: settings.validityMonths ?? 3,
    denominations: denoms.docs.map((d) => ({ id: d.id as number, amountMinor: d.amountMinor, label: d.label })),
  }
}

export type CheckoutMethod = { id: string; usable: boolean }
export type CheckoutPublic = { ready: boolean; methods: CheckoutMethod[]; amexFeeBp: number }

/** Payment methods in the client's order (bank, Visa, Mastercard, AMEX, PayPal greyed out) + whether checkout can run. */
export async function getCheckoutPublic(): Promise<CheckoutPublic> {
  const payload = await payloadClient()
  const { checkoutReadiness, CHECKOUT_METHODS } = await import('@/server/orders')
  const r = await checkoutReadiness(payload)
  return {
    ready: r.ready,
    methods: CHECKOUT_METHODS.map((id) => ({ id, usable: r.methods.includes(id) })),
    amexFeeBp: r.settings.amexFee?.enabled ? (r.settings.amexFee.basisPoints ?? 0) : 0,
  }
}

export async function hasDemoContent() {
  const payload = await payloadClient()
  const r = await payload.count({ collection: 'procedures', where: { isDemo: { equals: true } }, overrideAccess: true })
  return r.totalDocs > 0
}
