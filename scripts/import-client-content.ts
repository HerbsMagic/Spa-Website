/**
 * Imports the client-supplied Aura Plus content (Nov 2026 hand-over):
 * the 2026 price list (categories + procedures), specialists with photos and bios,
 * the cookie policy, the booking / cancellation / refund / gift card policy,
 * contact details, bank details and the gift card designs.
 *
 * Idempotent: records are matched by slug / kind / filename and updated in place.
 *   pnpm import:client                 # upsert
 *   REPLACE_DEMO=1 pnpm import:client  # also delete sample (isDemo) procedures, specialists, categories and programmes
 *
 * Source data: scripts/data/client-content.ts, images in content/client/.
 */
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { getPayload, type Payload } from 'payload'
import config from '../src/payload.config'
import { categories, founderCard, legal, procedures, specialists, type Block, type L } from './data/client-content'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const ASSETS = path.resolve(dirname, '../content/client')
// `payload run` does not forward CLI flags, so this is an environment variable.
const replaceDemo = process.env.REPLACE_DEMO === '1' || process.argv.includes('--replace-demo')

const payload: Payload = await getPayload({ config })
const log = (...a: unknown[]) => console.log('•', ...a)

// ---------- helpers ----------
const text = (t: string, format = 0) => ({ type: 'text', text: t, format, style: '', mode: 'normal', detail: 0, version: 1 })
const para = (t: string) => ({ type: 'paragraph', format: '', indent: 0, version: 1, direction: 'ltr', textFormat: 0, children: [text(t)] })
function lexical(blocks: Block[]) {
  const children = blocks.map((b) => {
    if (!('items' in b)) {
      if (b.type === 'p') return para(b.text)
      return { type: 'heading', tag: b.type, format: '', indent: 0, version: 1, direction: 'ltr', children: [text(b.text)] }
    }
    return {
      type: 'list',
      listType: b.type === 'ul' ? 'bullet' : 'number',
      tag: b.type,
      start: 1,
      format: '',
      indent: 0,
      version: 1,
      direction: 'ltr',
      children: b.items.map((it, i) => ({ type: 'listitem', value: i + 1, format: '', indent: 0, version: 1, direction: 'ltr', children: [text(it)] })),
    }
  })
  return { root: { type: 'root', format: '', indent: 0, version: 1, direction: 'ltr', children } }
}
const paras = (list: string[]) => lexical(list.map((t): Block => ({ type: 'p', text: t })))

async function media(file: string, alt: L) {
  const filename = path.basename(file).replace(/\.(jpe?g|png)$/i, '.webp')
  const found = await payload.find({ collection: 'media', where: { filename: { in: [path.basename(file), filename] } }, limit: 1, overrideAccess: true, depth: 0 })
  let doc = found.docs[0]
  if (!doc) {
    doc = await payload.create({ collection: 'media', overrideAccess: true, locale: 'en', data: { alt: alt.en, licence: 'owned', credit: 'Supplied by Aura Plus, Nov 2026' }, filePath: path.join(ASSETS, file) })
  }
  await payload.update({ collection: 'media', id: doc.id, locale: 'ka', overrideAccess: true, data: { alt: alt.ka } })
  return doc.id as number
}

async function upsertBySlug(collection: 'procedure-categories' | 'procedures' | 'specialists', slug: string, ka: Record<string, unknown>, en: Record<string, unknown>, shared: Record<string, unknown>) {
  const found = await payload.find({ collection, where: { slug: { equals: slug } }, locale: 'en', limit: 1, overrideAccess: true, depth: 0, draft: true })
  const base = { ...shared, isDemo: false, translationReady: true, ...(collection === 'procedure-categories' ? {} : { _status: 'published' }) }
  let id: number
  if (found.docs[0]) {
    id = found.docs[0].id as number
    await payload.update({ collection, id, locale: 'ka', overrideAccess: true, data: { ...base, ...ka, slug } as never })
  } else {
    const doc = await payload.create({ collection, locale: 'ka', overrideAccess: true, data: { ...base, ...ka, slug } as never })
    id = doc.id as number
  }
  return { id, en: async (fn?: (fresh: Record<string, unknown>) => Record<string, unknown>) => {
    const fresh = (await payload.findByID({ collection, id, locale: 'ka', overrideAccess: true, depth: 0, draft: true })) as unknown as Record<string, unknown>
    await payload.update({ collection, id, locale: 'en', overrideAccess: true, data: { ...base, ...en, ...(fn ? fn(fresh) : {}), slug } as never })
  } }
}

