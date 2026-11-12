import PDFDocument from 'pdfkit'
import fs from 'node:fs'
import path from 'node:path'
import { MINOR_UNITS, type CurrencyCode } from '@/lib/money'
import { MAX_INVOICE_LINES, invoiceTotalMinor, lineTotalMinor, validateLines, type InvoiceLine } from '@/lib/invoice-lines'

/**
 * Immutable data an invoice PDF is rendered from (stored on the invoice record).
 * Version 1 snapshots have no `lines` and render as a single gift-card line
 * using `valueMinor`; version 2 snapshots carry up to five `lines`.
 */
export type InvoiceSnapshot = {
  version?: 2
  number: string
  issuedAt: string // ISO instant
  orderReference: string
  locale: 'ka' | 'en' | 'ru'
  currency: CurrencyCode
  valueMinor: number
  /** When present these are the rows (max 5); otherwise one gift-card line of `valueMinor`. */
  lines?: InvoiceLine[]
  surchargeMinor: number
  surchargeLabel?: string | null
  totalMinor: number
  customerType?: 'individual' | 'company'
  purchaser: { name: string; email: string; phone?: string | null }
  company?: { legalName: string; idNumber?: string | null; address?: string | null; contactPerson?: string | null } | null
  recipient?: { name?: string | null; email?: string | null } | null
  seller: {
    name: string
    legalName?: string | null
    companyId?: string | null
    vatNumber?: string | null
    vatNote?: string | null
    address?: string | null
    email?: string | null
    phone?: string | null
    bankName?: string | null
    iban?: string | null
  }
  /** 'bank_transfer' | 'visa' | 'mastercard' | 'amex' | 'card' ... */
  paymentMethod?: string | null
  /** e.g. "Paid — verified 12 Nov 2026" or "Awaiting bank transfer" */
  paymentStatusLabel?: string | null
  paymentInstructions: string
  footerNote?: string | null
  formatApproved: boolean
  isTest: boolean
}

const FONT_DIR = path.resolve(process.cwd(), 'assets/fonts')
const LATIN = path.join(FONT_DIR, 'NotoSans.ttf')
const GEORGIAN = path.join(FONT_DIR, 'NotoSansGeorgian.ttf')
const LOGO = path.resolve(process.cwd(), 'content/client/brand/aura-plus-logo.png')

// Palette sampled from the client's approved invoice design.
const NAVY = '#0F1A2B'
const GREEN = '#0F402C'
const TEXT = '#333333'
const MUTED = '#6E6A66'
const COPPER = '#B26A22'
const GOLD_LINE = '#C9A063'
const BEIGE_HEAD = '#F1E7DC'
const BEIGE_TOTAL = '#F4E9E0'
const META_BG = '#F6EFEA'
const META_SEP = '#E3D8CD'
const BANK_BG = '#F1F2EA'
const BORDER = '#E6DCD3'
const DIVIDER = '#D3C4BB'
const LEAF = '#4A6B2A'
const LEAF_DARK = '#2F4A17'

const L = {
  en: {
    invoice: 'INVOICE',
    number: 'Invoice No.:',
    date: 'Issue Date:',
    order: 'Order Ref.:',
    billTo: 'Bill To:',
    idNumber: 'ID number',
    contact: 'Contact person',
    recipient: 'Gift recipient:',
    no: 'No.',
    item: 'Description',
    qty: 'Quantity',
    unit: 'Unit Price',
    amount: 'Amount',
    total: 'Total',
    giftCard: 'Aura Plus Gift Card',
    giftSub: 'Health & Wellness Procedures',
    fee: 'Processing fee',
    bankTitle: 'Payment must be made via bank transfer to:',
    bank: 'Bank',
    beneficiary: 'Beneficiary',
    reference: (inv: string, ord: string) => `Please quote invoice ${inv} (order ${ord}) as the payment reference.`,
    payment: 'Payment',
    paymentLabel: 'Payment:',
    vat: 'VAT',
    director: 'Director',
    pending: 'This invoice confirms your order. It is not a receipt: payment is confirmed separately by our payment provider.',
    draft: 'Invoice format pending accountant approval',
    test: 'TEST — development sandbox, not a real invoice',
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    methods: { bank_transfer: 'Bank transfer', visa: 'Visa', mastercard: 'Mastercard', amex: 'American Express', card: 'Card' } as Record<string, string>,
  },
  ka: {
    invoice: 'ინვოისი',
    number: 'ინვოისი N',
    date: 'თარიღი:',
    order: 'შეკვეთა:',
    billTo: 'გადამხდელი',
    idNumber: 'საიდ. კოდი',
    contact: 'საკონტაქტო პირი',
    recipient: 'ბარათის მიმღები:',
    no: '№',
    item: 'აღწერილობა',
    qty: 'რაოდ.',
    unit: 'ფასი',
    amount: 'ჯამი',
    total: 'სულ',
    giftCard: 'Aura Plus სასაჩუქრე ბარათი',
    giftSub: 'გამაჯანსაღებელი პროცედურები',
    fee: 'მომსახურების საკომისიო',
    bankTitle: 'საბანკო ანგარიში',
    bank: 'ბანკი',
    beneficiary: 'მიმღები',
    reference: (inv: string, ord: string) => `დანიშნულებაში მიუთითეთ ინვოისი ${inv} (შეკვეთა ${ord}).`,
    payment: 'გადახდა',
    paymentLabel: 'გადახდა:',
    vat: 'დღგ',
    director: 'დირექტორი',
    pending: 'ეს ინვოისი ადასტურებს შეკვეთას. ის არ არის ქვითარი: გადახდას ცალკე ადასტურებს გადახდის პროვაიდერი.',
    draft: 'ინვოისის ფორმატი ელოდება ბუღალტრის დადასტურებას',
    test: 'ტესტი — სატესტო გარემო, არ არის ნამდვილი ინვოისი',
    months: ['იან', 'თებ', 'მარ', 'აპრ', 'მაი', 'ივნ', 'ივლ', 'აგვ', 'სექ', 'ოქტ', 'ნოე', 'დეკ'],
    methods: { bank_transfer: 'საბანკო გადარიცხვა', visa: 'Visa', mastercard: 'Mastercard', amex: 'American Express', card: 'ბარათი' } as Record<string, string>,
  },
}

