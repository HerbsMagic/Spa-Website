import 'server-only'
import { redirect } from 'next/navigation'
import { payloadClient, getActiveLocales } from './data'
import type { Locale } from './locales'

/**
 * When someone switches language on a detail page, the URL still carries the
 * other language's slug. Find the document by that slug in any active locale
 * and redirect to its slug in the requested language (if that translation is
 * approved); otherwise return to the section index.
 */
export async function redirectToLocalizedSlug(
  collection: 'procedures' | 'programs' | 'specialists' | 'articles',
  slug: string,
  locale: Locale,
  indexPath: string,
): Promise<void> {
  const payload = await payloadClient()
  for (const other of await getActiveLocales()) {
    if (other === locale) continue
    const res = await payload.find({ collection, locale: other, where: { slug: { equals: slug } }, limit: 1, depth: 0, overrideAccess: false })
    const doc = res.docs[0]
    if (!doc) continue
    const target = await payload.findByID({ collection, id: doc.id, locale, depth: 0, overrideAccess: false }).catch(() => null)
    const t = target as { slug?: string; translationReady?: boolean } | null
    if (t?.slug && t.translationReady) redirect(`/${locale}${indexPath}/${t.slug}`)
    redirect(`/${locale}${indexPath}`)
  }
}
