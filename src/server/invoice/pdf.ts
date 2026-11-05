import PDFDocument from 'pdfkit'
import path from 'node:path'
import { formatMoney, type CurrencyCode } from '@/lib/money'

export type InvoiceSnapshot = {
  number: string
  issuedAt: string // ISO instant
  orderReference: string
  locale: 'ka' | 'en' | 'ru'
  currency: CurrencyCode
  valueMinor: number
  surchargeMinor: number
  surchargeLabel?: string | null
  totalMinor: number
  purchaser: { name: string; email: string }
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
  }
  paymentInstructions: string
  footerNote?: string | null
  formatApproved: boolean
  isTest: boolean
}

const FONT_DIR = path.resolve(process.cwd(), 'assets/fonts')
const LATIN = path.join(FONT_DIR, 'NotoSans.ttf')
const GEORGIAN = path.join(FONT_DIR, 'NotoSansGeorgian.ttf')

const NAVY = '#172A3A'
const GREEN = '#0F3B2E'
const GOLD = '#A67C3D' // darker gold for print contrast

const L = {
  en: {
    invoice: 'Invoice',
    number: 'Invoice number',
    date: 'Invoice date',
    order: 'Order reference',
    billTo: 'Purchaser',
    recipient: 'Gift recipient',
    item: 'Description',
    amount: 'Amount',
    giftCard: 'Aura Plus gift card',
    total: 'Total payable',
    payment: 'Payment',
    pending: 'This invoice confirms your order. It is not a receipt: payment is confirmed separately by our payment provider.',
    draft: 'Invoice format pending accountant approval',
    test: 'TEST — development sandbox, not a real invoice',
    seller: 'Issued by',
  },
  ka: {
    invoice: 'ინვოისი',
    number: 'ინვოისის ნომერი',
    date: 'თარიღი',
    order: 'შეკვეთის ნომერი',
    billTo: 'მყიდველი',
    recipient: 'სასაჩუქრე ბარათის მიმღები',
    item: 'აღწერა',
    amount: 'თანხა',
    giftCard: 'Aura Plus სასაჩუქრე ბარათი',
    total: 'გადასახდელი ჯამი',
    payment: 'გადახდა',
    pending: 'ეს ინვოისი ადასტურებს შეკვეთას. ის არ არის ქვითარი: გადახდას ცალკე ადასტურებს გადახდის პროვაიდერი.',
    draft: 'ინვოისის ფორმატი ელოდება ბუღალტრის დადასტურებას',
    test: 'ტესტი — სატესტო გარემო, არ არის ნამდვილი ინვოისი',
    seller: 'გამცემი',
  },
} as const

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

function write(
  doc: PDFKit.PDFDocument,
  text: string,
  opts: { size?: number; color?: string; x?: number; y?: number; width?: number; align?: 'left' | 'right'; weight?: number } = {},
) {
  doc.fontSize(opts.size ?? 10).fillColor(opts.color ?? NAVY)
  if (opts.x !== undefined && opts.y !== undefined) doc.text('', opts.x, opts.y, { continued: false })
  // Line breaks are lost when switching fonts mid "continued" text, so each
  // line is written separately and split into script runs within the line.
  for (const line of text.split('\n')) {
    if (opts.x !== undefined) doc.x = opts.x
    const runs = scriptRuns(line || ' ')
    runs.forEach((run, i) => {
      doc.font(run.georgian ? 'georgian' : 'latin')
      doc.text(run.text, { continued: i < runs.length - 1, width: opts.width, align: opts.align })
    })
  }
}