type Labels = (typeof L)['en']

const GEORGIAN_RE = /[Ⴀ-ჿᲐ-Ჿⴀ-⴯]/

/** Split text into runs so Georgian and Latin/Cyrillic each use a font that has the glyphs. */
export function scriptRuns(text: string): { georgian: boolean; text: string }[] {
  const runs: { georgian: boolean; text: string }[] = []
  for (const ch of text) {
    const g = GEORGIAN_RE.test(ch)
    const neutral = /[\s\d.,:;\-–—/()'"№#%+]/.test(ch)
    const last = runs[runs.length - 1]
    if (last && (last.georgian === g || neutral)) last.text += ch
    else runs.push({ georgian: g, text: ch })
  }
  return runs
}

type TextOpts = { size?: number; color?: string; bold?: boolean; italic?: boolean; spacing?: number }
type DrawOpts = TextOpts & { align?: 'left' | 'right' | 'center'; width?: number }

function setRunFont(doc: PDFKit.PDFDocument, georgian: boolean, size: number) {
  doc.font(georgian ? 'georgian' : 'latin').fontSize(size)
}

function measure(doc: PDFKit.PDFDocument, text: string, o: TextOpts = {}): number {
  const size = o.size ?? 10
  let w = 0
  for (const run of scriptRuns(text)) {
    setRunFont(doc, run.georgian, size)
    w += doc.widthOfString(run.text, { characterSpacing: o.spacing ?? 0 })
  }
  return w
}

const lineHeight = (size: number) => size * 1.38

/** Draw one line of mixed-script text at (x, y) (top of the line box). Never wraps or paginates. */
function draw(doc: PDFKit.PDFDocument, text: string, x: number, y: number, o: DrawOpts = {}) {
  if (!text) return
  const size = o.size ?? 10
  const color = o.color ?? TEXT
  const w = measure(doc, text, o)
  let cx = x
  if (o.width !== undefined && o.align === 'right') cx = x + o.width - w
  else if (o.width !== undefined && o.align === 'center') cx = x + (o.width - w) / 2
  doc.save()
  if (o.italic) {
    // Synthetic oblique (no italic face is bundled): shear around the baseline.
    const k = 0.2
    doc.transform(1, 0, -k, 1, k * (y + size), 0)
  }
  doc.fillColor(color).strokeColor(color).lineWidth(size * 0.032)
  for (const run of scriptRuns(text)) {
    setRunFont(doc, run.georgian, size)
    doc.text(run.text, cx, y, { lineBreak: false, characterSpacing: o.spacing ?? 0, fill: true, stroke: !!o.bold })
    cx += doc.widthOfString(run.text, { characterSpacing: o.spacing ?? 0 })
  }
  doc.restore()
}

/** Greedy word wrap with per-script measurement; hard-breaks words longer than the width. */
function wrap(doc: PDFKit.PDFDocument, text: string, maxWidth: number, o: TextOpts = {}): string[] {
  const out: string[] = []
  for (const para of text.split('\n')) {
    let line = ''
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const candidate = line ? `${line} ${word}` : word
      if (measure(doc, candidate, o) <= maxWidth) {
        line = candidate
        continue
      }
      if (line) out.push(line)
      line = ''
      if (measure(doc, word, o) <= maxWidth) {
        line = word
        continue
      }
      let chunk = ''
      for (const ch of word) {
        if (chunk && measure(doc, chunk + ch, o) > maxWidth) {
          out.push(chunk)
          chunk = ''
        }
        chunk += ch
      }
      line = chunk
    }
    out.push(line)
  }
  return out
}

