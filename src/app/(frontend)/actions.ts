'use server'

import configPromise from '@payload-config'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'
import { z } from 'zod'
import { isLocale } from '@/lib/locales'
import { siteUrl } from '@/lib/env'
import { hashToken, randomToken } from '@/lib/tokens'
import { queueEmail, recipientsFor } from '@/server/email/outbox'
import {
  dataRequestBusinessEmail,
  enquiryBusinessEmail,
  enquiryCustomerEmail,
  newsletterConfirmEmail,
} from '@/server/email/templates'
import { CheckoutUnavailable, createOrder, findOrderByToken, giftOrderSchema, InputError, orderPagePath, serviceOrderSchema, startPayment } from '@/server/orders'
import { availableDays, getSlots, isDate } from '@/server/availability'
import { rateLimit } from '@/server/rate-limit'

export type FormState = {
  status: 'idle' | 'ok' | 'error'
  errors?: Record<string, string>
  message?: string
  reference?: string
}

const payloadP = () => getPayload({ config: configPromise })
const str = (fd: FormData, k: string) => String(fd.get(k) ?? '').trim()
const ref = (prefix: string) => `${prefix}-${Date.now().toString(36).toUpperCase()}-${randomToken(3).toUpperCase().replace(/[^A-Z0-9]/g, 'X')}`

function fieldErrors(err: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {}
  for (const i of err.issues) {
    const k = String(i.path[0] ?? 'form')
    if (!out[k]) out[k] = k
  }
  return out
}

const phone = z
  .string()
  .trim()
  .max(30)
  .regex(/^[+\d][\d\s()-]{5,}$/)
  .optional()
  .or(z.literal(''))

const enquirySchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().toLowerCase().email().max(200),
  phone,
  message: z.string().trim().min(2).max(2000),
  preferredContact: z.enum(['email', 'phone', 'whatsapp']).default('email'),
  privacy: z.literal('on'),
  kind: z.enum(['general', 'procedure', 'program']),
  procedureId: z.coerce.number().int().positive().optional(),
  programId: z.coerce.number().int().positive().optional(),
  subjectLine: z.string().trim().max(200).optional(),
  sourcePath: z.string().max(300).optional(),
  locale: z.string().refine(isLocale),
})

export async function submitEnquiry(_prev: FormState, fd: FormData): Promise<FormState> {
  if (str(fd, 'website')) return { status: 'ok' } // honeypot: pretend success to bots
  if (!(await rateLimit('enquiry', 5, 60_000))) return { status: 'error', message: 'rate' }
  const parsed = enquirySchema.safeParse({
    name: str(fd, 'name'),
    email: str(fd, 'email'),
    phone: str(fd, 'phone'),
    message: str(fd, 'message'),
    preferredContact: str(fd, 'preferredContact') || 'email',
    privacy: fd.get('privacy') ?? undefined,
    kind: str(fd, 'kind') || 'general',
    procedureId: str(fd, 'procedureId') || undefined,
    programId: str(fd, 'programId') || undefined,
    subjectLine: str(fd, 'subjectLine') || undefined,
    sourcePath: str(fd, 'sourcePath') || undefined,
    locale: str(fd, 'locale'),
  })
  if (!parsed.success) return { status: 'error', errors: fieldErrors(parsed.error) }
  const d = parsed.data
  try {
    const payload = await payloadP()
    const reference = ref('EQ')
    const transactionID = await payload.db.beginTransaction()
    const req = { transactionID } as never
    try {
      const enquiry = await payload.create({
        collection: 'enquiries',
        overrideAccess: true,
        req,
        data: {
          reference,
          kind: d.kind,
          status: 'new',
          name: d.name,
          email: d.email,
          phone: d.phone || null,
          message: d.message,
          preferredContact: d.preferredContact,
          procedure: d.procedureId ?? null,
          program: d.programId ?? null,
          sourcePath: d.sourcePath ?? null,
          locale: d.locale,
          privacyAcknowledgedAt: new Date().toISOString(),
        },
      })
      const mail = { reference, kind: d.kind, name: d.name, email: d.email, phone: d.phone, message: d.message, locale: d.locale as 'ka', sourcePath: d.sourcePath, subjectLine: d.subjectLine }
      await queueEmail(payload, { template: 'enquiry-business', to: await recipientsFor(payload, 'enquiryRecipients'), ...enquiryBusinessEmail(mail), enquiryId: enquiry.id, dedupeKey: `enq-biz:${enquiry.id}` }, req)
      await queueEmail(payload, { template: 'enquiry-customer', to: d.email, ...enquiryCustomerEmail(mail), locale: d.locale, enquiryId: enquiry.id, dedupeKey: `enq-cust:${enquiry.id}` }, req)
      if (transactionID) await payload.db.commitTransaction(transactionID)
    } catch (e) {
      if (transactionID) await payload.db.rollbackTransaction(transactionID)
      throw e
    }
    return { status: 'ok', reference }
  } catch (err) {
    console.error('[enquiry] failed', (err as Error).message)
    return { status: 'error', message: 'server' }
  }
}

