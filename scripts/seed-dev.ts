/**
 * DEVELOPMENT FIXTURES ONLY.
 * Creates clearly-marked sample content (isDemo = true) so every page and flow
 * can be exercised locally. Prices, programmes and people here are NOT approved
 * Aura Plus information. Refuses to run in staging/production.
 * Contact details, testimonials, credentials and reviews are intentionally NOT seeded.
 *
 * Run: pnpm seed:dev
 */
import crypto from 'node:crypto'
import { getPayload } from 'payload'
import config from '../src/payload.config'

if (['production', 'staging'].includes(process.env.APP_ENV ?? '')) {
  console.error('seed-dev is development-only.')
  process.exit(1)
}

const rt = (...paras: string[]) => ({
  root: {
    type: 'root',
    format: '',
    indent: 0,
    version: 1,
    direction: 'ltr',
    children: paras.map((text) => ({
      type: 'paragraph',
      format: '',
      indent: 0,
      version: 1,
      direction: 'ltr',
      textFormat: 0,
      children: [{ type: 'text', text, format: 0, style: '', mode: 'normal', detail: 0, version: 1 }],
    })),
  },
})

type L = { ka: string; en: string }

const payload = await getPayload({ config })
const existing = await payload.count({ collection: 'procedures', overrideAccess: true })
if (existing.totalDocs > 0 && !process.argv.includes('--force')) {
  console.log('Content already exists. Re-run with --force to add fixtures anyway.')
  process.exit(0)
}

// ---------- Owner account (dev) ----------
const users = await payload.count({ collection: 'users', overrideAccess: true })
if (users.totalDocs === 0) {
  const password = crypto.randomBytes(12).toString('base64url')
  await payload.create({ collection: 'users', overrideAccess: true, data: { email: 'owner@aura.local', password, name: 'Dev owner', roles: ['owner'] } })
  await payload.create({ collection: 'users', overrideAccess: true, data: { email: 'editor@aura.local', password, name: 'Dev editor', roles: ['editor'] } })
  await payload.create({ collection: 'users', overrideAccess: true, data: { email: 'ops@aura.local', password, name: 'Dev operations', roles: ['operations'] } })
  console.log(`\nDev staff accounts (password for all three): ${password}\n  owner@aura.local  editor@aura.local  ops@aura.local\n`)
}

async function localized<T extends Record<string, unknown>>(
  collection: 'procedure-categories' | 'procedures' | 'programs' | 'specialists' | 'faqs' | 'journal-categories' | 'articles' | 'legal-pages' | 'gift-denominations',
  ka: T,
  en: Partial<Record<keyof T, unknown>>,
  shared: Record<string, unknown> = {},
) {
  const doc = await payload.create({ collection, locale: 'ka', overrideAccess: true, data: { ...shared, ...ka, isDemo: true } as never })
  await payload.update({ collection, id: doc.id, locale: 'en', overrideAccess: true, data: { ...en } as never })
  return doc
}

// ---------- Categories ----------
const cats: Record<string, number> = {}
for (const [key, t, order] of [
  ['massage', { ka: 'მასაჟი', en: 'Massage' }, 1],
  ['body', { ka: 'სხეულის პროცედურები', en: 'Body treatments' }, 2],
  ['face', { ka: 'სახე', en: 'Face' }, 3],
] as [string, L, number][]) {
  const c = await localized('procedure-categories', { title: t.ka, slug: key }, { title: t.en, slug: key }, { sortOrder: order })
  cats[key] = c.id as number
}

