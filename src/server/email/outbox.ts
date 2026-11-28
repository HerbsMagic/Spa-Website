import type { Payload, PayloadRequest } from 'payload'
import { runJobsSoon } from '@/server/jobs-kick'

export type QueueEmailInput = {
  template: string
  to: string | string[]
  subject: string
  html: string
  text: string
  locale?: string
  orderId?: number | string
  enquiryId?: number | string
  attachInvoiceId?: number | string
  /** Same key = same email; prevents duplicates when a request is retried. */
  dedupeKey: string
}

/**
 * Persist the email and queue a send job in the same transaction as the business
 * record (transactional outbox). If SMTP is down, the order/enquiry is still saved
 * and the job retries with backoff.
 */
export async function queueEmail(payload: Payload, input: QueueEmailInput, req?: Partial<PayloadRequest>) {
  const recipients = (Array.isArray(input.to) ? input.to : [input.to]).filter(Boolean)
  const created: (string | number)[] = []
  for (const to of recipients) {
    const dedupeKey = `${input.dedupeKey}:${to.toLowerCase()}`
    const existing = await payload.find({
      collection: 'notifications',
      where: { dedupeKey: { equals: dedupeKey } },
      limit: 1,
      overrideAccess: true,
      req,
    })
    if (existing.docs[0]) continue
    const n = await payload.create({
      collection: 'notifications',
      overrideAccess: true,
      req,
      data: {
        template: input.template,
        to,
        subject: input.subject,
        html: input.html,
        text: input.text,
        locale: input.locale,
        order: input.orderId as number | undefined,
        enquiry: input.enquiryId as number | undefined,
        attachInvoice: input.attachInvoiceId as number | undefined,
        dedupeKey,
        status: 'queued',
      },
    })
    await payload.jobs.queue({ task: 'sendEmail', input: { notificationId: String(n.id) }, req: req as PayloadRequest | undefined })
    created.push(n.id)
  }
  if (created.length) await runJobsSoon(payload)
  return created
}

export async function recipientsFor(
  payload: Payload,
  key: 'orderRecipients' | 'enquiryRecipients' | 'corporateRecipients' | 'privacyRecipients' | 'alertRecipients',
): Promise<string[]> {
  const settings = await payload.findGlobal({ slug: 'notification-settings', overrideAccess: true })
  const list = ((settings as unknown as Record<string, unknown>)[key] as { email: string }[] | undefined)?.map((r) => r.email) ?? []
  if (list.length) return list
  if (key !== 'alertRecipients') {
    const fallback = ((settings as unknown as Record<string, unknown>).alertRecipients as { email: string }[] | undefined)?.map((r) => r.email) ?? []
    if (fallback.length) return fallback
  }
  const site = await payload.findGlobal({ slug: 'site-settings', overrideAccess: true })
  return site.email ? [site.email] : []
}
