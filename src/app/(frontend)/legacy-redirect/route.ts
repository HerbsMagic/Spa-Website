import configPromise from '@payload-config'
import { getPayload } from 'payload'

export const dynamic = 'force-dynamic'

const SECTIONS = /^\/(procedures|programs|specialists|gift-cards|herbaura|journal|business|booking|contact|faq|testimonials|about|find-your-aura|legal|privacy-request)(\/|$)/

/** 301/302/410 from the CMS redirect map (SEO migration, NFR-07). */
export async function GET(req: Request) {
  const path = req.headers.get('x-aura-legacy-path') ?? new URL(req.url).searchParams.get('path') ?? '/'
  const clean = path.replace(/\/+$/, '') || '/'
  const payload = await getPayload({ config: configPromise })
  const hit = await payload.find({
    collection: 'redirects',
    where: { and: [{ active: { equals: true } }, { or: [{ from: { equals: clean } }, { from: { equals: `${clean}/` } }] }] },
    limit: 1,
    depth: 0,
  })
  const r = hit.docs[0]
  if (r) {
    if (r.statusCode === '410' || !r.to) return new Response('Gone', { status: 410, headers: { 'X-Robots-Tag': 'noindex' } })
    return new Response(null, { status: Number(r.statusCode), headers: { Location: r.to } })
  }
  // Known section without a locale prefix -> default locale.
  if (SECTIONS.test(clean)) return new Response(null, { status: 308, headers: { Location: `/ka${clean}` } })
  return new Response('Not found', { status: 404, headers: { 'X-Robots-Tag': 'noindex', 'Content-Type': 'text/plain; charset=utf-8' } })
}
