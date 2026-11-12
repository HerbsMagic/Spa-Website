import { formatMoney } from '@/lib/money'

/*
 * Customer and staff notifications for orders (gift cards and bookings), in the
 * language stored on the order (spec §12, NOT-001..004). The bank-transfer
 * acknowledgement text is the client-approved wording from spec §12.1/§12.2.
 */

type Loc = 'ka' | 'en'
export type NoticeKind =
  | 'received'
  | 'payment_success'
  | 'payment_failed'
  | 'bank_verified'
  | 'confirmed'
  | 'clarification'
  | 'rejected'
  | 'cancelled'

export type NoticeData = {
  kind: 'gift_card' | 'service'
  reference: string
  locale: string
  name: string
  lines: { description: string; quantity: number; unitMinor: number }[]
  totalMinor: number
  paymentMethod?: string | null
  orderUrl: string
  isTest?: boolean
  appointment?: { when: string; specialist?: string | null } | null
  bank?: { bankName?: string | null; iban?: string | null; holder?: string | null } | null
  reason?: string | null
  supportEmail?: string | null
  supportPhone?: string | null
}

const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

function layout(title: string, bodyHtml: string) {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(title)}</title></head>
<body style="margin:0;background:#FAF7F1;font-family:'Noto Sans Georgian','Noto Sans',Arial,sans-serif;color:#172A3A">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:14px">
<tr><td style="padding:28px 32px 4px;font-size:13px;letter-spacing:.32em;color:#172A3A">AURA PLUS</td></tr>
<tr><td style="padding:0 32px 8px;font-size:10px;letter-spacing:.22em;color:#B8836A">HEALTH &amp; WELLNESS CENTRE</td></tr>
<tr><td style="padding:12px 32px 28px;font-size:15px;line-height:1.6">${bodyHtml}</td></tr>
</table>
<p style="font-size:12px;color:#55606B;margin:16px 0 0">Aura Plus · 28 Irakli Abashidze St., Tbilisi · www.auraplus.ge</p>
</td></tr></table></body></html>`
}

const T = {
  en: {
    received: {
      subject: 'Your Aura Plus order has been received',
      bank: [
        'Thank you for choosing Aura Plus.',
        'We have received your order and registered your payment details.',
        'If you selected bank transfer, your payment will be verified during our next business hours.',
        'Your order confirmation will follow once our team has reviewed and approved your order.',
        'Thank you for your patience. We look forward to welcoming you to Aura Plus.',
      ],
      card: [
        'Thank you for choosing Aura Plus.',
        'We have received your order. Payment is confirmed only when our payment provider confirms it — if you did not finish paying, use the link below.',
        'Your order confirmation will follow once our team has reviewed and approved your order.',
      ],
    },
    payment_success: { subject: 'Payment received', body: ['Thank you — your payment has been received. Your invoice is attached.', 'Your order is now with our team for review. We will confirm it shortly.'] },
    payment_failed: { subject: 'Payment was not completed', body: ['Your card payment was not completed and you have not been charged by us.', 'You can try again, or choose another payment method, from your order page.'] },
    bank_verified: { subject: 'Bank transfer verified', body: ['We have verified your bank transfer. Thank you.', 'Your order is now with our team for review. We will confirm it shortly.'] },
    confirmed: {
      subject: 'Your order is confirmed',
      gift: ['Good news — the Aura Plus team has confirmed your order. We are preparing your gift card and will contact you about delivery.'],
      service: ['Good news — the Aura Plus team has confirmed your appointment. We look forward to welcoming you.', 'Need to change it? Please tell us at least 24 hours before your appointment.'],
    },
    clarification: { subject: 'We need a little more information', body: ['Before we can confirm your order, our team needs a little more information:'] },
    rejected: { subject: 'About your order', body: ['We are sorry — we are unable to accept this order.', 'If you have already paid, we will refund you through the original payment method in line with our refund policy.'] },
    cancelled: { subject: 'Your order has been cancelled', body: ['Your order has been cancelled. If you did not expect this, please contact us.'] },
    k: { ref: 'Order reference', items: 'Items', total: 'Total', when: 'Appointment', with: 'Specialist', bank: 'Bank', iban: 'IBAN', holder: 'Account holder', payRef: 'Payment reference', reason: 'Message from our team', view: 'View your order', contact: 'Questions? Contact us' },
    bankHeading: 'Bank transfer details',
  },
  ka: {
    received: {
      subject: 'თქვენი შეკვეთა მიღებულია | Aura Plus',
      bank: [
        'გმადლობთ, რომ აირჩიეთ Aura Plus.',
        'თქვენი შეკვეთა მიღებულია და გადახდის შესახებ ინფორმაცია დარეგისტრირებულია.',
        'თუ გადახდის მეთოდად საბანკო გადარიცხვა აირჩიეთ, თანხის ჩარიცხვა გადამოწმდება ჩვენი მომდევნო სამუშაო საათების განმავლობაში.',
        'შეკვეთის დადასტურებას მიიღებთ მას შემდეგ, რაც ჩვენი გუნდი განიხილავს და დაამტკიცებს თქვენს შეკვეთას.',
        'გმადლობთ მოთმინებისა და ნდობისთვის. მოხარულები ვიქნებით, გიმასპინძლოთ Aura Plus-ში.',
      ],
      card: [
        'გმადლობთ, რომ აირჩიეთ Aura Plus.',
        'თქვენი შეკვეთა მიღებულია. გადახდა დადასტურებულად ითვლება მხოლოდ გადახდის პროვაიდერის დადასტურების შემდეგ — თუ გადახდა არ დაგისრულებიათ, გამოიყენეთ ქვემოთ მოცემული ბმული.',
        'შეკვეთის დადასტურებას მიიღებთ მას შემდეგ, რაც ჩვენი გუნდი განიხილავს და დაამტკიცებს თქვენს შეკვეთას.',
      ],
    },
    payment_success: { subject: 'გადახდა მიღებულია', body: ['გმადლობთ — თქვენი გადახდა მიღებულია. ინვოისი თან ერთვის.', 'შეკვეთას ახლა განიხილავს ჩვენი გუნდი და მალე დაგიდასტურებთ.'] },
    payment_failed: { subject: 'გადახდა ვერ დასრულდა', body: ['ბარათით გადახდა ვერ დასრულდა და თანხა ჩვენ მიერ არ ჩამოგეჭრათ.', 'შეგიძლიათ სცადოთ ხელახლა ან აირჩიოთ სხვა მეთოდი შეკვეთის გვერდზე.'] },
    bank_verified: { subject: 'საბანკო გადარიცხვა დადასტურებულია', body: ['თქვენი საბანკო გადარიცხვა გადამოწმებულია. გმადლობთ.', 'შეკვეთას ახლა განიხილავს ჩვენი გუნდი და მალე დაგიდასტურებთ.'] },
    confirmed: {
      subject: 'თქვენი შეკვეთა დადასტურებულია',
      gift: ['Aura Plus-ის გუნდმა თქვენი შეკვეთა დაადასტურა. ვამზადებთ სასაჩუქრე ბარათს და დაგიკავშირდებით მისი გადაცემის შესახებ.'],
      service: ['Aura Plus-ის გუნდმა თქვენი ვიზიტი დაადასტურა. მოხარულები ვიქნებით, გიმასპინძლოთ.', 'ცვლილებისთვის გთხოვთ, შეგვატყობინოთ ვიზიტამდე მინიმუმ 24 საათით ადრე.'],
    },
    clarification: { subject: 'გვჭირდება დამატებითი ინფორმაცია', body: ['შეკვეთის დასადასტურებლად ჩვენს გუნდს დამატებითი ინფორმაცია სჭირდება:'] },
    rejected: { subject: 'თქვენი შეკვეთის შესახებ', body: ['სამწუხაროდ, ამ შეკვეთის მიღებას ვერ ვახერხებთ.', 'თუ თანხა უკვე გადაიხადეთ, დაგიბრუნებთ გადახდის თავდაპირველი მეთოდით, თანხის დაბრუნების პოლიტიკის შესაბამისად.'] },
    cancelled: { subject: 'შეკვეთა გაუქმებულია', body: ['თქვენი შეკვეთა გაუქმებულია. თუ ეს მოულოდნელია, დაგვიკავშირდით.'] },
    k: { ref: 'შეკვეთის ნომერი', items: 'პროდუქტი / მომსახურება', total: 'ჯამი', when: 'ვიზიტი', with: 'სპეციალისტი', bank: 'ბანკი', iban: 'IBAN', holder: 'ანგარიშის მფლობელი', payRef: 'გადახდის დანიშნულება', reason: 'შეტყობინება ჩვენი გუნდისგან', view: 'შეკვეთის ნახვა', contact: 'კითხვები? დაგვიკავშირდით' },
    bankHeading: 'საბანკო გადარიცხვის რეკვიზიტები',
  },
}

const table = (pairs: [string, unknown][]) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:12px 0 16px;font-size:14px">${pairs
    .filter(([, v]) => v !== null && v !== undefined && v !== '')
    .map(([k, v]) => `<tr><td style="padding:6px 0;color:#55606B;width:40%;vertical-align:top">${esc(k)}</td><td style="padding:6px 0">${esc(v)}</td></tr>`)
    .join('')}</table>`

