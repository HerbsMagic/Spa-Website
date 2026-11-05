import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { applyProviderState, recordProviderEvent } from '@/server/orders'
import { paymentAdapter } from '@/server/payments'

export const dynamic = 'force-dynamic'

/**
 * Provider callback. The raw body is verified BEFORE parsing (BOG signs the
 * exact bytes). Even a valid callback only triggers a server-to-server status
 * fetch; that authoritative state is what changes the order.
 */
export async function POST(req: Request, { params }: { params: Promise<{ provider: string }> }) {
  const { provider } = await params
  const adapter = paymentAdapter()
  if (!adapter || adapter.id !== provider) return new Response('Unknown provider', { status: 404 })
  const raw = await req.text()
  if (raw.length > 64_000) return new Response('Too large', { status: 413 })
  const payload = await getPayload({ config: configPromise })

  let parsed: Awaited<ReturnType<typeof adapter.parseCallback>>
  try {
    parsed = await adapter.parseCallback(raw, req.headers)
  } catch (err) {
    payload.logger.warn({ msg: 'payment callback rejected', provider, reason: (err as Error).message })
    return new Response('Invalid callback', { status: 400 })
  }

  const event = await recordProviderEvent(payload, {
    provider,
    kind: 'callback',
    dedupeKey: parsed.eventId,
    providerOrderId: parsed.providerOrderId,
    signatureVerified: parsed.signatureVerified,
    payload: { size: raw.length },
  })
  if (event.duplicate) return new Response('OK (duplicate)', { status: 200 })

  try {
    const state = await adapter.getPaymentState(parsed.providerOrderId)
    const result = await applyProviderState(payload, state, 'callback')
    if (event.id) {
      await payload.db.updateOne({
        collection: 'payment-events',
        id: event.id,
        data: { verified: true, providerStatus: state.rawStatus, outcome: result.outcome, processedAt: new Date().toISOString() },
      })
    }
    return new Response('OK', { status: 200 })
  } catch (err) {
    // Non-200 asks the provider to retry; reconciliation also picks this up.
    payload.logger.error({ msg: 'payment callback processing failed', provider, err: (err as Error).message })
    return new Response('Retry later', { status: 503 })
  }
}