// ---------- Procedures ----------
const procDefs: {
  key: string
  cat: string
  exp: string[]
  featured?: boolean
  options: [number, number][]
  title: L
  summary: L
  what: L
  consult: L
}[] = [
  {
    key: 'classic-massage',
    cat: 'massage',
    exp: ['gentle', 'restore'],
    featured: true,
    options: [[30, 6000], [60, 10000], [90, 14000]],
    title: { ka: 'კლასიკური მასაჟი', en: 'Classic massage' },
    summary: { ka: 'მთელი სხეულის მასაჟი ზომიერი წნევით, დაძაბულობის მოსახსნელად და მოდუნებისთვის.', en: 'A full-body massage with moderate pressure to ease tension and help you unwind.' },
    what: { ka: 'სპეციალისტი ჯერ გკითხავთ სასურველ წნევასა და მგრძნობიარე ზონებზე. სეანსი მიმდინარეობს თბილ, მშვიდ ოთახში.', en: 'Your specialist first asks about preferred pressure and any sensitive areas. The session takes place in a warm, quiet room.' },
    consult: { ka: 'თუ ორსულად ხართ, გაქვთ ტრავმა ან ქრონიკული მდგომარეობა, გვითხარით ჯავშნამდე.', en: 'If you are pregnant, injured or have a chronic condition, tell us before booking.' },
  },
  {
    key: 'deep-tissue',
    cat: 'massage',
    exp: ['deep', 'restore'],
    featured: true,
    options: [[60, 12000], [90, 16500]],
    title: { ka: 'ღრმა ქსოვილების მასაჟი', en: 'Deep tissue massage' },
    summary: { ka: 'ფოკუსირებული, ძლიერი წნევის მასაჟი კონკრეტული დაძაბული ზონებისთვის.', en: 'Focused, firm-pressure work on specific areas of tension.' },
    what: { ka: 'სეანსი ფოკუსირდება ზურგზე, კისერსა და მხრებზე ან თქვენ მიერ არჩეულ ზონაზე.', en: 'The session concentrates on the back, neck and shoulders, or the areas you choose.' },
    consult: { ka: 'არ არის რეკომენდებული ახალი ტრავმის, სისხლის გამათხელებლების მიღების ან ზოგიერთი მდგომარეობის დროს — გაიარეთ კონსულტაცია.', en: 'Not advised with recent injury, blood thinners or some conditions — please ask for a consultation first.' },
  },
  {
    key: 'myofascial',
    cat: 'massage',
    exp: ['deep'],
    options: [[50, 11000], [80, 15500]],
    title: { ka: 'მიოფასციური მასაჟი', en: 'Myofascial massage' },
    summary: { ka: 'ნელი, მუდმივი წნევა ფასციის ქსოვილზე მოძრაობის თავისუფლების მხარდასაჭერად.', en: 'Slow, sustained pressure on the fascia to support freedom of movement.' },
    what: { ka: 'ტექნიკა ნელია და ზეთის გარეშე ან მინიმალური ზეთით სრულდება.', en: 'The technique is slow and uses little or no oil.' },
    consult: { ka: 'გვითხარით ნებისმიერი ბოლოდროინდელი ოპერაციის ან ტრავმის შესახებ.', en: 'Tell us about any recent surgery or injury.' },
  },
  {
    key: 'hot-stone',
    cat: 'body',
    exp: ['gentle'],
    featured: true,
    options: [[75, 14000]],
    title: { ka: 'ცხელი ქვებით მასაჟი', en: 'Hot stone massage' },
    summary: { ka: 'მასაჟი გახურებული ბაზალტის ქვებით ღრმა სითბოსა და სიმშვიდისთვის.', en: 'Massage with warmed basalt stones for deep warmth and calm.' },
    what: { ka: 'გლუვი გახურებული ქვები თავსდება სხეულზე და გამოიყენება მასაჟის დროს.', en: 'Smooth warmed stones are placed on the body and used during the massage.' },
    consult: { ka: 'არ არის რეკომენდებული ორსულობის, დიაბეტის ან სითბოს მიმართ მგრძნობელობისას — ჯერ გაგვესაუბრეთ.', en: 'Not advised during pregnancy, with diabetes or heat sensitivity — talk to us first.' },
  },
  {
    key: 'aroma-ritual',
    cat: 'body',
    exp: ['gentle'],
    options: [[60, 11500]],
    title: { ka: 'არომა რიტუალი', en: 'Aroma ritual' },
    summary: { ka: 'ნაზი მასაჟი თქვენ მიერ არჩეული ეთეროვანი ზეთების ნაზავით.', en: 'A gentle massage with a blend of essential oils you choose.' },
    what: { ka: 'დაიწყეთ ზეთის არჩევით, შემდეგ მიჰყევით ნელ, რიტმულ მასაჟს.', en: 'Begin by choosing an oil blend, followed by a slow, rhythmic massage.' },
    consult: { ka: 'გვითხარით ალერგიების შესახებ. ორსულობისას ზოგიერთი ზეთი არ გამოიყენება.', en: 'Tell us about allergies. Some oils are not used during pregnancy.' },
  },
  {
    key: 'facial-care',
    cat: 'face',
    exp: ['face', 'gentle'],
    featured: true,
    options: [[45, 9000], [70, 13000]],
    title: { ka: 'სახის მოვლა', en: 'Facial care' },
    summary: { ka: 'წმენდა, ნაზი მასაჟი და დატენიანება თქვენი კანის ტიპის მიხედვით.', en: 'Cleansing, gentle massage and hydration matched to your skin type.' },
    what: { ka: 'სპეციალისტი შეაფასებს კანს და შეარჩევს პროდუქტებს.', en: 'Your specialist looks at your skin and chooses suitable products.' },
    consult: { ka: 'გვითხარით კანის მდგომარეობისა და ბოლოდროინდელი პროცედურების შესახებ.', en: 'Tell us about skin conditions and recent treatments.' },
  },
]

