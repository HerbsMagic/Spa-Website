// Rule-based "Find your aura". Preferences only: no symptoms, no diagnosis,
// no outcome promises. Answers stay in memory and are never sent anywhere.

export type FinderAnswers = { time?: 'short' | 'mid' | 'long'; feel?: 'deep' | 'gentle' | 'restore' | 'face'; setting?: 'me' | 'gift' }

export type FinderItem = { id: number; minutes: number[]; experience: string[]; featured: boolean; sortOrder: number }

const fitsTime = (mins: number[], t?: FinderAnswers['time']) => {
  if (!t) return true
  if (t === 'short') return mins.some((m) => m < 50)
  if (t === 'mid') return mins.some((m) => m >= 50 && m <= 75)
  return mins.some((m) => m > 75)
}

export function recommend(items: FinderItem[], a: FinderAnswers, limit = 3): { ids: number[]; exact: boolean } {
  const scored = items
    .map((i) => {
      let score = 0
      const timeOk = fitsTime(i.minutes, a.time)
      const feelOk = !a.feel || i.experience.includes(a.feel)
      if (timeOk) score += 2
      if (feelOk) score += 3
      if (i.featured) score += 0.5
      return { i, score, both: timeOk && feelOk }
    })
    .sort((x, y) => y.score - x.score || x.i.sortOrder - y.i.sortOrder)
  const exact = scored.filter((s) => s.both)
  if (exact.length) return { ids: exact.slice(0, limit).map((s) => s.i.id), exact: true }
  const fallback = [...items].sort((x, y) => Number(y.featured) - Number(x.featured) || x.sortOrder - y.sortOrder)
  return { ids: fallback.slice(0, limit).map((i) => i.id), exact: false }
}
