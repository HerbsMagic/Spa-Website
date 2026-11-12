import { formatMoney } from '@/lib/money'
import { PAYMENT_LABEL, type PaymentStatus } from '@/lib/order-state'

type Loc = 'ka' | 'en' | 'ru'
const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

function layout(title: string, bodyHtml: string, footer = 'Aura Plus Health & Wellness Centre · Tbilisi') {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(title)}</title></head>
<body style="margin:0;background:#FAF7F1;font-family:'Noto Sans Georgian','Noto Sans',Arial,sans-serif;color:#172A3A">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:14px">
<tr><td style="padding:28px 32px 8px;font-size:13px;letter-spacing:.18em;color:#0F3B2E">AURA PLUS</td></tr>
<tr><td style="padding:8px 32px 28px;font-size:15px;line-height:1.6">${bodyHtml}</td></tr>
</table>
<p style="font-size:12px;color:#55606B;margin:16px 0 0">${esc(footer)}</p>
</td></tr></table></body></html>`
}

const rows = (pairs: [string, unknown][]) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:12px 0 16px;font-size:14px">${pairs
    .filter(([, v]) => v !== null && v !== undefined && v !== '')
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 0;color:#55606B;width:42%;vertical-align:top">${esc(k)}</td><td style="padding:6px 0">${esc(v)}</td></tr>`,
    )
    .join('')}</table>`

export type OrderEmailData = {
  reference: string
  invoiceNumber: string
  createdAt: string
  purpose: 'self' | 'gift'
  purchaserName: string
  purchaserEmail: string
  recipientName?: string | null
  recipientEmail?: string | null
  personalMessage?: string | null
  valueMinor: number
  surchargeMinor: number
  totalMinor: number
  currency: 'GEL'
  paymentStatus: PaymentStatus
  locale: Loc
  orderUrl: string
  isTest: boolean
  extraIntro?: string | null
}

const tbilisi = (iso: string, locale: Loc) =>
  new Intl.DateTimeFormat(locale === 'ka' ? 'ka-GE' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Tbilisi' }).format(new Date(iso))

export function orderBusinessEmail(d: OrderEmailData) {
  const subject = `${d.isTest ? '[TEST] ' : ''}New gift card order ${d.reference} — ${PAYMENT_LABEL[d.paymentStatus]}`
  const html = layout(
    subject,
    `<p style="font-size:18px;margin:0 0 8px">New gift card order</p>