const procIds: Record<string, number> = {}
let order = 1
for (const p of procDefs) {
  const shared = {
    category: cats[p.cat],
    experience: p.exp,
    featured: Boolean(p.featured),
    sortOrder: order++,
    currency: 'GEL',
    _status: 'published',
  }
  const doc = await payload.create({
    collection: 'procedures',
    locale: 'ka',
    overrideAccess: true,
    data: {
      ...shared,
      title: p.title.ka,
      slug: p.key,
      summary: p.summary.ka,
      whatHappens: rt(p.what.ka),
      consultation: rt(p.consult.ka),
      options: p.options.map(([minutes, priceMinor]) => ({ minutes, priceMinor, label: `${minutes} წთ` })),
      translationReady: true,
      isDemo: true,
    } as never,
  })
  const fresh = await payload.findByID({ collection: 'procedures', id: doc.id, locale: 'ka', overrideAccess: true, depth: 0 })
  await payload.update({
    collection: 'procedures',
    id: doc.id,
    locale: 'en',
    overrideAccess: true,
    data: {
      title: p.title.en,
      slug: p.key,
      summary: p.summary.en,
      whatHappens: rt(p.what.en),
      consultation: rt(p.consult.en),
      options: (fresh.options ?? []).map((o) => ({ id: o.id, minutes: o.minutes, priceMinor: o.priceMinor, label: `${o.minutes} min` })),
      translationReady: true,
      _status: 'published',
    } as never,
  })
  procIds[p.key] = doc.id as number
}
for (const [a, b] of [['classic-massage', 'deep-tissue'], ['deep-tissue', 'myofascial'], ['hot-stone', 'aroma-ritual']]) {
  await payload.update({ collection: 'procedures', id: procIds[a]!, overrideAccess: true, data: { related: [procIds[b]!], _status: 'published' } as never })
}