/** Keep at most `max` lines, ending the last kept line with an ellipsis. */
function clamp(lines: string[], max: number): string[] {
  if (lines.length <= max) return lines
  const kept = lines.slice(0, max)
  kept[max - 1] = `${kept[max - 1].replace(/\s*\S$/, '')}…`
  return kept
}

/** "07 Nov 2026" / "07 ნოე 2026" in Asia/Tbilisi. */
export function formatInvoiceDate(iso: string, months: readonly string[]): string {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Tbilisi', day: '2-digit', month: 'numeric', year: 'numeric' }).formatToParts(new Date(iso))
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  return `${get('day')} ${months[Number(get('month')) - 1]} ${get('year')}`
}

/** Client style: amounts without currency in the table ("140", "1,200.50"), symbol after the total ("140 ₾"). */
function amount(minor: number, currency: CurrencyCode, locale: 'en' | 'ka'): string {
  const unit = MINOR_UNITS[currency]
  const whole = String(Math.floor(minor / unit)).replace(/\B(?=(\d{3})+(?!\d))/g, locale === 'en' ? ',' : ' ')
  const frac = minor % unit
  return frac ? `${whole}${locale === 'en' ? '.' : ','}${String(frac).padStart(2, '0')}` : whole
}
const SYMBOL: Record<CurrencyCode, string> = { GEL: '₾', USD: '$', EUR: '€' }

// ---------------------------------------------------------------- artwork

function leaf(doc: PDFKit.PDFDocument, x: number, y: number, len: number, width: number, angleDeg: number, color: string, opacity: number) {
  doc.save()
  doc.translate(x, y).rotate(angleDeg)
  doc.fillOpacity(opacity).fillColor(color)
  doc.moveTo(0, 0).bezierCurveTo(len * 0.3, -width, len * 0.75, -width * 0.7, len, 0).bezierCurveTo(len * 0.75, width * 0.55, len * 0.3, width * 0.8, 0, 0).fill()
  doc.strokeOpacity(opacity * 0.6).strokeColor('#FFFFFF').lineWidth(0.5)
  doc.moveTo(len * 0.05, 0).quadraticCurveTo(len * 0.5, -width * 0.08, len * 0.95, 0).stroke()
  doc.restore()
}

function botanicals(doc: PDFKit.PDFDocument, W: number) {
  // Palm-like spray entering from the top-right corner.
  const sprays: [number, number, number, number, number, string, number][] = [
    [W + 6, 4, 150, 15, 158, LEAF, 0.9],
    [W + 4, 30, 130, 13, 168, LEAF_DARK, 0.85],
    [W + 8, 62, 120, 12, 182, LEAF, 0.8],
    [W - 6, -4, 110, 11, 140, LEAF_DARK, 0.75],
    [W + 10, 96, 90, 10, 196, LEAF, 0.6],
  ]
  for (const s of sprays) leaf(doc, ...s)
  // Soft leaf shadows top-left, as in the approved design.
  const shadows: [number, number, number, number, number][] = [
    [-10, 10, 120, 14, 28],
    [-14, 46, 100, 12, 14],
    [6, -8, 90, 11, 52],
  ]
  for (const [x, y, l, w, a] of shadows) leaf(doc, x, y, l, w, a, '#9AA39A', 0.08)
}

function bottomWave(doc: PDFKit.PDFDocument, W: number, H: number) {
  doc.save().fillOpacity(0.55).fillColor('#EFE6DC')
  doc.moveTo(0, H - 30).bezierCurveTo(W * 0.3, H - 10, W * 0.6, H - 46, W, H - 26).lineTo(W, H).lineTo(0, H).fill()
  doc.restore()
}

function giftIcon(doc: PDFKit.PDFDocument, x: number, y: number, s: number) {
  doc.save().lineWidth(1.3).strokeColor(COPPER).lineJoin('round').lineCap('round')
  doc.rect(x + s * 0.12, y + s * 0.45, s * 0.76, s * 0.5).stroke()
  doc.rect(x, y + s * 0.28, s, s * 0.17).stroke()
  doc.moveTo(x + s * 0.5, y + s * 0.28).lineTo(x + s * 0.5, y + s * 0.95).stroke()
  doc.moveTo(x + s * 0.5, y + s * 0.28).bezierCurveTo(x + s * 0.2, y - s * 0.05, x + s * 0.02, y + s * 0.2, x + s * 0.5, y + s * 0.28).stroke()
  doc.moveTo(x + s * 0.5, y + s * 0.28).bezierCurveTo(x + s * 0.8, y - s * 0.05, x + s * 0.98, y + s * 0.2, x + s * 0.5, y + s * 0.28).stroke()
  doc.restore()
}

