import type { MetadataRoute } from 'next'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { isIndexable, siteUrl } from '@/lib/env'

export const revalidate = 3600

// robots.txt is a crawl preference, not access control: private routes are
// protected by authentication / unguessable tokens regardless.
const PRIVATE = ['/admin', '/api/', '/orders/', '/admin-invoices/', '/payments/', '/dev-sandbox/', '/*/gift-cards/order/', '/*/newsletter/', '/*?preview=']

export default async function robots(): Promise<MetadataRoute.Robots> {
  if (!isIndexable()) return { rules: [{ userAgent: '*', disallow: '/' }] }
  const payload = await getPayload({ config: configPromise })
  const s = await payload.findGlobal({ slug: 'site-settings', depth: 0 })
  const rules: MetadataRoute.Robots['rules'] = []
  if (s.allowSearchCrawlers === false) rules.push({ userAgent: '*', disallow: '/' })
  else rules.push({ userAgent: '*', allow: '/', disallow: PRIVATE })
  // ChatGPT search (OAI-SearchBot) is configured separately from model training (GPTBot).
  rules.push(s.allowOAISearchBot === false ? { userAgent: 'OAI-SearchBot', disallow: '/' } : { userAgent: 'OAI-SearchBot', allow: '/', disallow: PRIVATE })
  rules.push(s.allowGPTBot ? { userAgent: 'GPTBot', allow: '/', disallow: PRIVATE } : { userAgent: 'GPTBot', disallow: '/' })
  for (const ua of ['CCBot', 'Google-Extended', 'ClaudeBot', 'anthropic-ai', 'Applebot-Extended']) {
    rules.push(s.allowOtherAITraining ? { userAgent: ua, allow: '/', disallow: PRIVATE } : { userAgent: ua, disallow: '/' })
  }
  return { rules, sitemap: `${siteUrl()}/sitemap.xml`, host: siteUrl() }
}