${rows([
  ['Order reference', d.reference],
  ['Invoice number', d.invoiceNumber],
  ['Order date (Tbilisi)', tbilisi(d.createdAt, 'en')],
  ['Payment status', PAYMENT_LABEL[d.paymentStatus]],
  ['Gift card value', formatMoney(d.valueMinor, d.currency, 'en')],
  ['Processing fee', d.surchargeMinor ? formatMoney(d.surchargeMinor, d.currency, 'en') : null],
  ['Total payable', formatMoney(d.totalMinor, d.currency, 'en')],
  ['For', d.purpose === 'gift' ? 'Someone else (gift)' : 'Purchaser'],
  ['Purchaser', `${d.purchaserName} <${d.purchaserEmail}>`],
  ['Recipient', d.recipientName ? `${d.recipientName}${d.recipientEmail ? ` <${d.recipientEmail}>` : ''}` : null],
  ['Message', d.personalMessage],
])}
<p>Do not start gift card preparation until payment status is <strong>Paid</strong>.</p>`,
  )
  const text = `New gift card order ${d.reference}\nInvoice ${d.invoiceNumber}\nPayment: ${PAYMENT_LABEL[d.paymentStatus]}\nTotal: ${formatMoney(d.totalMinor, d.currency, 'en')}\nPurchaser: ${d.purchaserName} <${d.purchaserEmail}>`
  return { subject, html, text }
}

const CUSTOMER = {
  en: {
    subject: (r: string) => `Your Aura Plus gift card order ${r}`,
    hello: (n: string) => `Thank you, ${n}.`,
    received: 'We have received your gift card order. Your invoice is attached.',
    notPaid:
      'Submitting the order does not by itself confirm payment. If you have not completed payment yet, use the link below. We will start preparing the gift card only after our payment provider confirms the payment.',
    next: 'After payment is confirmed, the Aura Plus team prepares and delivers the gift card personally.',
    view: 'View order and payment status',
    k: { ref: 'Order reference', inv: 'Invoice number', value: 'Gift card value', fee: 'Processing fee', total: 'Total payable', status: 'Payment status', rec: 'Recipient' },
    status: { awaiting_bank_verification: 'Awaiting bank verification', pending_payment: 'Pending payment', paid: 'Paid', cancelled: 'Cancelled', refunded: 'Refunded' },
  },
  ka: {
    subject: (r: string) => `Aura Plus — სასაჩუქრე ბარათის შეკვეთა ${r}`,
    hello: (n: string) => `გმადლობთ, ${n}.`,
    received: 'თქვენი სასაჩუქრე ბარათის შეკვეთა მიღებულია. ინვოისი თან ერთვის.',
    notPaid:
      'შეკვეთის გაგზავნა თავისთავად არ ნიშნავს გადახდის დადასტურებას. თუ გადახდა ჯერ არ დაგისრულებიათ, გამოიყენეთ ქვემოთ მოცემული ბმული. ბარათის მომზადებას დავიწყებთ მხოლოდ გადახდის პროვაიდერის მიერ გადახდის დადასტურების შემდეგ.',
    next: 'გადახდის დადასტურების შემდეგ Aura Plus-ის გუნდი პირადად მოამზადებს და გადმოგცემთ სასაჩუქრე ბარათს.',
    view: 'შეკვეთისა და გადახდის სტატუსის ნახვა',
    k: { ref: 'შეკვეთის ნომერი', inv: 'ინვოისის ნომერი', value: 'ბარათის ღირებულება', fee: 'მომსახურების საკომისიო', total: 'გადასახდელი ჯამი', status: 'გადახდის სტატუსი', rec: 'მიმღები' },
    status: { awaiting_bank_verification: 'ელოდება საბანკო გადარიცხვის დადასტურებას', pending_payment: 'ელოდება გადახდას', paid: 'გადახდილია', cancelled: 'გაუქმებულია', refunded: 'დაბრუნებულია' },
  },
}

export function orderCustomerEmail(d: OrderEmailData) {
  const c = d.locale === 'ka' ? CUSTOMER.ka : CUSTOMER.en
  const subject = `${d.isTest ? '[TEST] ' : ''}${c.subject(d.reference)}`
  const html = layout(
    subject,
    `<p style="font-size:18px;margin:0 0 8px">${esc(c.hello(d.purchaserName))}</p>