export function orderNotice(n: NoticeKind, d: NoticeData) {
  const loc: Loc = d.locale === 'ka' ? 'ka' : 'en'
  const c = T[loc]
  const money = (m: number) => formatMoney(m, 'GEL', loc)
  const isBank = d.paymentMethod === 'bank_transfer'
  let subject: string
  let paras: string[]
  switch (n) {
    case 'received':
      subject = c.received.subject
      paras = isBank ? c.received.bank : c.received.card
      break
    case 'confirmed':
      subject = c.confirmed.subject
      paras = d.kind === 'service' ? c.confirmed.service : c.confirmed.gift
      break
    default:
      subject = c[n].subject
      paras = c[n].body
  }
  subject = `${d.isTest ? '[TEST] ' : ''}${subject} — ${d.reference}`
  const items = d.lines.map((l) => `${l.description}${l.quantity > 1 ? ` × ${l.quantity}` : ''}`).join('; ')
  const summary = table([
    [c.k.ref, d.reference],
    [c.k.items, items],
    [c.k.when, d.appointment?.when],
    [c.k.with, d.appointment?.specialist],
    [c.k.total, money(d.totalMinor)],
  ])
  const bank =
    n === 'received' && isBank && d.bank?.iban
      ? `<p style="margin:16px 0 4px;font-weight:600">${esc(c.bankHeading)}</p>${table([
          [c.k.bank, d.bank.bankName],
          [c.k.holder, d.bank.holder],
          [c.k.iban, d.bank.iban],
          [c.k.payRef, d.reference],
          [c.k.total, money(d.totalMinor)],
        ])}`
      : ''
  const reason = d.reason && (n === 'clarification' || n === 'rejected' || n === 'cancelled') ? `<p style="background:#F3EEE4;border-radius:10px;padding:12px 14px"><strong>${esc(c.k.reason)}:</strong><br>${esc(d.reason)}</p>` : ''
  const contact = d.supportEmail || d.supportPhone ? `<p style="font-size:13px;color:#55606B">${esc(c.k.contact)}: ${esc([d.supportEmail, d.supportPhone].filter(Boolean).join(' · '))}</p>` : ''
  const html = layout(
    subject,
    `<p style="font-size:17px;margin:0 0 10px">${esc(d.name)},</p>${paras.map((p) => `<p>${esc(p)}</p>`).join('')}${reason}${summary}${bank}
<p><a href="${esc(d.orderUrl)}" style="display:inline-block;background:#172A3A;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:999px">${esc(c.k.view)}</a></p>${contact}`,
  )
  const text = [
    `${d.name},`,
    ...paras,
    d.reason ? `${c.k.reason}: ${d.reason}` : '',
    `${c.k.ref}: ${d.reference}`,
    `${c.k.items}: ${items}`,
    d.appointment ? `${c.k.when}: ${d.appointment.when}` : '',
    `${c.k.total}: ${money(d.totalMinor)}`,
    bank && d.bank ? `${c.k.iban}: ${d.bank.iban} (${c.k.payRef}: ${d.reference})` : '',
    `${c.k.view}: ${d.orderUrl}`,
  ]
    .filter(Boolean)
    .join('\n')
  return { subject, html, text }
}