export async function renderInvoicePdf(s: InvoiceSnapshot): Promise<Buffer> {
  const t = s.locale === 'ka' ? L.ka : L.en
  const doc = new PDFDocument({
    size: 'A4',
    margin: 56,
    info: { Title: `${t.invoice} ${s.number}`, Author: s.seller.name, Subject: s.orderReference },
    lang: s.locale === 'ka' ? 'ka-GE' : 'en-GB',
  })
  doc.registerFont('latin', LATIN)
  doc.registerFont('georgian', GEORGIAN)

  const chunks: Buffer[] = []
  doc.on('data', (c: Buffer) => chunks.push(c))
  const done = new Promise<Buffer>((resolve, reject) => {
    doc.on('end', () => resolve(Buffer.concat(chunks)))
    doc.on('error', reject)
  })

  const left = 56
  const width = doc.page.width - 112
  const fmt = (m: number) => formatMoney(m, s.currency, s.locale)
  const date = new Intl.DateTimeFormat(s.locale === 'ka' ? 'ka-GE' : 'en-GB', {
    dateStyle: 'long',
    timeZone: 'Asia/Tbilisi',
  }).format(new Date(s.issuedAt))

  if (s.isTest || !s.formatApproved) {
    doc.rect(0, 0, doc.page.width, 26).fill(s.isTest ? '#8A1C1C' : GOLD)
    write(doc, s.isTest ? t.test : t.draft, { x: left, y: 8, size: 9, color: '#FFFFFF' })
  }

  write(doc, s.seller.name.toUpperCase(), { x: left, y: 56, size: 18, color: NAVY })
  write(doc, t.invoice, { x: left, y: 82, size: 11, color: GREEN })
  doc.moveTo(left, 104).lineTo(left + width, 104).lineWidth(0.6).strokeColor(GOLD).stroke()

  // Meta block
  let y = 120
  const meta: [string, string][] = [
    [t.number, s.number],
    [t.date, date],
    [t.order, s.orderReference],
  ]
  for (const [k, v] of meta) {
    write(doc, k, { x: left, y, size: 9, color: '#55606B' })
    write(doc, v, { x: left + 150, y, size: 10 })
    y += 18
  }

  // Parties
  y += 14
  write(doc, t.billTo, { x: left, y, size: 9, color: '#55606B' })
  write(doc, t.seller, { x: left + width / 2, y, size: 9, color: '#55606B' })
  y += 14
  write(doc, `${s.purchaser.name}\n${s.purchaser.email}`, { x: left, y, size: 10, width: width / 2 - 12 })
  const sellerLines = [
    s.seller.legalName || s.seller.name,
    s.seller.companyId ? `ID: ${s.seller.companyId}` : null,
    s.seller.vatNumber ? `VAT: ${s.seller.vatNumber}` : s.seller.vatNote,
    s.seller.address,
    s.seller.email,
    s.seller.phone,
  ].filter(Boolean)
  write(doc, sellerLines.join('\n'), { x: left + width / 2, y, size: 10, width: width / 2 })
  y = Math.max(doc.y, y + 40) + 10

  if (s.recipient?.name) {
    write(doc, t.recipient, { x: left, y, size: 9, color: '#55606B' })
    y += 14
    write(doc, [s.recipient.name, s.recipient.email].filter(Boolean).join('\n'), { x: left, y, size: 10 })
    y = doc.y + 16
  }

  // Line items
  y += 8
  doc.rect(left, y, width, 22).fill('#F3EEE4')
  write(doc, t.item, { x: left + 10, y: y + 6, size: 9, color: NAVY })
  write(doc, t.amount, { x: left, y: y + 6, size: 9, width: width - 10, align: 'right' })
  y += 30
  const line = (label: string, minor: number) => {
    write(doc, label, { x: left + 10, y, size: 10 })
    write(doc, fmt(minor), { x: left, y, size: 10, width: width - 10, align: 'right' })
    y += 20
  }
  line(`${t.giftCard} — ${fmt(s.valueMinor)}`, s.valueMinor)
  if (s.surchargeMinor > 0) line(s.surchargeLabel || 'Processing fee', s.surchargeMinor)
  doc.moveTo(left, y).lineTo(left + width, y).lineWidth(0.6).strokeColor(GOLD).stroke()
  y += 10
  write(doc, t.total, { x: left + 10, y, size: 12, color: GREEN })
  write(doc, fmt(s.totalMinor), { x: left, y, size: 12, width: width - 10, align: 'right', color: GREEN })
  y += 36

  write(doc, t.payment, { x: left, y, size: 9, color: '#55606B' })
  y += 14
  write(doc, s.paymentInstructions, { x: left, y, size: 10, width })
  y = doc.y + 10
  write(doc, t.pending, { x: left, y, size: 9, width, color: '#55606B' })

  if (s.footerNote) {
    write(doc, s.footerNote, { x: left, y: doc.page.height - 90, size: 8, width, color: '#55606B' })
  }

  doc.end()
  return done
}