// ---------- 0. remove sample content ----------
if (replaceDemo) {
  for (const collection of ['programs', 'procedures', 'specialists', 'procedure-categories'] as const) {
    const r = await payload.delete({ collection, where: { isDemo: { equals: true } }, overrideAccess: true })
    log(`removed ${r.docs.length} sample ${collection}`)
  }
}

// ---------- 1. categories ----------
const catIds: Record<string, number> = {}
for (const c of categories) {
  const r = await upsertBySlug('procedure-categories', c.key, { title: c.title.ka }, { title: c.title.en }, { sortOrder: c.sortOrder })
  await r.en()
  catIds[c.key] = r.id
}
log(`${categories.length} categories`)

// ---------- 2. procedures (2026 price list) ----------
const procIds: Record<string, number> = {}
for (const p of procedures) {
  const r = await upsertBySlug(
    'procedures',
    p.slug,
    { title: p.title.ka, summary: p.summary.ka, note: p.note?.ka ?? null, options: p.options.map(([minutes, priceMinor]) => ({ minutes, priceMinor, label: `${minutes} წთ` })) },
    { title: p.title.en, summary: p.summary.en, note: p.note?.en ?? null },
    { category: catIds[p.category], sortOrder: p.sortOrder, experience: p.experience, icon: p.icon, fourHands: p.fourHands, kind: p.kind, bookable: true, currency: 'GEL', priceOnRequest: false, featured: ['classical-massage', 'deep-tissue-massage', 'lymphatic-body-sculpt', 'facial-lifting-massage', 'hot-river-stone-four-hands-massage', 'nefertiti-massage'].includes(p.slug) },
  )
  await r.en((fresh) => ({ options: ((fresh.options ?? []) as { id: string; minutes: number; priceMinor: number }[]).map((o) => ({ id: o.id, minutes: o.minutes, priceMinor: o.priceMinor, label: `${o.minutes} min` })) }))
  procIds[p.slug] = r.id
}
log(`${procedures.length} procedures`)

// ---------- 3. specialists ----------
for (const s of specialists) {
  const photo = s.photo ? await media(`specialists/${s.photo}`, { en: s.name.en, ka: s.name.ka }) : null
  const founder = s.isFounder
  const r = await upsertBySlug(
    'specialists',
    s.slug,
    { name: s.name.ka, role: s.role.ka, highlights: s.highlights.ka, bio: paras(s.bio.ka), cardLines: founder ? founderCard.lines.map((l) => ({ text: l.ka })) : [] },
    { name: s.name.en, role: s.role.en, highlights: s.highlights.en, bio: paras(s.bio.en) },
    {
      sortOrder: s.sortOrder,
      isFounder: founder,
      photo,
      experienceYears: s.experienceYears,
      yearsAtAura: s.yearsAtAura,
      treatments: s.treatments.map((slug) => procIds[slug]).filter(Boolean),
      offersConsultation: s.offersConsultation,
      consultation: s.offersConsultation ? procIds['manual-therapist-consultation'] : null,
      bookable: true,
      credentialsApproved: false,
    },
  )
  await r.en((fresh) => ({ cardLines: founder ? ((fresh.cardLines ?? []) as { id: string }[]).map((row, i) => ({ id: row.id, text: founderCard.lines[i]!.en })) : [] }))
}
log(`${specialists.length} specialists`)

// ---------- 4. policies ----------
for (const [kind, doc, approved] of [
  ['cookies', legal.cookies, true],
  ['booking', legal.booking, false],
] as const) {
  const found = await payload.find({ collection: 'legal-pages', where: { kind: { equals: kind } }, limit: 1, overrideAccess: true, depth: 0, draft: true })
  const shared = { kind, slug: kind, version: doc.version, legalApproved: approved, effectiveFrom: doc.effectiveFrom ? new Date(`${doc.effectiveFrom}T00:00:00Z`).toISOString() : null, translationReady: true, isDemo: false, _status: 'published' }
  const id = found.docs[0]
    ? (await payload.update({ collection: 'legal-pages', id: found.docs[0].id, locale: 'ka', overrideAccess: true, data: { ...shared, title: doc.title.ka, body: lexical(doc.body.ka) } as never })).id
    : (await payload.create({ collection: 'legal-pages', locale: 'ka', overrideAccess: true, data: { ...shared, title: doc.title.ka, body: lexical(doc.body.ka) } as never })).id
  await payload.update({ collection: 'legal-pages', id, locale: 'en', overrideAccess: true, data: { ...shared, title: doc.title.en, body: lexical(doc.body.en) } as never })
}
log('cookie policy + booking/refund policy')