function bankIcon(doc: PDFKit.PDFDocument, x: number, y: number, s: number) {
  doc.save().lineWidth(1.3).strokeColor(GREEN).lineJoin('round')
  doc.moveTo(x, y + s * 0.3).lineTo(x + s / 2, y).lineTo(x + s, y + s * 0.3).closePath().stroke()
  doc.moveTo(x + s * 0.06, y + s * 0.38).lineTo(x + s * 0.94, y + s * 0.38).stroke()
  for (let i = 0; i < 4; i++) {
    const cx = x + s * (0.17 + i * 0.22)
    doc.moveTo(cx, y + s * 0.45).lineTo(cx, y + s * 0.82).stroke()
  }
  doc.moveTo(x + s * 0.04, y + s * 0.9).lineTo(x + s * 0.96, y + s * 0.9).stroke()
  doc.moveTo(x, y + s).lineTo(x + s, y + s).stroke()
  doc.restore()
}

function pinIcon(doc: PDFKit.PDFDocument, x: number, y: number, s: number) {
  doc.save().lineWidth(1).strokeColor(COPPER)
  const cx = x + s / 2
  doc.moveTo(cx, y + s).bezierCurveTo(cx - s * 0.75, y + s * 0.35, cx - s * 0.4, y - s * 0.05, cx, y).bezierCurveTo(cx + s * 0.4, y - s * 0.05, cx + s * 0.75, y + s * 0.35, cx, y + s).stroke()
  doc.circle(cx, y + s * 0.36, s * 0.14).stroke()
  doc.restore()
}

function phoneIcon(doc: PDFKit.PDFDocument, x: number, y: number, s: number) {
  doc.save().lineWidth(1).strokeColor(COPPER).lineJoin('round')
  doc
    .moveTo(x + s * 0.22, y)
    .lineTo(x + s * 0.38, y + s * 0.24)
    .lineTo(x + s * 0.28, y + s * 0.38)
    .bezierCurveTo(x + s * 0.38, y + s * 0.58, x + s * 0.48, y + s * 0.66, x + s * 0.62, y + s * 0.74)
    .lineTo(x + s * 0.76, y + s * 0.64)
    .lineTo(x + s, y + s * 0.8)
    .lineTo(x + s * 0.86, y + s)
    .bezierCurveTo(x + s * 0.4, y + s * 0.92, x + s * 0.06, y + s * 0.56, x, y + s * 0.14)
    .closePath()
    .stroke()
  doc.restore()
}

function mailIcon(doc: PDFKit.PDFDocument, x: number, y: number, s: number) {
  doc.save().lineWidth(1).strokeColor(COPPER).lineJoin('round')
  doc.roundedRect(x, y + s * 0.15, s * 1.3, s * 0.85, 1.5).stroke()
  doc.moveTo(x + 1, y + s * 0.2).lineTo(x + s * 0.65, y + s * 0.62).lineTo(x + s * 1.3 - 1, y + s * 0.2).stroke()
  doc.restore()
}

// ---------------------------------------------------------------- render

type Row = { no: string; description: string; quantity: string; unit: string; total: string; gift: boolean; isFee?: boolean }

function resolveLines(s: InvoiceSnapshot, t: Labels): { lines: InvoiceLine[]; legacy: boolean } {
  if (s.lines === undefined || s.lines === null) {
    return { lines: [{ description: `${t.giftCard}\n${t.giftSub}`, quantity: 1, unitMinor: s.valueMinor }], legacy: true }
  }
  if (!Array.isArray(s.lines) || s.lines.length === 0) throw new Error(`Invoice ${s.number}: snapshot has no line items`)
  if (s.lines.length > MAX_INVOICE_LINES) {
    throw new Error(`Invoice ${s.number}: ${s.lines.length} line items; at most ${MAX_INVOICE_LINES} are allowed`)
  }
  const v = validateLines(s.lines)
  if (!v.ok) {
    const detail = v.errors.map((e) => `row ${e.row} ${e.field}: ${e.code}`).join('; ')
    throw new Error(`Invoice ${s.number}: invalid line items (${detail})`)
  }
  if (v.lines.length !== s.lines.length) throw new Error(`Invoice ${s.number}: snapshot contains blank line items`)
  const expected = invoiceTotalMinor(v.lines) + (s.surchargeMinor || 0)
  if (expected !== s.totalMinor) {
    throw new Error(`Invoice ${s.number}: totalMinor ${s.totalMinor} does not equal the sum of line totals and surcharge (${expected})`)
  }
  return { lines: v.lines, legacy: false }
}

