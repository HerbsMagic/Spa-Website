import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { findOrderByToken } from '@/server/orders'
import { getPrivate } from '@/server/storage'

export const dynamic = 'force-dynamic'

/** Private invoice download: requires the order's high-entropy access token. */
export async function GET(_req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const payload = await getPayload({ config: configPromise })
  const order = await findOrderByToken(payload, token)
  if (!order) return new Response('Not found', { status: 404 })
  const inv = await payload.find({ collection: 'invoices', where: { order: { equals: order.id } }, limit: 1, overrideAccess: true, showHiddenFields: true })
  const invoice = inv.docs[0]
  if (!invoice?.filePath) return new Response('Invoice not ready', { status: 404 })
  const pdf = await getPrivate(invoice.filePath)
  return new Response(new Uint8Array(pdf), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${invoice.number}.pdf"`,
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex, nofollow',
      'Referrer-Policy': 'no-referrer',
    },
  })
}
