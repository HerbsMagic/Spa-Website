import configPromise from '@payload-config'
import { headers } from 'next/headers'
import { getPayload } from 'payload'
import { hasRole } from '@/access/roles'
import { audit } from '@/lib/audit'
import { getPrivate } from '@/server/storage'

export const dynamic = 'force-dynamic'

/** Staff invoice download (owner/operations/analyst), audited. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers: await headers() })
  if (!user || !hasRole(user as never, 'owner', 'operations', 'analyst')) return new Response('Forbidden', { status: 403 })
  if (!/^\d+$/.test(id)) return new Response('Not found', { status: 404 })
  const invoice = await payload.findByID({ collection: 'invoices', id: Number(id), overrideAccess: true, showHiddenFields: true }).catch(() => null)
  if (!invoice?.filePath) return new Response('Not found', { status: 404 })
  await audit(payload, { action: 'invoice.download', entity: 'invoices', entityId: invoice.id, actor: { id: user.id, email: (user as { email?: string }).email } })
  const pdf = await getPrivate(invoice.filePath)
  return new Response(new Uint8Array(pdf), {
    headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `inline; filename="${invoice.number}.pdf"`, 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' },
  })
}
