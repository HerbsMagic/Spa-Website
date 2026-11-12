/** Illustrative artwork only; uploaded CMS photography always takes precedence. */
const procedures: Record<string, string> = {
  'classical-massage': '/images/treatment.webp',
  'deep-tissue-massage': '/images/deep-tissue.webp',
  'myofascial-massage': '/images/myofascial.webp',
  'upper-body-myofascial-massage': '/images/myofascial.webp',
  'targeted-myofascial-sculpting': '/images/myofascial.webp',
  'hot-river-stone-four-hands-massage': '/images/hot-stone.webp',
  'sultan-four-hands-massage': '/images/aroma-ritual.webp',
  'modelling-four-hands-massage': '/centre/centre-2.jpg',
  'targeted-zone-four-hands-massage': '/centre/centre-2.jpg',
  'peeling-four-hands-massage': '/centre/centre-2.jpg',
  'back-massage': '/centre/centre-3.jpg',
  'therapeutic-massage-kinesiotherapy': '/centre/centre-3.jpg',
  'physician-consultation': '/centre/treatment-room.jpg',
  'nutritionist-consultation': '/centre/interior-2.jpg',
  'manual-therapist-consultation': '/centre/treatment-room.jpg',
}
const categories: Record<string, string> = {
  facial: '/images/facial.webp',
  'lymphatic-myofascial': '/images/myofascial.webp',
  consultations: '/centre/treatment-room.jpg',
  'therapeutic-paediatric': '/centre/centre-1.jpg',
  'body-massage': '/images/aroma-ritual.webp',
}

export function procedureArtwork(category?: string | null, slug?: string | null) {
  if (slug && procedures[slug]) return procedures[slug]
  if (category && categories[category]) return categories[category]
  return '/images/treatment.webp'
}

export function programArtwork(slug: string) {
  const programs: Record<string, string> = {
    'five-day-reset': 'five-day-reset',
    'seven-day-balance': 'seven-day-balance',
    'weekend-pause': 'weekend-pause',
  }
  return `/images/${programs[slug] ?? 'five-day-reset'}.webp`
}

export function articleArtwork(slug: string) {
  return slug === 'back-tension-at-work' ? '/images/journal-rest.webp' : '/images/journal-visit.webp'
}

export function pageArtwork(path: string) {
  const [, section, slug] = path.split('/')
  if (section === 'procedures' && slug) return procedureArtwork(null, slug)
  if (section === 'programs') return programArtwork(slug ?? '')
  if (section === 'journal') return articleArtwork(slug ?? '')
  if (section === 'business') return '/images/business-wellness.webp'
  if (section === 'about') return '/images/about-studio.webp'
  if (section === 'herbaura') return '/images/botanical.webp'
  if (section === 'gift-cards') return '/images/gift.webp'
  return '/images/sanctuary.webp'
}
