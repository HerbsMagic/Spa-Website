// Invoice line items: pure validation and integer arithmetic (no server imports).
// Amounts are integer minor units (tetri); quantities are whole numbers 1–99.

export const MAX_INVOICE_LINES = 5

const MAX_QUANTITY = 99

export type InvoiceLine = { description: string; quantity: number; unitMinor: number }

export type LineRowInput = {
  description?: string | null
  quantity?: number | string | null
  unitMinor?: number | string | null
}

/**
 * `row` is the 1-based position of the row in the input (blank rows included),
 * so a form can flag exactly the row the user sees.
 * `not_positive` means out of range: quantity outside 1–99, or a negative unit price.
 */
export type LineError = {
  row: number
  field: 'description' | 'quantity' | 'unitMinor'
  code: 'required' | 'not_number' | 'not_positive' | 'too_many'
}

export function lineTotalMinor(l: InvoiceLine): number {
  const total = l.quantity * l.unitMinor
  if (!Number.isSafeInteger(total) || total < 0) throw new Error('Line total is not a safe non-negative integer')
  return total
}

export function invoiceTotalMinor(lines: InvoiceLine[]): number {
  let sum = 0
  for (const l of lines) sum += lineTotalMinor(l)
  if (!Number.isSafeInteger(sum)) throw new Error('Invoice total is not a safe integer')
  return sum
}

function isEmpty(v: unknown): boolean {
  return v === null || v === undefined || (typeof v === 'string' && v.trim() === '')
}

/** Parse an integer from a number or a digit-only string. Returns null when it is not a whole number. */
function parseInteger(v: number | string): number | null {
  if (typeof v === 'number') return Number.isSafeInteger(v) ? v : null
  const s = v.trim()
  if (!/^-?\d+$/.test(s)) return null
  const n = Number(s)
  return Number.isSafeInteger(n) ? n : null
}

/** Blank rows (every field empty) are dropped. Partial rows produce errors. More than 5 populated rows produce a too_many error. */
export function validateLines(
  rows: LineRowInput[],
): { ok: true; lines: InvoiceLine[] } | { ok: false; errors: LineError[] } {
  const errors: LineError[] = []
  const lines: InvoiceLine[] = []
  let populated = 0

  rows.forEach((r, i) => {
    const row = i + 1
    const description = typeof r?.description === 'string' ? r.description.trim() : ''
    const qtyRaw = r?.quantity
    const unitRaw = r?.unitMinor
    if (!description && isEmpty(qtyRaw) && isEmpty(unitRaw)) return // blank row: ignored entirely

    populated++
    if (populated > MAX_INVOICE_LINES) {
      errors.push({ row, field: 'description', code: 'too_many' })
      return
    }

    let ok = true
    if (!description) {
      errors.push({ row, field: 'description', code: 'required' })
      ok = false
    }

    let quantity: number | null = null
    if (isEmpty(qtyRaw)) {
      errors.push({ row, field: 'quantity', code: 'required' })
    } else {
      quantity = parseInteger(qtyRaw as number | string)
      if (quantity === null) errors.push({ row, field: 'quantity', code: 'not_number' })
      else if (quantity < 1 || quantity > MAX_QUANTITY) {
        errors.push({ row, field: 'quantity', code: 'not_positive' })
        quantity = null
      }
    }

    let unitMinor: number | null = null
    if (isEmpty(unitRaw)) {
      errors.push({ row, field: 'unitMinor', code: 'required' })
    } else {
      unitMinor = parseInteger(unitRaw as number | string)
      if (unitMinor === null) errors.push({ row, field: 'unitMinor', code: 'not_number' })
      else if (unitMinor < 0) {
        errors.push({ row, field: 'unitMinor', code: 'not_positive' })
        unitMinor = null
      }
    }

    if (ok && quantity !== null && unitMinor !== null) lines.push({ description, quantity, unitMinor })
  })

  return errors.length ? { ok: false, errors } : { ok: true, lines }
}