// ---------- Specialists (sample people, no credentials) ----------
const specIds: number[] = []
for (const [i, s] of (
  [
    [{ ka: 'ნინო (სანიმუშო)', en: 'Nino (sample)' }, { ka: 'მასაჟის სპეციალისტი', en: 'Massage specialist' }, { ka: 'სანიმუშო პროფილი ტესტირებისთვის.', en: 'Sample profile for testing.' }, true],
    [{ ka: 'გიორგი (სანიმუშო)', en: 'Giorgi (sample)' }, { ka: 'მიოფასციური თერაპია', en: 'Myofascial therapy' }, { ka: 'სანიმუშო პროფილი ტესტირებისთვის.', en: 'Sample profile for testing.' }, false],
    [{ ka: 'ანა (სანიმუშო)', en: 'Ana (sample)' }, { ka: 'სახის მოვლა', en: 'Facial care' }, { ka: 'სანიმუშო პროფილი ტესტირებისთვის.', en: 'Sample profile for testing.' }, false],
  ] as [L, L, L, boolean][]
).entries()) {
  const [name, role, bio, founder] = s
  const slug = ['nino-sample', 'giorgi-sample', 'ana-sample'][i]!
  const d = await localized('specialists', { name: name.ka, role: role.ka, shortBio: bio.ka, slug, translationReady: true }, { name: name.en, role: role.en, shortBio: bio.en, slug, translationReady: true }, { sortOrder: i + 1, isFounder: founder, _status: 'published' })
  await payload.update({ collection: 'specialists', id: d.id, overrideAccess: true, data: { _status: 'published' } as never })
  specIds.push(d.id as number)
}
await payload.update({ collection: 'procedures', id: procIds['classic-massage']!, overrideAccess: true, data: { specialists: [specIds[0]!], _status: 'published' } as never })
await payload.update({ collection: 'procedures', id: procIds['myofascial']!, overrideAccess: true, data: { specialists: [specIds[1]!], _status: 'published' } as never })
await payload.update({ collection: 'procedures', id: procIds['facial-care']!, overrideAccess: true, data: { specialists: [specIds[2]!], _status: 'published' } as never })