<p>${esc(c.received)}</p>
${d.extraIntro ? `<p>${esc(d.extraIntro)}</p>` : ''}
${rows([
  [c.k.ref, d.reference],
  [c.k.inv, d.invoiceNumber],
  [c.k.value, formatMoney(d.valueMinor, d.currency, d.locale)],
  [c.k.fee, d.surchargeMinor ? formatMoney(d.surchargeMinor, d.currency, d.locale) : null],
  [c.k.total, formatMoney(d.totalMinor, d.currency, d.locale)],
  [c.k.status, c.status[d.paymentStatus]],
  [c.k.rec, d.purpose === 'gift' ? d.recipientName : null],
])}
<p style="background:#F3EEE4;border-radius:10px;padding:12px 14px">${esc(c.notPaid)}</p>
<p>${esc(c.next)}</p>
<p><a href="${esc(d.orderUrl)}" style="display:inline-block;background:#0F3B2E;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:999px">${esc(c.view)}</a></p>`,
  )
  const text = `${c.hello(d.purchaserName)}\n${c.received}\n${c.k.ref}: ${d.reference}\n${c.k.inv}: ${d.invoiceNumber}\n${c.k.total}: ${formatMoney(d.totalMinor, d.currency, d.locale)}\n${c.notPaid}\n${c.view}: ${d.orderUrl}`
  return { subject, html, text }
}

export function orderConfirmedCustomerEmail(d: Pick<OrderEmailData, 'reference' | 'purchaserName' | 'locale' | 'orderUrl' | 'isTest'>) {
  const ka = d.locale === 'ka'
  const subject = `${d.isTest ? '[TEST] ' : ''}${ka ? `შეკვეთა დადასტურებულია — ${d.reference}` : `Your order is confirmed — ${d.reference}`}`
  const body = ka
    ? `<p>გმადლობთ, ${esc(d.purchaserName)}. თქვენი გადახდა მიღებულია და Aura Plus-ის გუნდმა შეკვეთა დაადასტურა. ახლა მოვამზადებთ სასაჩუქრე ბარათს და დაგიკავშირდებით მისი გადაცემის შესახებ.</p>`
    : `<p>Thank you, ${esc(d.purchaserName)}. We have received your payment and the Aura Plus team has confirmed your order. We are now preparing your gift card and will contact you about delivery.</p>`
  return { subject, html: layout(subject, `${body}<p><a href="${esc(d.orderUrl)}">${ka ? 'შეკვეთის ნახვა' : 'View order'}</a></p>`), text: subject }
}

export type EnquiryEmailData = {
  reference: string
  kind: string
  name: string
  email: string
  phone?: string | null
  company?: string | null
  employeeCount?: string | null
  services?: string[]
  subjectLine?: string | null
  message?: string | null
  locale: Loc
  sourcePath?: string | null
}

export function enquiryBusinessEmail(d: EnquiryEmailData) {
  const subject = `${d.kind === 'corporate' ? 'Corporate proposal request' : 'New enquiry'} ${d.reference} — ${d.company || d.name}`
  const html = layout(
    subject,
    `<p style="font-size:18px;margin:0 0 8px">${esc(subject)}</p>${rows([
      ['Type', d.kind],
      ['About', d.subjectLine],
      ['Name', d.name],
      ['Email', d.email],
      ['Telephone', d.phone],
      ['Company', d.company],
      ['Employees', d.employeeCount],
      ['Services of interest', d.services?.join(', ')],
      ['Message', d.message],
      ['Language', d.locale],
      ['Page', d.sourcePath],
    ])}`,
  )
  return { subject, html, text: `${subject}\n${d.name} <${d.email}>\n${d.message ?? ''}` }
}

export function enquiryCustomerEmail(d: EnquiryEmailData) {
  const ka = d.locale === 'ka'
  const subject = ka ? `Aura Plus — თქვენი მოთხოვნა მიღებულია (${d.reference})` : `Aura Plus — we received your enquiry (${d.reference})`
  const body = ka
    ? `<p>გმადლობთ, ${esc(d.name)}. თქვენი მოთხოვნა მიღებულია და ჩვენი გუნდი მალე დაგიკავშირდებათ.</p><p>გთხოვთ, ელფოსტით არ გამოგვიგზავნოთ დეტალური სამედიცინო ინფორმაცია. საჭიროების შემთხვევაში, ამას კონსულტაციაზე განვიხილავთ.</p>`
    : `<p>Thank you, ${esc(d.name)}. We have received your enquiry and a member of the team will reply soon.</p><p>Please do not send detailed medical information by email. If it is relevant, we will discuss it with you in a consultation.</p>`
  return { subject, html: layout(subject, body), text: subject }
}

export function newsletterConfirmEmail(d: { locale: Loc; confirmUrl: string }) {
  const ka = d.locale === 'ka'
  const subject = ka ? 'დაადასტურეთ გამოწერა — Aura Plus' : 'Confirm your Aura Plus newsletter subscription'
  const body = ka
    ? `<p>დააჭირეთ ღილაკს გამოწერის დასადასტურებლად. თუ ეს თქვენ არ მოგითხოვიათ, უბრალოდ უგულებელყავით ეს წერილი.</p>`
    : `<p>Press the button to confirm your subscription. If you did not ask for this, ignore this email and nothing will happen.</p>`
  return {
    subject,
    html: layout(subject, `${body}<p><a href="${esc(d.confirmUrl)}" style="display:inline-block;background:#0F3B2E;color:#fff;text-decoration:none;padding:12px 20px;border-radius:999px">${ka ? 'დადასტურება' : 'Confirm subscription'}</a></p>`),
    text: `${subject}\n${d.confirmUrl}`,
  }
}

export function alertEmail(subject: string, detail: string) {
  return { subject: `[Aura Plus alert] ${subject}`, html: layout(subject, `<p>${esc(detail)}</p>`), text: detail }
}

export function dataRequestBusinessEmail(d: { reference: string; kind: string; email: string; name?: string | null; details?: string | null }) {
  const subject = `Data rights request ${d.reference} — ${d.kind}`
  return {
    subject,
    html: layout(subject, `${rows([['Reference', d.reference], ['Request', d.kind], ['Email', d.email], ['Name', d.name], ['Details', d.details]])}<p>Verify the requester's identity before disclosing or deleting any data.</p>`),
    text: subject,
  }
}
