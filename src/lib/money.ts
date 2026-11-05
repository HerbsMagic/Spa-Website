// Money is always an integer count of minor units (tetri for GEL).
// Never use floating point for amounts that are charged or invoiced.

export type CurrencyCode = 'GEL' | 'USD' | 'EUR'

export const MINOR_UNITS: Record<CurrencyCode, number> = { GEL: 100, USD: 100, EUR: 100 }

export function assertMinor(value: unknown, field = 'amount'): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0) {
    throw new Error(`${field} must be a non-negative integer in minor units`)
  }
  return value
}

/**
 * Surcharge in basis points (1 bp = 0.01%). Rounds half up to the nearest
 * minor unit using integer arithmetic only.
 */
export function surchargeMinor(baseMinor: number, basisPoints: number): number {
  assertMinor(baseMinor, 'base')
  if (!Number.isInteger(basisPoints) || basisPoints < 0 || basisPoints > 1000) {
    throw new Error('surcharge basis points must be an integer between 0 and 1000')
  }
  return Math.floor((baseMinor * basisPoints + 5000) / 10000)
}

export function totalMinor(baseMinor: number, feeMinor: number): number {
  return assertMinor(baseMinor) + assertMinor(feeMinor)
}

/** Decimal string for provider APIs, e.g. 15050 -> "150.50". */
export function minorToDecimalString(minor: number, currency: CurrencyCode = 'GEL'): string {
  assertMinor(minor)
  const unit = MINOR_UNITS[currency]
  const whole = Math.floor(minor / unit)
  const frac = String(minor % unit).padStart(2, '0')
  return `${whole}.${frac}`
}

/** Parse a provider decimal string ("150.5", "150.50") into minor units without floats. */
export function decimalStringToMinor(value: string | number): number {
  const s = String(value).trim()
  if (!/^\d+(\.\d{1,2})?$/.test(s)) throw new Error(`Invalid decimal amount: ${s}`)
  const [whole, frac = ''] = s.split('.')
  return Number(whole) * 100 + Number(frac.padEnd(2, '0'))
}

const SYMBOL: Record<CurrencyCode, string> = { GEL: '₾', USD: '$', EUR: '€' }

/**
 * Deterministic money formatting (identical in Node and every browser — Intl's
 * GEL output differs between ICU builds and caused hydration mismatches).
 * ka/ru: "1 200,50 ₾"   en: "₾1,200.50"
 */
export function formatMoney(minor: number, currency: CurrencyCode = 'GEL', locale = 'en'): string {
  const unit = MINOR_UNITS[currency]
  const neg = minor < 0
  const abs = Math.abs(minor)
  const whole = String(Math.floor(abs / unit))
  const frac = abs % unit
  const en = locale === 'en'
  const group = en ? ',' : ' '
  const dec = en ? '.' : ','
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, group)
  const num = frac ? `${grouped}${dec}${String(frac).padStart(2, '0')}` : grouped
  const sym = SYMBOL[currency]
  return `${neg ? '-' : ''}${en ? `${sym}${num}` : `${num} ${sym}`}`
}