// ---------- Programs (5, 7 and a 3-day format to prove durations are configurable) ----------
const progDefs: { slug: string; days: number; title: L; pos: L; summary: L; price: number | null; itinerary: [L, L, string[]][] }[] = [
  {
    slug: 'five-day-reset',
    days: 5,
    title: { ka: 'ხუთდღიანი გადატვირთვა', en: 'Five-day reset' },
    pos: { ka: 'ხუთი ნელი დღე, რომლებიც აერთიანებს მასაჟს, სითბოსა და დასვენებას.', en: 'Five unhurried days combining massage, warmth and rest.' },
    summary: { ka: 'სანიმუშო პროგრამა ტესტირებისთვის: ყოველდღიური პროცედურა და რეკომენდაციები სახლისთვის.', en: 'Sample programme for testing: one procedure a day with guidance to take home.' },
    price: 52000,
    itinerary: [
      [{ ka: 'ჩამოსვლა და კონსულტაცია', en: 'Arrival and consultation' }, { ka: 'გაცნობა და კლასიკური მასაჟი.', en: 'Getting to know you, then a classic massage.' }, ['classic-massage']],
      [{ ka: 'სითბო', en: 'Warmth' }, { ka: 'ცხელი ქვებით მასაჟი.', en: 'Hot stone massage.' }, ['hot-stone']],
      [{ ka: 'სიღრმე', en: 'Depth' }, { ka: 'მიოფასციური სეანსი.', en: 'A myofascial session.' }, ['myofascial']],
      [{ ka: 'არომა', en: 'Aroma' }, { ka: 'არომა რიტუალი.', en: 'Aroma ritual.' }, ['aroma-ritual']],
      [{ ka: 'დასრულება', en: 'Closing' }, { ka: 'სახის მოვლა და რჩევები.', en: 'Facial care and take-home guidance.' }, ['facial-care']],
    ],
  },
  {
    slug: 'seven-day-balance',
    days: 7,
    title: { ka: 'შვიდდღიანი ბალანსი', en: 'Seven-day balance' },
    pos: { ka: 'ერთი კვირა რიტმით: პროცედურები, მოძრაობა და დასვენების დღე.', en: 'A week with rhythm: procedures, movement and a rest day.' },
    summary: { ka: 'სანიმუშო შვიდდღიანი პროგრამა ტესტირებისთვის.', en: 'Sample seven-day programme for testing.' },
    price: null,
    itinerary: Array.from({ length: 7 }, (_, i) => [
      { ka: `დღე ${i + 1}`, en: i === 3 ? 'Rest day' : `Day ${i + 1} session` },
      { ka: 'სანიმუშო აღწერა.', en: 'Sample description.' },
      i === 3 ? [] : [procDefs[i % procDefs.length]!.key],
    ]) as [L, L, string[]][],
  },
  {
    slug: 'weekend-pause',
    days: 3,
    title: { ka: 'შაბათ-კვირის პაუზა', en: 'Weekend pause' },
    pos: { ka: 'სამდღიანი ფორმატი ხანმოკლე ვიზიტისთვის.', en: 'A three-day format for a short visit.' },
    summary: { ka: 'სანიმუშო სამდღიანი პროგრამა — ადასტურებს, რომ ხანგრძლივობა კონფიგურირებადია.', en: 'Sample three-day programme — shows that duration is configurable.' },
    price: 29000,
    itinerary: [
      [{ ka: 'დღე 1', en: 'Day 1' }, { ka: 'კლასიკური მასაჟი.', en: 'Classic massage.' }, ['classic-massage']],
      [{ ka: 'დღე 2', en: 'Day 2' }, { ka: 'ცხელი ქვები.', en: 'Hot stones.' }, ['hot-stone']],
      [{ ka: 'დღე 3', en: 'Day 3' }, { ka: 'სახის მოვლა.', en: 'Facial care.' }, ['facial-care']],
    ],
  },
]
for (const [i, p] of progDefs.entries()) {
  const doc = await payload.create({
    collection: 'programs',
    locale: 'ka',
    overrideAccess: true,
    data: {
      title: p.title.ka,
      slug: p.slug,
      positioning: p.pos.ka,
      summary: p.summary.ka,
      durationDays: p.days,
      priceFromMinor: p.price,
      itinerary: p.itinerary.map(([title, desc, procs], d) => ({ day: d + 1, title: title.ka, description: desc.ka, procedures: procs.map((k) => procIds[k]!) })),
      inclusions: [{ item: 'ყოველდღიური პროცედურა' }, { item: 'ჩაი და დასვენების სივრცე' }],
      exclusions: [{ item: 'საცხოვრებელი' }],
      featured: true,
      sortOrder: i + 1,
      translationReady: true,
      isDemo: true,
      specialists: specIds.slice(0, 2),
      _status: 'published',
    } as never,
  })
  const fresh = await payload.findByID({ collection: 'programs', id: doc.id, locale: 'ka', overrideAccess: true, depth: 0 })
  await payload.update({
    collection: 'programs',
    id: doc.id,
    locale: 'en',
    overrideAccess: true,
    data: {
      title: p.title.en,
      slug: p.slug,
      positioning: p.pos.en,
      summary: p.summary.en,
      itinerary: (fresh.itinerary ?? []).map((row, d) => ({ ...row, title: p.itinerary[d]![0].en, description: p.itinerary[d]![1].en })),
      inclusions: (fresh.inclusions ?? []).map((row, j) => ({ ...row, item: ['A procedure every day', 'Tea and a rest space'][j] })),
      exclusions: (fresh.exclusions ?? []).map((row) => ({ ...row, item: 'Accommodation' })),
      translationReady: true,
      _status: 'published',
    } as never,
  })
}

