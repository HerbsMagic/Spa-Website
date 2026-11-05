import { describe, expect, it } from 'vitest'
import { isActiveLocale, normaliseActiveLocales, switchLocalePath } from '@/lib/locales'
import { recommend } from '@/lib/finder'
import { hashToken, orderReference, randomToken, safeEqualHex } from '@/lib/tokens'
import { safeExternalUrl, telHref, whatsappHref } from '@/lib/contact'
import { scriptRuns } from '@/server/invoice/pdf'
import { formatHoursShort, hoursByDay } from '@/lib/hours'
import { plural, tpl } from '@/i18n/dictionaries'

describe('locales', () => {
  it('keeps Russian hidden unless activated; ka/en always on', () => {
    expect(normaliseActiveLocales([])).toEqual(['ka', 'en'])
    expect(normaliseActiveLocales(['ru'])).toEqual(['ka', 'en', 'ru'])
    expect(isActiveLocale('ru', ['ka', 'en'])).toBe(false)
    expect(isActiveLocale('xx', ['ka', 'en'])).toBe(false)
  })
  it('switches locale prefixes', () => {
    expect(switchLocalePath('/ka/procedures/x', 'en')).toBe('/en/procedures/x')
    expect(switchLocalePath('/ka', 'en')).toBe('/en')
  })
})

describe('Find your aura', () => {
  const items = [
    { id: 1, minutes: [30, 60], experience: ['gentle'], featured: false, sortOrder: 2 },
    { id: 2, minutes: [90], experience: ['deep'], featured: true, sortOrder: 1 },
    { id: 3, minutes: [45], experience: ['face'], featured: false, sortOrder: 3 },
  ]
  it('matches time and preference', () => {
    expect(recommend(items, { time: 'long', feel: 'deep' })).toEqual({ ids: [2], exact: true })
    expect(recommend(items, { time: 'short', feel: 'face' }).ids[0]).toBe(3)
  })
  it('falls back to featured items when nothing matches', () => {
    const r = recommend(items, { time: 'long', feel: 'face' })
    expect(r.exact).toBe(false)
    expect(r.ids[0]).toBe(2)
  })
})

describe('tokens', () => {
  it('produces high-entropy tokens and comparable hashes', () => {
    const a = randomToken()
    expect(a.length).toBeGreaterThanOrEqual(43)
    expect(a).not.toBe(randomToken())
    expect(safeEqualHex(hashToken(a), hashToken(a))).toBe(true)
    expect(safeEqualHex(hashToken(a), hashToken('x'))).toBe(false)
    expect(orderReference()).toMatch(/^AP-\d{6}-[A-Z2-9]{6}$/)
  })
})

describe('contact links', () => {
  it('builds WhatsApp links that always include the website URL', () => {
    const href = whatsappHref('+995 555 12 34 56', 'Hello', '/en/contact')!
    expect(href.startsWith('https://wa.me/995555123456?text=')).toBe(true)
    expect(decodeURIComponent(href)).toContain('https://www.auraplus.ge/en/contact')
    expect(whatsappHref('', 'Hi')).toBeNull()
  })
  it('rejects non-https external links and bad phones', () => {
    expect(safeExternalUrl('javascript:alert(1)')).toBeNull()
    expect(safeExternalUrl('http://example.com')).toBeNull()
    expect(safeExternalUrl('https://example.com')).toBe('https://example.com/')
    expect(telHref('12')).toBeNull()
  })
})

describe('invoice script runs', () => {
  it('splits Georgian and Latin text so each uses a font with the glyphs', () => {
    const runs = scriptRuns('Aura Plus სასაჩუქრე ბარათი 100')
    expect(runs.map((r) => r.georgian)).toEqual([false, true])
    expect(runs.map((r) => r.text).join('')).toBe('Aura Plus სასაჩუქრე ბარათი 100')
  })
})

describe('hours and templates', () => {
  it('formats opening hours', () => {
    const rows = [{ days: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'], opens: '09:00', closes: '20:00' }]
    expect(formatHoursShort(rows as never, 'en')).toBe('Mon–Sat 09:00–20:00')
    expect(hoursByDay(rows as never).Su).toBeNull()
  })
  it('fills dictionary templates', () => {
    expect(tpl('Question {a} of {b}', { a: 1, b: 3 })).toBe('Question 1 of 3')
    expect(plural(1, '1 day', '{n} days')).toBe('1 day')
    expect(plural(5, '1 day', '{n} days')).toBe('5 days')
  })
})