/** Staff alert: a new order, or a paid order awaiting review. */
export function staffOrderNotice(stage: 'new' | 'paid', d: NoticeData & { purchaserEmail: string; customerType: string; companyName?: string | null; adminUrl: string }) {
  const what = d.kind === 'service' ? 'booking' : 'gift card order'
  const subject = `${d.isTest ? '[TEST] ' : ''}${stage === 'paid' ? `Paid — please review ${d.reference}` : `New ${what} ${d.reference}${d.paymentMethod === 'bank_transfer' ? ' (bank transfer to verify)' : ''}`}`
  const html = layout(
    subject,
    `<p style="font-size:17px;margin:0 0 8px">${esc(subject)}</p>${table([
      ['Type', what],
      ['Customer', `${d.name} <${d.purchaserEmail}>`],
      ['Customer type', d.customerType],
      ['Company', d.companyName],
      ['Items', d.lines.map((l) => `${l.description} × ${l.quantity}`).join('; ')],
      ['Appointment', d.appointment?.when],
      ['Specialist', d.appointment?.specialist ?? (d.kind === 'service' ? 'No preference' : null)],
      ['Payment method', d.paymentMethod],
      ['Total', formatMoney(d.totalMinor, 'GEL', 'en')],
    ])}
<p>${stage === 'paid' ? 'Payment is verified. Review the order and use <strong>Confirm order</strong> or <strong>Reject</strong>.' : d.paymentMethod === 'bank_transfer' ? 'Check the bank account (not just the SMS). When the amount and reference match, use <strong>Mark bank transfer verified</strong>.' : 'Card payment is confirmed automatically by the gateway.'}</p>
<p><a href="${esc(d.adminUrl)}">Open in admin</a></p>`,
  )
  return { subject, html, text: `${subject}\n${d.adminUrl}` }
}
