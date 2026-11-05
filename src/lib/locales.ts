// Georgian is the default locale; English is active at launch; Russian is
// configured in the CMS but hidden until an owner activates it in Site settings.

export const ALL_LOCALES = ['ka', 'en', 'ru'] as const
export type Locale = (typeof ALL_LOCALES)[number]
export const DEFAULT_LOCALE: Locale = 'ka'
export const LAUNCH_LOCALES: Locale[] = ['ka', 'en']

export const LOCALE_LABEL: Record<Locale, string> = { ka: 'ქართული', en: 'English', ru: 'Русский' }
export const LOCALE_SHORT: Record<Locale, string> = { ka: 'GE', en: 'EN', ru: 'RU' }
export const HREFLANG: Record<Locale, string> = { ka: 'ka-GE', en: 'en', ru: 'ru' }

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (ALL_LOCALES as readonly string[]).includes(value)
}

/** Public routing only accepts locales that are both known and activated. */
export function isActiveLocale(value: unknown, active: readonly string[]): value is Locale {
  return isLocale(value) && active.includes(value)
}

export function normaliseActiveLocales(input: unknown): Locale[] {
  const list = Array.isArray(input) ? input.filter(isLocale) : []
  const set = new Set<Locale>(list)
  // Georgian and English can never be deactivated at launch (PDF §16).
  set.add('ka')
  set.add('en')
  return ALL_LOCALES.filter((l) => set.has(l))
}

/** Swap the locale prefix of a pathname: /ka/procedures -> /en/procedures */
export function switchLocalePath(pathname: string, to: Locale): string {
  const parts = pathname.split('/')
  if (isLocale(parts[1])) parts[1] = to
  else parts.splice(1, 0, to)
  return parts.join('/') || `/${to}`
}