// ---------- 5. business details ----------
await payload.updateGlobal({
  slug: 'site-settings',
  locale: 'ka',
  overrideAccess: true,
  data: { businessName: 'Aura Plus', tagline: 'მასაჟის ხელოვნება, კეთილდღეობის მეცნიერება', streetAddress: 'ირაკლი აბაშიძის ქ. №28', city: 'თბილისი', country: 'GE', phone: '+995 557 167 943', email: 'aurapluscentre@gmail.com', whatsappNumber: '995557167943', instagramUrl: 'https://www.instagram.com/aurapluscentre' },
})
await payload.updateGlobal({ slug: 'site-settings', locale: 'en', overrideAccess: true, data: { businessName: 'Aura Plus', tagline: 'The art of massage, the science of wellbeing', streetAddress: '28 Irakli Abashidze St.', city: 'Tbilisi' } })

const giftEn = await media('gift-cards/regular-en.jpg', { en: 'Aura Plus gift card design', ka: 'Aura Plus სასაჩუქრე ბარათის დიზაინი' })
const giftKa = await media('gift-cards/regular-ka.jpg', { en: 'Aura Plus gift card design (Georgian)', ka: 'Aura Plus სასაჩუქრე ბარათის დიზაინი' })
const xmasEn = await media('gift-cards/christmas-en.jpg', { en: 'Aura Plus Christmas gift card design', ka: 'Aura Plus საშობაო სასაჩუქრე ბარათი' })
const xmasKa = await media('gift-cards/christmas-ka.jpg', { en: 'Aura Plus Christmas gift card design (Georgian)', ka: 'Aura Plus საშობაო სასაჩუქრე ბარათი' })
await payload.updateGlobal({
  slug: 'gift-card-settings',
  locale: 'en',
  overrideAccess: true,
  data: {
    checkoutEnabled: true,
    methods: ['bank_transfer', 'visa', 'mastercard', 'amex'],
    amexFee: { enabled: false, basisPoints: 300 },
    invoiceTrigger: 'on_payment',
    validityMonths: 3,
    cardDesign: giftEn,
    seasonalDesign: xmasEn,
    bank: { bankName: 'Bank of Georgia', accountHolder: 'Individual Entrepreneur Aura Plus', iban: 'GE81BG0000000613646960' },
    invoice: { legalName: 'Individual Entrepreneur Aura Plus', address: '28 Irakli Abashidze St., Tbilisi, Georgia' },
  } as never,
})
await payload.updateGlobal({
  slug: 'gift-card-settings',
  locale: 'ka',
  overrideAccess: true,
  data: { cardDesign: giftKa, seasonalDesign: xmasKa, bank: { bankName: 'საქართველოს ბანკი', accountHolder: 'ინდ. მეწარმე აურა პლიუსი', iban: 'GE81BG0000000613646960' }, invoice: { address: 'ირაკლი აბაშიძის ქ. №28, თბილისი' } } as never,
})
log('contact, bank and gift card settings')

// ---------- 6. about page: founder ----------
const rus = await payload.find({ collection: 'specialists', where: { slug: { equals: 'rusudan-mermanishvili' } }, limit: 1, overrideAccess: true, depth: 0 })
if (rus.docs[0]) {
  await payload.updateGlobal({
    slug: 'about-page',
    locale: 'en',
    overrideAccess: true,
    data: { founder: rus.docs[0].id, associationApproved: true, associationStatement: 'Founded in 2006 by Rusudan Mermanishvili, general practitioner and, since 2014, President of the Georgian Massage and Preventive Medicine Association.' } as never,
  }).catch((e) => log('about page not updated:', (e as Error).message))
  await payload.updateGlobal({
    slug: 'about-page',
    locale: 'ka',
    overrideAccess: true,
    data: { associationStatement: 'Aura Plus 2006 წელს დააარსა რუსუდან მერმანიშვილმა — ზოგადი პროფილის ექიმმა, 2014 წლიდან საქართველოს მასაჟისა და პრევენციული მედიცინის ასოციაციის პრეზიდენტმა.' } as never,
  }).catch(() => {})
}

log('done')
process.exit(0)