const corporateSchema = z.object({
  company: z.string().trim().min(2).max(160),
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().toLowerCase().email().max(200),
  phone: z.string().trim().min(6).max(30).regex(/^[+\d][\d\s()-]{5,}$/),
  employeeCount: z.string().trim().max(20).optional(),
  services: z.array(z.string().max(60)).max(12),
  message: z.string().trim().max(2000).optional(),
  privacy: z.literal('on'),
  locale: z.string().refine(isLocale),
})

export async function submitCorporate(_prev: FormState, fd: FormData): Promise<FormState> {
  if (str(fd, 'website')) return { status: 'ok' }
  if (!(await rateLimit('corporate', 5, 60_000))) return { status: 'error', message: 'rate' }
  const parsed = corporateSchema.safeParse({
    company: str(fd, 'company'),
    name: str(fd, 'name'),
    email: str(fd, 'email'),
    phone: str(fd, 'phone'),
    employeeCount: str(fd, 'employeeCount') || undefined,
    services: fd.getAll('services').map(String),
    message: str(fd, 'message') || undefined,
    privacy: fd.get('privacy') ?? undefined,
    locale: str(fd, 'locale'),
  })
  if (!parsed.success) return { status: 'error', errors: fieldErrors(parsed.error) }
  const d = parsed.data
  try {
    const payload = await payloadP()
    const reference = ref('CORP')
    const enquiry = await payload.create({
      collection: 'enquiries',
      overrideAccess: true,
      data: {
        reference,
        kind: 'corporate',
        status: 'new',
        name: d.name,
        email: d.email,
        phone: d.phone,
        company: d.company,
        employeeCount: d.employeeCount ?? null,
        servicesOfInterest: d.services,
        message: d.message ?? null,
        locale: d.locale,
        sourcePath: `/${d.locale}/business`,
        privacyAcknowledgedAt: new Date().toISOString(),
      },
    })
    const mail = { reference, kind: 'corporate', name: d.name, email: d.email, phone: d.phone, company: d.company, employeeCount: d.employeeCount, services: d.services, message: d.message, locale: d.locale as 'ka' }
    await queueEmail(payload, { template: 'corporate-business', to: await recipientsFor(payload, 'corporateRecipients'), ...enquiryBusinessEmail(mail), enquiryId: enquiry.id, dedupeKey: `corp-biz:${enquiry.id}` })
    await queueEmail(payload, { template: 'corporate-customer', to: d.email, ...enquiryCustomerEmail(mail), locale: d.locale, enquiryId: enquiry.id, dedupeKey: `corp-cust:${enquiry.id}` })
    return { status: 'ok', reference }
  } catch (err) {
    console.error('[corporate] failed', (err as Error).message)
    return { status: 'error', message: 'server' }
  }
}

const checkoutFields = (fd: FormData) => ({
  idempotencyKey: str(fd, 'idempotencyKey'),
  locale: str(fd, 'locale'),
  customerType: str(fd, 'customerType') || 'individual',
  purchaserName: str(fd, 'purchaserName'),
  purchaserEmail: str(fd, 'purchaserEmail'),
  purchaserPhone: str(fd, 'purchaserPhone'),
  companyName: str(fd, 'companyName'),
  companyId: str(fd, 'companyId'),
  companyAddress: str(fd, 'companyAddress'),
  companyContact: str(fd, 'companyContact'),
  method: str(fd, 'method'),
  acceptTerms: fd.get('acceptTerms') ?? undefined,
})

/** Create the order, then send card payers to the gateway and bank-transfer payers to their order page. */
async function placeOrder(input: Parameters<typeof createOrder>[1], tag: string): Promise<FormState> {
  let target: string
  try {
    const payload = await payloadP()
    const order = await createOrder(payload, input)
    const orderPage = orderPagePath(input.locale, order.accessToken)
    if (order.method === 'bank_transfer') {
      target = `${orderPage}?placed=1`
    } else {
      try {
        const { redirectUrl } = await startPayment(payload, order.orderId, order.accessToken)
        target = redirectUrl ?? orderPage
      } catch (err) {
        // Order is saved; the customer can retry payment from the order page.
        console.error(`[${tag}] payment start failed`, (err as Error).message)
        target = `${orderPage}?failed=1`
      }
    }
  } catch (err) {
    if (err instanceof CheckoutUnavailable) return { status: 'error', message: 'unavailable' }
    if (err instanceof InputError) return { status: 'error', message: err.message }
    console.error(`[${tag}] order failed`, (err as Error).message)
    return { status: 'error', message: 'generic' }
  }
  redirect(target)
}