// ---------- FAQs ----------
const faqDefs: [string, L, L][] = [
  ['visit', { ka: 'რა უნდა ვიცოდე პირველ ვიზიტამდე?', en: 'What should I know before my first visit?' }, { ka: 'მოდით 10 წუთით ადრე. გვითხარით ჯანმრთელობის ნებისმიერი მდგომარეობის შესახებ.', en: 'Arrive 10 minutes early. Tell us about any health conditions.' }],
  ['procedures', { ka: 'როგორ ავირჩიო პროცედურა?', en: 'How do I choose a procedure?' }, { ka: 'გამოიყენეთ „იპოვე შენი აურა“ ან მოგვწერეთ — დაგეხმარებით.', en: 'Try "Find your aura" or send us a message and we will help.' }],
  ['gift-cards', { ka: 'როდის მივიღებ სასაჩუქრე ბარათს?', en: 'When will I receive the gift card?' }, { ka: 'ჩვენი გუნდი მოამზადებს ბარათს გადახდის დადასტურების შემდეგ და დაგიკავშირდებათ.', en: 'Our team prepares the card after payment is confirmed and contacts you about delivery.' }],
  ['gift-cards', { ka: 'შეიძლება ბარათი სხვისთვის ვიყიდო?', en: 'Can I buy a card for someone else?' }, { ka: 'დიახ — აირჩიეთ „სხვისთვის“ და მიუთითეთ მიმღების სახელი.', en: 'Yes — choose "For someone else" and add the recipient’s name.' }],
  ['appointments', { ka: 'შემიძლია ონლაინ დაჯავშნა?', en: 'Can I book online?' }, { ka: 'ონლაინ ჯავშანი მალე დაემატება. მანამდე გამოგვიგზავნეთ მოთხოვნა.', en: 'Online booking is coming soon. Until then, send us an enquiry.' }],
  ['general', { ka: 'რა ენებზე ლაპარაკობთ?', en: 'Which languages do you speak?' }, { ka: 'სანიმუშო პასუხი — დააზუსტეთ.', en: 'Sample answer — to be confirmed.' }],
]
for (const [i, [topic, q, a]] of faqDefs.entries()) {
  const d = await localized('faqs', { question: q.ka, answer: rt(a.ka), translationReady: true }, { question: q.en, answer: rt(a.en), translationReady: true }, { topic, sortOrder: i + 1, _status: 'published' })
  await payload.update({ collection: 'faqs', id: d.id, overrideAccess: true, data: { _status: 'published' } as never })
}
const giftFaqs = await payload.find({ collection: 'faqs', where: { topic: { equals: 'gift-cards' } }, overrideAccess: true })
await payload.update({ collection: 'procedures', id: procIds['classic-massage']!, overrideAccess: true, data: { faqs: giftFaqs.docs.slice(0, 1).map((f) => f.id), _status: 'published' } as never })

// ---------- Journal ----------
const jc = await localized('journal-categories', { title: 'თვითმოვლა', slug: 'self-care' }, { title: 'Self-care', slug: 'self-care' }, { sortOrder: 1 })
for (const [i, a] of (
  [
    [{ ka: 'როგორ ავირჩიოთ მასაჟის ტიპი', en: 'How to choose a type of massage' }, { ka: 'მოკლე გზამკვლევი პროცედურის შესარჩევად.', en: 'A short guide to choosing a procedure.' }, 'choosing-a-massage'],
    [{ ka: 'ზურგის დაძაბულობა სამსახურში', en: 'Back tension at work' }, { ka: 'მარტივი ჩვევები ყოველდღიურობისთვის.', en: 'Simple everyday habits.' }, 'back-tension-at-work'],
  ] as [L, L, string][]
).entries()) {
  const d = await localized(
    'articles',
    { title: a[0].ka, excerpt: a[1].ka, body: rt('სანიმუშო სტატია ტესტირებისთვის. ჯანმრთელობასთან დაკავშირებული შინაარსი უნდა გადახედოს კვალიფიციურმა სპეციალისტმა.'), slug: a[2], translationReady: true },
    { title: a[0].en, excerpt: a[1].en, body: rt('Sample article for testing. Health-related content must be reviewed by a qualified professional.'), slug: a[2], translationReady: true },
    { category: jc.id, author: specIds[0], reviewer: specIds[1], publishedAt: new Date(Date.now() - (i + 1) * 864e5 * 6).toISOString(), relatedProcedures: [procIds['classic-massage']], _status: 'published' },
  )
  await payload.update({ collection: 'articles', id: d.id, overrideAccess: true, data: { _status: 'published' } as never })
}

