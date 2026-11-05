import { describe, expect, it } from 'vitest'
import { assertMinor, decimalStringToMinor, formatMoney, minorToDecimalString, surchargeMinor, totalMinor } from '@/lib/money'

describe('money (integer minor units)', () => {
  it('rejects floats, negatives and unsafe values', () => {
    expect(() => assertMinor(10.5)).toThrow()
    expect(() => assertMinor(-1)).toThrow()
    expect(() => assertMinor(Number.MAX_SAFE_INTEGER + 1)).toThrow()
    expect(assertMinor(0)).toBe(0)
  })
  it('computes surcharge in basis points with half-up rounding', () => {
    expect(surchargeMinor(10000, 250)).toBe(250) // 2.5% of GEL 100
    expect(surchargeMinor(999, 150)).toBe(15) // 14.985 -> 15
    expect(surchargeMinor(1, 999)).toBe(0)
    expect(() => surchargeMinor(100, 1001)).toThrow()
    expect(() => surchargeMinor(100, 1.5)).toThrow()
  })
  it('adds totals exactly', () => {
    expect(totalMinor(10000, 250)).toBe(10250)
    expect(totalMinor(10, 20)).toBe(30)
  })
  it('round-trips provider decimal strings without floats', () => {
    expect(minorToDecimalString(15050)).toBe('150.50')
    expect(minorToDecimalString(5)).toBe('0.05')
    expect(decimalStringToMinor('150.5')).toBe(15050)
    expect(decimalStringToMinor('150.50')).toBe(15050)
    expect(decimalStringToMinor('7')).toBe(700)
    expect(() => decimalStringToMinor('1.234')).toThrow()
    expect(() => decimalStringToMinor('-1')).toThrow()
  })
  it('formats deterministically per locale', () => {
    expect(formatMoney(12000, 'GEL', 'en')).toBe('₾120')
    expect(formatMoney(123450, 'GEL', 'en')).toBe('₾1,234.50')
    expect(formatMoney(123450, 'GEL', 'ka')).toBe('1 234,50 ₾')
  })
})
