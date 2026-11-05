import crypto from 'node:crypto'
import type { PaymentAdapter, ProviderPaymentState } from './types'

// DEVELOPMENT ONLY. Simulates a hosted payment page at /dev-sandbox/pay so the
// whole order -> payment -> confirmation flow can be exercised locally.
// The factory refuses to build this adapter when APP_ENV=production, and the
// sandbox page returns 404 in production. Orders it touches are flagged isTest.

type SandboxOrder = { id: string; ref: string; amountMinor: number; currency: string; status: ProviderPaymentState['status'] }

const g = globalThis as unknown as { __auraSandbox?: Map<string, SandboxOrder> }
const store: Map<string, SandboxOrder> = (g.__auraSandbox ??= new Map<string, SandboxOrder>())

export const sandboxStore = store
export const SANDBOX_SECRET = () => process.env.PAYLOAD_SECRET ?? ''

export function sandboxSign(body: string) {
  return crypto.createHmac('sha256', SANDBOX_SECRET()).update(body).digest('hex')
}

export class DevSandboxAdapter implements PaymentAdapter {
  readonly id = 'dev-sandbox'
  readonly isSandbox = true

  async createCheckout(req: Parameters<PaymentAdapter['createCheckout']>[0]) {
    const id = `sbx-${crypto.randomUUID()}`
    store.set(id, { id, ref: req.orderReference, amountMinor: req.amountMinor, currency: req.currency, status: 'created' })
    const u = new URL('/dev-sandbox/pay', req.successUrl)
    u.searchParams.set('id', id)
    u.searchParams.set('return', req.successUrl)
    u.searchParams.set('fail', req.failUrl)
    u.searchParams.set('callback', req.callbackUrl)
    return { providerOrderId: id, redirectUrl: u.toString() }
  }

  async parseCallback(rawBody: string, headers: Headers) {
    const sig = headers.get('x-sandbox-signature') ?? ''
    const expected = sandboxSign(rawBody)
    const ok = sig.length === expected.length && crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))
    if (!ok) throw new Error('Invalid sandbox signature')
    const json = JSON.parse(rawBody) as { order_id: string; nonce: string }
    return { providerOrderId: json.order_id, signatureVerified: true, eventId: `sbx:${json.nonce}` }
  }

  async getPaymentState(providerOrderId: string): Promise<ProviderPaymentState> {
    const o = store.get(providerOrderId)
    if (!o) throw new Error('Unknown sandbox order')
    return {
      providerOrderId: o.id,
      externalOrderId: o.ref,
      status: o.status,
      rawStatus: o.status,
      amountMinor: o.amountMinor,
      refundedMinor: 0,
      currency: o.currency,
      method: 'card',
    }
  }
}