export async function submitGiftOrder(_prev: FormState, fd: FormData): Promise<FormState> {
  if (str(fd, 'website')) return { status: 'error', message: 'generic' }
  if (!(await rateLimit('gift', 6, 60_000))) return { status: 'error', message: 'rate' }
  const parsed = giftOrderSchema.safeParse({
    ...checkoutFields(fd),
    kind: 'gift_card',
    denominationId: str(fd, 'denominationId'),
    quantity: str(fd, 'quantity') || 1,
    purpose: str(fd, 'purpose'),
    recipientName: str(fd, 'recipientName'),
    recipientEmail: str(fd, 'recipientEmail'),
    personalMessage: str(fd, 'personalMessage'),
  })
  if (!parsed.success) return { status: 'error', errors: fieldErrors(parsed.error) }
  return placeOrder(parsed.data, 'gift')
}

export async function submitBooking(_prev: FormState, fd: FormData): Promise<FormState> {
  if (str(fd, 'website')) return { status: 'error', message: 'generic' }
  if (!(await rateLimit('booking', 6, 60_000))) return { status: 'error', message: 'rate' }
  const parsed = serviceOrderSchema.safeParse({
    ...checkoutFields(fd),
    kind: 'service',
    procedureId: str(fd, 'procedureId'),
    minutes: str(fd, 'minutes'),
    specialistId: str(fd, 'specialistId') || undefined,
    date: str(fd, 'date'),
    time: str(fd, 'time'),
    notes: str(fd, 'notes'),
  })
  if (!parsed.success) return { status: 'error', errors: fieldErrors(parsed.error) }
  return placeOrder(parsed.data, 'booking')
}

const slotQuery = z.object({
  procedureId: z.coerce.number().int().positive(),
  minutes: z.coerce.number().int().positive().max(600),
  specialistId: z.coerce.number().int().positive().nullable(),
  date: z.string().refine(isDate),
})

/** Free start times (Tbilisi, HH:MM) for a day. */
export async function fetchSlots(input: z.input<typeof slotQuery>): Promise<string[]> {
  const q = slotQuery.safeParse(input)
  if (!q.success) return []
  if (!(await rateLimit('slots', 120, 60_000))) return []
  return getSlots(await payloadP(), q.data)
}

/** Days (YYYY-MM-DD) with at least one free time, from `from` for `days` days. */
export async function fetchDays(input: z.input<typeof slotQuery> & { days: number }): Promise<string[]> {
  const q = slotQuery.safeParse({ ...input, date: input.date })
  if (!q.success) return []
  if (!(await rateLimit('days', 60, 60_000))) return []
  return availableDays(await payloadP(), { ...q.data, from: q.data.date, days: Math.min(42, Math.max(1, Number(input.days) || 31)) })
}

export async function retryPayment(fd: FormData) {
  const token = str(fd, 'token')
  const locale = isLocale(str(fd, 'locale')) ? str(fd, 'locale') : 'ka'
  const page = orderPagePath(locale, token)
  if (!(await rateLimit('pay-retry', 6, 60_000))) redirect(`${page}?failed=1`)
  const payload = await payloadP()
  const order = await findOrderByToken(payload, token)
  if (!order) redirect(`/${locale}/gift-cards`)
  let target = page
  try {
    const { redirectUrl } = await startPayment(payload, order.id as number, token)
    if (redirectUrl) target = redirectUrl
  } catch (err) {
    console.error('[order] retry failed', (err as Error).message)
    target += '?failed=1'
  }
  redirect(target)
}

const NEWSLETTER_CONSENT_VERSION = 'newsletter-2026-11-v1'

