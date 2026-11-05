// Opening hours are stored as Tbilisi local times (HH:MM) per day group.

export const DAY_ORDER = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'] as const
export type Day = (typeof DAY_ORDER)[number]
export type HoursRow = { days?: Day[] | null; opens: string; closes: string }

const SHORT: Record<string, Record<Day, string>> = {
  en: { Mo: 'Mon', Tu: 'Tue', We: 'Wed', Th: 'Thu', Fr: 'Fri', Sa: 'Sat', Su: 'Sun' },
  ka: { Mo: 'ორშ', Tu: 'სამ', We: 'ოთხ', Th: 'ხუთ', Fr: 'პარ', Sa: 'შაბ', Su: 'კვ' },
}

function range(days: Day[], locale: string) {
  const names = SHORT[locale] ?? SHORT.en!
  const idx = days.map((d) => DAY_ORDER.indexOf(d)).sort((a, b) => a - b)
  const contiguous = idx.every((v, i) => i === 0 || v === idx[i - 1]! + 1)
  if (contiguous && idx.length > 2) return `${names[DAY_ORDER[idx[0]!]]}–${names[DAY_ORDER[idx[idx.length - 1]!]]}`
  return idx.map((i) => names[DAY_ORDER[i]!]).join(', ')
}

export function formatHoursShort(rows: HoursRow[] | null | undefined, locale: string): string | null {
  if (!rows?.length) return null
  return rows
    .filter((r) => r.days?.length)
    .map((r) => `${range(r.days!, locale)} ${r.opens}–${r.closes}`)
    .join(' · ')
}

/** Expand to one row per weekday for the contact page table and Schema.org. */
export function hoursByDay(rows: HoursRow[] | null | undefined): Record<Day, { opens: string; closes: string } | null> {
  const out = Object.fromEntries(DAY_ORDER.map((d) => [d, null])) as Record<Day, { opens: string; closes: string } | null>
  for (const r of rows ?? []) for (const d of r.days ?? []) out[d] = { opens: r.opens, closes: r.closes }
  return out
}

const SCHEMA_DAY: Record<Day, string> = { Mo: 'Monday', Tu: 'Tuesday', We: 'Wednesday', Th: 'Thursday', Fr: 'Friday', Sa: 'Saturday', Su: 'Sunday' }
export function hoursSchema(rows: HoursRow[] | null | undefined) {
  return (rows ?? [])
    .filter((r) => r.days?.length)
    .map((r) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: r.days!.map((d) => `https://schema.org/${SCHEMA_DAY[d]}`), opens: r.opens, closes: r.closes }))
}
