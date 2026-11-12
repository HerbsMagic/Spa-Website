import { describe, expect, it } from 'vitest'
import { MAX_INVOICE_LINES, invoiceTotalMinor, lineTotalMinor, validateLines, type LineRowInput } from '@/lib/invoice-lines'

const blank: LineRowInput = { description: '', quantity: '', unitMinor: '' }

function totalOf(rows: LineRowInput[]): number {
  const r = validateLines(rows)
  if (!r.ok) throw new Error(JSON.stringify(r.errors))
  return invoiceTotalMinor(r.lines)
}

describe('invoice line items (client acceptance scenarios)', () => {
  it('1. one service', () => {
    const r = validateLines([{ description: 'Classical Massage', quantity: 1, unitMinor: 10000 }, blank, blank, blank, blank])
    expect(r).toEqual({ ok: true, lines: [{ description: 'Classical Massage', quantity: 1, unitMinor: 10000 }] })
    expect(totalOf([{ description: 'Classical Massage', quantity: 1, unitMinor: 10000 }])).toBe(10000)
  })

  it('2. two services', () => {
    expect(
      totalOf([
        { description: 'Consultation', quantity: 1, unitMinor: 8000 },
        { description: 'Classical Massage', quantity: 1, unitMinor: 10000 },
      ]),
    ).toBe(18000)
  })

  it('3. five different services (the note’s worked example: 620 GEL)', () => {
    const rows = [
      { description: 'Classical Massage', quantity: 1, unitMinor: 10000 },
      { description: 'Consultation', quantity: 1, unitMinor: 8000 },
      { description: 'Anti-cellulite Massage', quantity: 2, unitMinor: 12000 },
      { description: 'Relaxation Massage', quantity: 1, unitMinor: 9000 },
      { description: 'Healing Massage', quantity: 1, unitMinor: 11000 },
    ]
    const r = validateLines(rows)
    expect(r.ok && r.lines.length).toBe(MAX_INVOICE_LINES)
    expect(totalOf(rows)).toBe(62000)
  })

  it('4. multiple quantities of the same service', () => {
    expect(lineTotalMinor({ description: 'Anti-cellulite Massage', quantity: 2, unitMinor: 12000 })).toBe(24000)
    expect(totalOf([{ description: 'Anti-cellulite Massage', quantity: '3', unitMinor: '12050' }])).toBe(36150)
  })

  it('5. changing a unit price recalculates line and invoice totals', () => {
    const rows: LineRowInput[] = [
      { description: 'Consultation', quantity: 1, unitMinor: 8000 },
      { description: 'Relaxation Massage', quantity: 2, unitMinor: 9000 },
    ]
    expect(totalOf(rows)).toBe(26000)
    rows[1] = { ...rows[1], unitMinor: 9550 }
    expect(totalOf(rows)).toBe(27100)
  })

  it('6. removing an entered service (row cleared) drops it from the total', () => {
    const rows: LineRowInput[] = [
      { description: 'Consultation', quantity: 1, unitMinor: 8000 },
      { description: 'Healing Massage', quantity: 1, unitMinor: 11000 },
      { description: 'Relaxation Massage', quantity: 1, unitMinor: 9000 },
    ]
    expect(totalOf(rows)).toBe(28000)
    rows[1] = { description: '  ', quantity: null, unitMinor: undefined }
    const r = validateLines(rows)
    expect(r.ok && r.lines.map((l) => l.description)).toEqual(['Consultation', 'Relaxation Massage'])
    expect(totalOf(rows)).toBe(17000)
  })

  it('7. unused rows stay blank and do not affect the total', () => {
    expect(totalOf([blank, { description: 'Consultation', quantity: 1, unitMinor: 8000 }, {}, blank, { description: null }])).toBe(8000)
    expect(validateLines([blank, blank, blank, blank, blank])).toEqual({ ok: true, lines: [] })
    expect(invoiceTotalMinor([])).toBe(0)
  })
})

describe('invoice line validation', () => {
  it('flags a partial row and blocks generation (no misleading total)', () => {
    const r = validateLines([
      { description: 'Consultation', quantity: 1, unitMinor: 8000 },
      blank,
      { description: 'Classical Massage', quantity: '', unitMinor: 10000 },
      { description: '', quantity: 2, unitMinor: '' },
    ])
    expect(r.ok).toBe(false)
    if (r.ok) return
    expect(r.errors).toEqual([
      { row: 3, field: 'quantity', code: 'required' },
      { row: 4, field: 'description', code: 'required' },
      { row: 4, field: 'unitMinor', code: 'required' },
    ])
  })

  it('accepts numeric values only', () => {
    const r = validateLines([
      { description: 'A', quantity: 'two', unitMinor: 100 },
      { description: 'B', quantity: 1.5, unitMinor: 100 },
      { description: 'C', quantity: 1, unitMinor: '12.50' },
      { description: 'D', quantity: 1, unitMinor: Number.NaN },
    ])
    expect(r.ok).toBe(false)
    if (r.ok) return
    expect(r.errors).toEqual([
      { row: 1, field: 'quantity', code: 'not_number' },
      { row: 2, field: 'quantity', code: 'not_number' },
      { row: 3, field: 'unitMinor', code: 'not_number' },
      { row: 4, field: 'unitMinor', code: 'not_number' },
    ])
  })

  it('enforces quantity 1–99 and a non-negative unit price', () => {
    const r = validateLines([
      { description: 'A', quantity: 0, unitMinor: 100 },
      { description: 'B', quantity: '100', unitMinor: 100 },
      { description: 'C', quantity: 1, unitMinor: -1 },
      { description: 'D', quantity: 99, unitMinor: 0 },
    ])
    expect(r.ok).toBe(false)
    if (r.ok) return
    expect(r.errors).toEqual([
      { row: 1, field: 'quantity', code: 'not_positive' },
      { row: 2, field: 'quantity', code: 'not_positive' },
      { row: 3, field: 'unitMinor', code: 'not_positive' },
    ])
    expect(validateLines([{ description: 'D', quantity: 99, unitMinor: 0 }]).ok).toBe(true)
  })

  it('rejects more than five populated rows, ignoring blank ones', () => {
    const svc = (n: number): LineRowInput => ({ description: `Service ${n}`, quantity: 1, unitMinor: 1000 })
    expect(validateLines([svc(1), blank, svc(2), svc(3), blank, svc(4), svc(5)]).ok).toBe(true)
    const r = validateLines([svc(1), svc(2), svc(3), svc(4), svc(5), blank, svc(6), svc(7)])
    expect(r.ok).toBe(false)
    if (r.ok) return
    expect(r.errors).toEqual([
      { row: 7, field: 'description', code: 'too_many' },
      { row: 8, field: 'description', code: 'too_many' },
    ])
  })

  it('trims descriptions and keeps integer arithmetic exact', () => {
    const r = validateLines([{ description: '  Consultation  ', quantity: ' 3 ', unitMinor: ' 3333 ' }])
    expect(r).toEqual({ ok: true, lines: [{ description: 'Consultation', quantity: 3, unitMinor: 3333 }] })
    expect(totalOf([{ description: 'x', quantity: 3, unitMinor: 3333 }, { description: 'y', quantity: 1, unitMinor: 1 }])).toBe(10000)
  })
})