export async function renderInvoicePdf(s: InvoiceSnapshot): Promise<Buffer> {
  const lang: 'en' | 'ka' = s.locale === 'ka' ? 'ka' : 'en'
  const t = L[lang]
  const { lines, legacy } = resolveLines(s, t)

  const doc = new PDFDocument({
    size: 'A4',
    margins: { top: 0, bottom: 0, left: 0, right: 0 },
    info: { Title: `${t.invoice} ${s.number}`, Author: s.seller.name, Subject: s.orderReference },
    lang: lang === 'ka' ? 'ka-GE' : 'en-GB',
  })
  doc.registerFont('latin', LATIN)
  doc.registerFont('georgian', GEORGIAN)

  const chunks: Buffer[] = []
  doc.on('data', (c: Buffer) => chunks.push(c))
  const done = new Promise<Buffer>((resolve, reject) => {
    doc.on('end', () => resolve(Buffer.concat(chunks)))
    doc.on('error', reject)
  })

  const W = doc.page.width // 595.28
  const H = doc.page.height // 841.89
  const M = 34
  const cur = s.currency
  const num = (m: number) => amount(m, cur, lang)

  const isCompany = !!s.company && s.customerType !== 'individual'
  const rowsCount = lines.length + (s.surchargeMinor > 0 ? 1 : 0)
  const dense = rowsCount >= 3 || isCompany

  // Table rows ---------------------------------------------------------------
  const rows: Row[] = lines.map((l, i) => ({
    no: String(i + 1),
    description: l.description,
    quantity: String(l.quantity),
    unit: num(l.unitMinor),
    total: num(lineTotalMinor(l)),
    gift: legacy || /gift card|სასაჩუქრე/i.test(l.description.split('\n')[0]),
  }))
  if (s.surchargeMinor > 0) {
    rows.push({ no: '', description: s.surchargeLabel || t.fee, quantity: '', unit: '', total: num(s.surchargeMinor), gift: false, isFee: true })
  }

  // Background artwork --------------------------------------------------------
  // Botanicals only on the first page; continuation pages keep the wave and footer.
  const drawPageArt = (first: boolean) => {
    if (first) botanicals(doc, W)
    bottomWave(doc, W, H)
  }
  drawPageArt(true)

  const footerY = H - 72
  const drawFooter = () => {
    doc.save().moveTo(M - 6, footerY).lineTo(W - M + 6, footerY).lineWidth(0.9).strokeColor(GOLD_LINE).stroke().restore()
    const contacts: { icon: typeof pinIcon; text: string; iconW: number }[] = []
    if (s.seller.address) contacts.push({ icon: pinIcon, text: s.seller.address, iconW: 10 })
    if (s.seller.phone) contacts.push({ icon: phoneIcon, text: s.seller.phone, iconW: 11 })
    if (s.seller.email) contacts.push({ icon: mailIcon, text: s.seller.email, iconW: 14 })
    if (contacts.length) {
      const fo = { size: 9.5 }
      const widths = contacts.map((c) => c.iconW + 7 + measure(doc, c.text, fo))
      const gap = (W - 2 * M - widths.reduce((a, b) => a + b, 0)) / Math.max(1, contacts.length - 1)
      let fx = contacts.length === 1 ? (W - widths[0]) / 2 : M
      const fy = footerY + 12
      contacts.forEach((c, i) => {
        c.icon(doc, fx, fy + 1, 11)
        draw(doc, c.text, fx + c.iconW + 7, fy, { ...fo, color: GREEN })
        fx += widths[i]
        if (i < contacts.length - 1) {
          const sx = fx + gap / 2
          doc.save().moveTo(sx, fy).lineTo(sx, fy + 13).lineWidth(0.9).strokeColor(GOLD_LINE).stroke().restore()
          fx += gap
        }
      })
    }
    if (!s.formatApproved) draw(doc, t.draft, 0, H - 22, { size: 6.5, color: MUTED, width: W, align: 'center' })
  }
  let y = 0
  /** Fallback only: continue on a new page rather than ever overlapping the footer. */
  const ensureSpace = (h: number) => {
    if (y + h <= footerY - 10) return
    drawFooter()
    doc.addPage({ size: 'A4', margins: { top: 0, bottom: 0, left: 0, right: 0 } })
    drawPageArt(false)
    y = 48
  }

  // Discreet status notices (top-left corner).
  if (s.isTest) {
    const label = t.test
    const w = measure(doc, label, { size: 7 }) + 12
    doc.save().roundedRect(M - 12, 10, w, 14, 7).lineWidth(0.6).strokeColor('#A33A3A').stroke().restore()
    draw(doc, label, M - 6, 12.5, { size: 7, color: '#A33A3A' })
  }

  // Logo ------------------------------------------------------------------------
  // The PNG is 1200×800 with transparent padding; its artwork spans ~y 85–715.
  const logoW = dense ? 196 : 232
  const logoScale = logoW / 1200
  const logoTop = dense ? 12 : 16
  if (fs.existsSync(LOGO)) {
    doc.image(LOGO, (W - logoW) / 2, logoTop - 85 * logoScale, { width: logoW })
  } else {
    draw(doc, 'AURA PLUS', 0, logoTop + 40, { size: 22, color: NAVY, width: W, align: 'center', spacing: 6 })
  }
  const logoBottom = logoTop + 630 * logoScale

  // Title + meta box -------------------------------------------------------------
  const titleY = logoBottom + (dense ? 28 : 52)
  if (lang === 'ka') draw(doc, t.invoice, M, titleY + 2, { size: 30, color: NAVY, spacing: 1 })
  else {
    doc.font('Times-Roman').fontSize(42).fillColor(NAVY).text(t.invoice, M - 2, titleY, { lineBreak: false, characterSpacing: 1.5 })
  }
  doc.save().moveTo(M + 2, titleY + 52).lineTo(M + 66, titleY + 52).lineWidth(1.4).strokeColor(COPPER).stroke().restore()

  const metaRows: [string, string][] = [
    [t.number, s.number],
    [t.date, formatInvoiceDate(s.issuedAt, t.months)],
    [t.order, s.orderReference],
  ]
  const metaX = 320
  const metaW = W - M - metaX + 8
  const metaY = titleY + 4
  const metaRowH = 21
  const metaH = 10 + metaRows.length * metaRowH
  doc.save().roundedRect(metaX, metaY, metaW, metaH, 6).fill(META_BG).restore()
  const labelW = Math.max(...metaRows.map(([k]) => measure(doc, k, { size: 10 })))
  const valueX = metaX + 16 + labelW + 14
  const valueW = metaX + metaW - 12 - valueX
  metaRows.forEach(([k, v], i) => {
    const ry = metaY + 7 + i * metaRowH
    draw(doc, k, metaX + 16, ry + 2, { size: 10, color: TEXT })
    let size = 10.5
    while (size > 7 && measure(doc, v, { size, bold: i === 0 }) > valueW) size -= 0.5
    draw(doc, v, valueX, ry + 2, { size, color: i === 0 ? NAVY : TEXT, bold: i === 0 })
    if (i < metaRows.length - 1) {
      doc.save().moveTo(metaX + 16, ry + metaRowH).lineTo(metaX + metaW - 16, ry + metaRowH).lineWidth(0.6).strokeColor(META_SEP).stroke().restore()
    }
  })

  // Bill To ------------------------------------------------------------------------
  y = Math.max(titleY + 72, metaY + metaH + 14)
  const lh = dense ? 14.5 : 16
  draw(doc, t.billTo, M + 2, y, { size: 11, color: GREEN, bold: true })
  const colW = 262
  const rightX = M + 2 + colW + 14
  let ly = y + lh + 3
  let ry = y + lh + 3
  const putLeft = (text: string | null | undefined, o: TextOpts = {}) => {
    if (!text) return
    for (const ln of wrap(doc, text, colW, { size: 10.5, ...o })) {
      draw(doc, ln, M + 2, ly, { size: 10.5, color: TEXT, ...o })
      ly += lh
    }
  }
  const putRight = (text: string | null | undefined, o: TextOpts = {}) => {
    if (!text) return
    for (const ln of wrap(doc, text, W - M - rightX, { size: 10.5, ...o })) {
      draw(doc, ln, rightX, ry, { size: 10.5, color: TEXT, ...o })
      ry += lh
    }
  }
  if (isCompany && s.company) {
    putLeft(s.company.legalName, { size: 11.5, color: NAVY, bold: true })
    if (s.company.idNumber) putLeft(`${t.idNumber}: ${s.company.idNumber}`)
    putLeft(s.company.address)
    const contact = s.company.contactPerson || s.purchaser.name
    putRight(`${t.contact}:`, { size: 9.5, color: MUTED })
    putRight(contact, { color: NAVY, bold: true })
    putRight(s.purchaser.email)
    putRight(s.purchaser.phone)
  } else {
    putLeft(s.purchaser.name, { size: 11.5, color: NAVY, bold: true })
    putLeft(s.purchaser.email)
    putLeft(s.purchaser.phone)
  }
  if (s.recipient?.name) {
    if (ry > y + lh + 3) ry += 4
    putRight(t.recipient, { size: 9.5, color: MUTED })
    putRight(s.recipient.name, { color: NAVY })
    putRight(s.recipient.email)
  }
  y = Math.max(ly, ry) + (dense ? 10 : 22)

  // Table --------------------------------------------------------------------------
  const tx0 = 22
  const tx1 = W - 22
  const cols = { no: tx0, desc: tx0 + 32, qty: 268, unit: 350, amt: 452, end: tx1 }
  const headH = 32
  const descW = cols.qty - cols.desc - 16
  const iconW = 30
  const rowLayouts = rows.map((r) => {
    const textW = descW - (r.gift ? iconW : 0)
    const [first, ...rest] = r.description.split('\n')
    const head = clamp(wrap(doc, first, textW, { size: 11, bold: true }), 4)
    const sub = rest.length ? clamp(wrap(doc, rest.join('\n'), textW, { size: 9.5 }), 3) : []
    const textH = head.length * lineHeight(11) + sub.length * lineHeight(9.5)
    const minH = r.isFee ? 26 : rows.length <= 2 ? 52 : 32
    return { head, sub, textH, h: Math.max(minH, textH + (dense ? 12 : 18)) }
  })
  const totalH = 36
  const code = cur

  /** One framed table segment: header, the given rows, and (on the last segment) the total band. */
  const drawSegment = (top: number, idx: number[], withTotal: boolean) => {
    const bodyH = idx.reduce((a, i) => a + rowLayouts[i].h, 0)
    const segH = headH + bodyH + (withTotal ? totalH : 0)
    doc.save()
    doc.roundedRect(tx0, top, tx1 - tx0, segH, 7).fill('#FFFFFF')
    doc.roundedRect(tx0, top, tx1 - tx0, segH, 7).clip()
    doc.rect(tx0, top, tx1 - tx0, headH).fill(BEIGE_HEAD)
    if (withTotal) doc.rect(tx0, top + headH + bodyH, tx1 - tx0, totalH).fill(BEIGE_TOTAL)
    doc.restore()
    doc.save().lineWidth(0.7).strokeColor(BORDER)
    doc.roundedRect(tx0, top, tx1 - tx0, segH, 7).stroke()
    doc.moveTo(tx0, top + headH).lineTo(tx1, top + headH).stroke()
    if (withTotal) doc.moveTo(tx0, top + headH + bodyH).lineTo(tx1, top + headH + bodyH).stroke()
    doc.restore()
    // Column dividers: the design's single strong divider after the description column.
    doc.save().lineWidth(0.8).strokeColor(DIVIDER)
    doc.moveTo(cols.qty, top).lineTo(cols.qty, top + headH + bodyH).stroke()
    doc.restore()
    doc.save().lineWidth(0.5).strokeColor(BORDER)
    for (const x of [cols.desc, cols.unit, cols.amt]) doc.moveTo(x, top + headH).lineTo(x, top + headH + bodyH).stroke()
    doc.restore()

    const hy = top + (headH - lineHeight(10)) / 2 + 1
    const hOpt: DrawOpts = { size: 10, color: NAVY, bold: true, align: 'center' }
    draw(doc, t.no, cols.no, hy, { ...hOpt, width: cols.desc - cols.no })
    draw(doc, t.item, cols.desc + 8, hy, { ...hOpt, align: 'left' })
    draw(doc, t.qty, cols.qty, hy, { ...hOpt, width: cols.unit - cols.qty })
    draw(doc, `${t.unit} (${code})`, cols.unit, hy, { ...hOpt, width: cols.amt - cols.unit })
    draw(doc, `${t.amount} (${code})`, cols.amt, hy, { ...hOpt, width: cols.end - cols.amt })

    let rowY = top + headH
    idx.forEach((i, k) => {
      const r = rows[i]
      const lay = rowLayouts[i]
      if (k > 0) doc.save().moveTo(tx0, rowY).lineTo(tx1, rowY).lineWidth(0.5).strokeColor(BORDER).stroke().restore()
      const mid = rowY + lay.h / 2
      const ny = mid - lineHeight(11) / 2
      let textX = cols.desc + 8
      if (r.gift) {
        giftIcon(doc, textX, mid - 11, 22)
        textX += iconW
      }
      let dy = mid - lay.textH / 2
      for (const ln of lay.head) {
        draw(doc, ln, textX, dy, { size: 11, color: r.isFee ? TEXT : NAVY, bold: !r.isFee })
        dy += lineHeight(11)
      }
      for (const ln of lay.sub) {
        draw(doc, ln, textX, dy, { size: 9.5, color: TEXT })
        dy += lineHeight(9.5)
      }
      const c: DrawOpts = { size: 11, color: TEXT, align: 'center' }
      draw(doc, r.no, cols.no, ny, { ...c, width: cols.desc - cols.no })
      draw(doc, r.quantity, cols.qty, ny, { ...c, width: cols.unit - cols.qty })
      draw(doc, r.unit, cols.unit, ny, { ...c, width: cols.amt - cols.unit })
      draw(doc, r.total, cols.amt, ny, { ...c, width: cols.end - cols.amt })
      rowY += lay.h
    })

    if (withTotal) {
      const totY = rowY + (totalH - lineHeight(13.5)) / 2 + 1
      draw(doc, `${t.total} (${code})`, cols.unit - 40, totY, { size: 13.5, color: GREEN, bold: true, width: cols.amt - cols.unit + 40 - 14, align: 'right' })
      draw(doc, `${num(s.totalMinor)} ${SYMBOL[cur]}`, cols.amt, totY, { size: 13.5, color: GREEN, bold: true, width: cols.end - cols.amt, align: 'center' })
    }
    return segH
  }

  // Fill each page with as many rows as fit; the header repeats on continuation pages and
  // the total band always stays attached to the last row.
  let next = 0
  while (next < rows.length) {
    const limit = footerY - 10
    const idx: number[] = []
    let h = headH
    while (next + idx.length < rows.length) {
      const i = next + idx.length
      const isLast = i === rows.length - 1
      if (y + h + rowLayouts[i].h + (isLast ? totalH : 0) > limit && idx.length > 0) break
      idx.push(i)
      h += rowLayouts[i].h
    }
    const last = next + idx.length === rows.length
    // Not even one row fits below the content above it: start the table on a fresh page.
    if (y + h + (last ? totalH : 0) > limit && y > 60) {
      ensureSpace(footerY)
      continue
    }
    y += drawSegment(y, idx, last)
    next += idx.length
    if (!last) ensureSpace(footerY)
  }
  y += 16

  // Seller line (italic, as in the design) + payment status ---------------------------
  const sellerBits = [
    s.seller.legalName || s.seller.name,
    s.seller.companyId ? `ID ${s.seller.companyId}` : null,
    s.seller.vatNumber ? `${t.vat} ${s.seller.vatNumber}` : s.seller.vatNote,
  ].filter(Boolean) as string[]
  for (const ln of wrap(doc, sellerBits.join(' · '), W - 2 * M, { size: 10.5 })) {
    ensureSpace(lineHeight(10.5))
    draw(doc, ln, M, y, { size: 10.5, color: TEXT, italic: true })
    y += lineHeight(10.5)
  }
  const method = s.paymentMethod ? t.methods[s.paymentMethod] || s.paymentMethod : null
  const status = [method, s.paymentStatusLabel].filter(Boolean).join(' — ')
  if (status) {
    ensureSpace(lineHeight(9.5) + 2)
    draw(doc, t.paymentLabel, M, y + 2, { size: 9.5, color: MUTED })
    draw(doc, status, M + measure(doc, t.paymentLabel, { size: 9.5 }) + 5, y + 2, { size: 9.5, color: GREEN, bold: true })
    y += lineHeight(9.5) + 2
  }

  // Bank-transfer / payment block -------------------------------------------------------
  y += 10
  const boxX = 26
  const boxW = W - 52
  const textX = boxX + 98
  const textW = boxX + boxW - 16 - textX
  type BoxLine = { text: string; o: TextOpts }
  const boxLines: BoxLine[] = []
  const iban = s.seller.iban?.trim()
  const instructions = s.paymentInstructions?.trim()
  if (iban) {
    boxLines.push({ text: t.bankTitle, o: { size: 11, color: GREEN, bold: true } })
    boxLines.push({ text: iban, o: { size: 11.5, color: GREEN, bold: true, spacing: 0.3 } })
    const bankLine = [s.seller.bankName ? `${t.bank}: ${s.seller.bankName}` : null, `${t.beneficiary}: ${s.seller.legalName || s.seller.name}`].filter(Boolean).join('  ·  ')
    for (const ln of wrap(doc, bankLine, textW, { size: 9 })) boxLines.push({ text: ln, o: { size: 9, color: TEXT } })
    for (const ln of wrap(doc, t.reference(s.number, s.orderReference), textW, { size: 9 })) boxLines.push({ text: ln, o: { size: 9, color: TEXT } })
  } else {
    boxLines.push({ text: t.payment, o: { size: 11, color: GREEN, bold: true } })
    for (const ln of wrap(doc, instructions || '', textW, { size: 9.5 })) boxLines.push({ text: ln, o: { size: 9.5, color: TEXT } })
  }
  const boxInner = boxLines.reduce((a, l) => a + lineHeight(l.o.size ?? 10) + 1, 0)
  const boxH = Math.max(58, boxInner + 22)
  ensureSpace(boxH)
  doc.save().roundedRect(boxX, y, boxW, boxH, 7).fill(BANK_BG).restore()
  bankIcon(doc, boxX + 30, y + boxH / 2 - 15, 30)
  doc.save().moveTo(boxX + 80, y + 12).lineTo(boxX + 80, y + boxH - 12).lineWidth(1.4).strokeColor(COPPER).stroke().restore()
  let by = y + (boxH - boxInner) / 2
  for (const l of boxLines) {
    draw(doc, l.text, textX, by, l.o)
    by += lineHeight(l.o.size ?? 10) + 1
  }
  y += boxH + 10

  // Notes: legal disclaimer, extra instructions, footer note --------------------------------
  const notes = [t.pending]
  if (iban && instructions && !instructions.replace(/\s/g, '').includes(iban.replace(/\s/g, ''))) notes.push(instructions)
  if (s.footerNote) notes.push(s.footerNote)
  for (const n of notes) {
    for (const ln of wrap(doc, n, W - 2 * M, { size: 8 })) {
      ensureSpace(lineHeight(8))
      draw(doc, ln, M, y, { size: 8, color: MUTED })
      y += lineHeight(8)
    }
    y += 2
  }

  // Signature line (no stamp or signature is reproduced), then the footer ---------------------------
  const sigY = Math.max(y + 22, footerY - 50)
  if (sigY + 18 < footerY - 4) {
    doc.save().moveTo(W - M - 150, sigY).lineTo(W - M, sigY).lineWidth(0.9).strokeColor(GOLD_LINE).stroke().restore()
    draw(doc, t.director, W - M - 150, sigY + 5, { size: 10, color: GREEN, width: 150, align: 'center' })
  }
  drawFooter()

  doc.end()
  return done
}