// ---------- Legal drafts ----------
for (const [kind, ka, en] of [
  ['privacy', 'კონფიდენციალურობის პოლიტიკა', 'Privacy policy'],
  ['cookies', 'ქუქი-ფაილების პოლიტიკა', 'Cookie policy'],
  ['terms', 'სასაჩუქრე ბარათის შეძენის პირობები', 'Gift card purchase conditions'],
  ['accessibility', 'ხელმისაწვდომობის განცხადება', 'Accessibility statement'],
] as const) {
  const d = await localized(
    'legal-pages',
    { title: ka, slug: kind, body: rt('პროექტი. საბოლოო ტექსტს ამტკიცებს Aura Plus-ის იურიდიული მრჩეველი (OD-15).'), translationReady: true },
    { title: en, slug: kind, body: rt('Draft. Final wording must be approved by Aura Plus’s legal adviser (OD-15).'), translationReady: true },
    { kind, version: 'draft-1', legalApproved: false, _status: 'published' },
  )
  await payload.update({ collection: 'legal-pages', id: d.id, overrideAccess: true, data: { _status: 'published' } as never })
}

// ---------- Gift card values ----------
for (const [i, amount] of [5000, 10000, 15000, 20000, 30000, 50000].entries()) {
  const g = await payload.create({ collection: 'gift-denominations', locale: 'ka', overrideAccess: true, data: { amountMinor: amount, label: `₾${amount / 100}`, currency: 'GEL', active: true, sortOrder: i } })
  await payload.update({ collection: 'gift-denominations', id: g.id, locale: 'en', overrideAccess: true, data: { label: `₾${amount / 100}` } })
}
await payload.updateGlobal({
  slug: 'gift-card-settings',
  overrideAccess: true,
  data: { checkoutEnabled: true, methods: ['card', 'google_pay'], surcharge: { enabled: false, basisPoints: 0 }, invoice: { prefix: 'AP', formatApproved: false }, termsVersion: 'draft-1' },
})

