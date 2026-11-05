import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from 'payload'

/**
 * Publishing in the CMS refreshes every public page and the sitemap.
 * The site is small, so a full layout revalidation is simpler and safer than
 * tracking which routes each document appears on.
 */
async function revalidateSite(reason: string) {
  try {
    const { revalidatePath } = await import('next/cache')
    revalidatePath('/[locale]', 'layout')
    revalidatePath('/sitemap.xml')
    revalidatePath('/robots.txt')
  } catch {
    // Called outside a Next.js request (seed scripts, worker). Pages pick up
    // the change on their next scheduled revalidation instead.
    if (process.env.DEBUG_REVALIDATE) console.info(`[revalidate] skipped: ${reason}`)
  }
}

export const revalidateAfterChange: CollectionAfterChangeHook = async ({ doc, collection }) => {
  await revalidateSite(`${collection.slug}:${doc?.id}`)
  return doc
}

export const revalidateAfterDelete: CollectionAfterDeleteHook = async ({ doc, collection }) => {
  await revalidateSite(`${collection.slug}:${doc?.id}:delete`)
  return doc
}

export const revalidateGlobal: GlobalAfterChangeHook = async ({ doc, global }) => {
  await revalidateSite(`global:${global.slug}`)
  return doc
}