export async function subscribeNewsletter(_prev: FormState, fd: FormData): Promise<FormState> {
  if (str(fd, 'website')) return { status: 'ok' }
  if (!(await rateLimit('newsletter', 5, 60_000))) return { status: 'error', message: 'rate' }
  const email = z.string().trim().toLowerCase().email().max(200).safeParse(str(fd, 'email'))
  const locale = isLocale(str(fd, 'locale')) ? str(fd, 'locale') : 'ka'
  if (!email.success) return { status: 'error', errors: { email: 'email' } }
  if (fd.get('consent') !== 'on') return { status: 'error', errors: { consent: 'consent' } }
  const consentText = str(fd, 'consentText').slice(0, 500)
  try {
    const payload = await payloadP()
    const confirm = randomToken()
    const unsub = randomToken()
    const existing = await payload.find({ collection: 'newsletter-subscribers', where: { email: { equals: email.data } }, overrideAccess: true, limit: 1 })
    const prev = existing.docs[0]
    if (prev?.status === 'confirmed') return { status: 'ok' } // do not reveal whether an address is subscribed
    const data = {
      email: email.data,
      name: str(fd, 'name').slice(0, 80) || null,
      status: 'pending' as const,
      locale,
      consentText,
      consentVersion: NEWSLETTER_CONSENT_VERSION,
      consentAt: new Date().toISOString(),
      confirmTokenHash: hashToken(confirm),
      unsubscribeTokenHash: hashToken(unsub),
    }
    const sub = prev
      ? await payload.update({ collection: 'newsletter-subscribers', id: prev.id, overrideAccess: true, data })
      : await payload.create({ collection: 'newsletter-subscribers', overrideAccess: true, data })
    const confirmUrl = `${siteUrl()}/${locale}/newsletter/confirm?token=${confirm}&u=${unsub}`
    await queueEmail(payload, { template: 'newsletter-confirm', to: email.data, ...newsletterConfirmEmail({ locale: locale as 'ka', confirmUrl }), locale, dedupeKey: `nl:${sub.id}:${hashToken(confirm).slice(0, 12)}` })
    return { status: 'ok' }
  } catch (err) {
    console.error('[newsletter] failed', (err as Error).message)
    return { status: 'error', message: 'server' }
  }
}

const dsrSchema = z.object({
  name: z.string().trim().max(120).optional(),
  email: z.string().trim().toLowerCase().email().max(200),
  kind: z.enum(['access', 'correction', 'deletion', 'restriction', 'objection', 'portability', 'marketing_opt_out']),
  details: z.string().trim().max(2000).optional(),
  privacy: z.literal('on'),
  locale: z.string().refine(isLocale),
})

export async function submitDataRequest(_prev: FormState, fd: FormData): Promise<FormState> {
  if (str(fd, 'website')) return { status: 'ok' }
  if (!(await rateLimit('dsr', 3, 60_000))) return { status: 'error', message: 'rate' }
  const parsed = dsrSchema.safeParse({
    name: str(fd, 'name') || undefined,
    email: str(fd, 'email'),
    kind: str(fd, 'kind'),
    details: str(fd, 'details') || undefined,
    privacy: fd.get('privacy') ?? undefined,
    locale: str(fd, 'locale'),
  })
  if (!parsed.success) return { status: 'error', errors: fieldErrors(parsed.error) }
  const d = parsed.data
  try {
    const payload = await payloadP()
    const reference = ref('DSR')
    const r = await payload.create({
      collection: 'data-requests',
      overrideAccess: true,
      data: { reference, email: d.email, name: d.name ?? null, kind: d.kind, details: d.details ?? null, status: 'received', locale: d.locale, dueBy: new Date(Date.now() + 30 * 864e5).toISOString() },
    })
    if (d.kind === 'marketing_opt_out') {
      await payload.update({ collection: 'newsletter-subscribers', where: { email: { equals: d.email } }, overrideAccess: true, data: { status: 'unsubscribed', unsubscribedAt: new Date().toISOString() } })
    }
    await queueEmail(payload, { template: 'dsr-business', to: await recipientsFor(payload, 'privacyRecipients'), ...dataRequestBusinessEmail({ reference, kind: d.kind, email: d.email, name: d.name, details: d.details }), dedupeKey: `dsr:${r.id}` })
    return { status: 'ok', reference }
  } catch (err) {
    console.error('[dsr] failed', (err as Error).message)
    return { status: 'error', message: 'server' }
  }
}

const consentSchema = z.object({
  consentId: z.string().uuid(),
  analytics: z.boolean(),
  marketing: z.boolean(),
  externalMedia: z.boolean(),
  action: z.enum(['accept_all', 'reject_non_essential', 'custom', 'withdraw']),
  version: z.string().max(40),
  locale: z.string().max(5),
})

export async function recordConsent(input: z.input<typeof consentSchema>) {
  if (!(await rateLimit('consent', 20, 60_000))) return
  const d = consentSchema.safeParse(input)
  if (!d.success) return
  const payload = await payloadP()
  await payload.create({ collection: 'consent-records', overrideAccess: true, data: { ...d.data, necessary: true } })
}