// ---------- Pages ----------
await payload.updateGlobal({
  slug: 'home-page',
  locale: 'ka',
  overrideAccess: true,
  data: {
    heroHeading: 'მასაჟის ხელოვნება, კეთილდღეობის მეცნიერება',
    heroText: 'პერსონალური პროცედურები და ჰოლისტიკური პროგრამები სხეულისა და გონებისთვის, თბილისის გულში.',
    primaryCta: { label: 'კონსულტაციის მოთხოვნა', href: '/ka/contact#enquiry' },
    secondaryCta: { label: 'პროცედურები და ფასები', href: '/ka/procedures' },
    principles: [
      { title: 'პროფესიონალური მოვლა', text: 'ერთიანი სტანდარტი ყველა სეანსზე.' },
      { title: 'ჰოლისტიკური მიდგომა', text: 'სხეული, რიტმი და დასვენება ერთად.' },
      { title: 'ბუნებრივი ბალანსი', text: 'მშვიდი სივრცე და ნატურალური მასალები.' },
    ],
    aboutHeading: 'ჰოლისტიკური მიდგომა ჯანმრთელობასა და კეთილდღეობაზე',
    aboutText: 'Aura Plus — ჯანმრთელობისა და ველნესის ცენტრი თბილისში. (სანიმუშო ტექსტი — დასამტკიცებელია.)',
    _status: 'published',
  } as never,
})
const homeKa = await payload.findGlobal({ slug: 'home-page', locale: 'ka', overrideAccess: true })
await payload.updateGlobal({
  slug: 'home-page',
  locale: 'en',
  overrideAccess: true,
  data: {
    heroHeading: 'The art of massage, the science of wellbeing',
    heroText: 'Personal treatments and holistic programs for body and mind, in the heart of Tbilisi.',
    primaryCta: { label: 'Request a consultation', href: '/en/contact#enquiry' },
    secondaryCta: { label: 'Procedures & prices', href: '/en/procedures' },
    principles: (homeKa.principles ?? []).map((p, i) => ({ id: p.id, title: ['Professional care', 'A holistic approach', 'Natural balance'][i], text: ['One consistent standard in every session.', 'Body, rhythm and rest, together.', 'A calm space and natural materials.'][i] })),
    aboutHeading: 'A holistic approach to health and wellbeing',
    aboutText: 'Aura Plus is a health and wellness centre in Tbilisi. (Sample text — awaiting approval.)',
    _status: 'published',
  } as never,
})
await payload.updateGlobal({ slug: 'about-page', locale: 'ka', overrideAccess: true, data: { heading: 'ჩვენ შესახებ', intro: 'სანიმუშო ტექსტი — ისტორია, გამოცდილება და სტანდარტები დასამტკიცებელია (OD-03).', founder: specIds[0], _status: 'published' } as never })
await payload.updateGlobal({ slug: 'about-page', locale: 'en', overrideAccess: true, data: { heading: 'About us and our expertise', intro: 'Sample text — history, expertise and standards to be approved (OD-03).', _status: 'published' } as never })
await payload.updateGlobal({ slug: 'corporate-page', locale: 'ka', overrideAccess: true, data: { heading: 'ველნესი თქვენი გუნდისა და პარტნიორებისთვის', intro: 'კორპორატიული ველნეს პროგრამები, სასაჩუქრე ბარათები და პარტნიორობა.', _status: 'published' } as never })
await payload.updateGlobal({ slug: 'corporate-page', locale: 'en', overrideAccess: true, data: { heading: 'Wellness for your team and your partners', intro: 'Corporate wellness programs, gift cards and partnerships.', _status: 'published' } as never })
await payload.updateGlobal({ slug: 'herbaura-page', locale: 'ka', overrideAccess: true, data: { heading: 'Herbaura', intro: 'Aura Plus-ის ახალი ბრენდი მცენარეული საშუალებებით. მალე.', _status: 'published' } as never })
await payload.updateGlobal({ slug: 'herbaura-page', locale: 'en', overrideAccess: true, data: { heading: 'Herbaura', intro: 'A new Aura Plus brand of herbal remedies and related products. Coming soon.', _status: 'published' } as never })
await payload.updateGlobal({ slug: 'site-settings', locale: 'ka', overrideAccess: true, data: { businessName: 'Aura Plus', tagline: 'ჯანმრთელობისა და ველნესის ცენტრი', activeLocales: ['ka', 'en'], whatsappMessage: 'გამარჯობა, მაინტერესებს Aura Plus-ის პროცედურები.' } as never })
await payload.updateGlobal({ slug: 'site-settings', locale: 'en', overrideAccess: true, data: { businessName: 'Aura Plus', tagline: 'Health & Wellness Centre', whatsappMessage: 'Hello, I would like to ask about Aura Plus procedures.' } as never })
await payload.updateGlobal({ slug: 'notification-settings', overrideAccess: true, data: { orderRecipients: [{ email: 'orders@aura.local' }], enquiryRecipients: [{ email: 'hello@aura.local' }], corporateRecipients: [{ email: 'business@aura.local' }], privacyRecipients: [{ email: 'privacy@aura.local' }], alertRecipients: [{ email: 'alerts@aura.local' }] } })

console.log('Development fixtures created (all marked isDemo). Open http://localhost:3000/ka and /admin')
process.exit(0)
