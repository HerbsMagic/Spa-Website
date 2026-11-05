import crypto from 'node:crypto'
import { decimalStringToMinor, minorToDecimalString } from '@/lib/money'
import { PaymentConfigError, type PaymentAdapter, type ProviderPaymentState, type ProviderStatus } from './types'

// Bank of Georgia Payments API — https://api.bog.ge/docs/en/payments/introduction
// Flow: OAuth2 client-credentials token -> create order -> customer pays on the
// BOG hosted page -> BOG POSTs a callback signed with SHA256withRSA
// (header Callback-Signature, over the raw body) -> we ALWAYS confirm by
// fetching the receipt server-to-server before changing any order state.

const TOKEN_URL = 'https://oauth2.bog.ge/auth/realms/bog/protocol/openid-connect/token'
const API = 'https://api.bog.ge/payments/v1'

const STATUS_MAP: Record<string, ProviderStatus> = {
  created: 'created',
  processing: 'processing',
  completed: 'succeeded',
  rejected: 'failed',
  refund_requested: 'succeeded', // still paid until the refund completes
  refunded: 'refunded',
  refunded_partially: 'partially_refunded',
  auth_requested: 'processing',
  blocked: 'processing',
  partial_completed: 'processing',
}

export class BogAdapter implements PaymentAdapter {
  readonly id = 'bog'
  readonly isSandbox = false
  private token: { value: string; expiresAt: number } | null = null

  constructor(
    private readonly cfg: { clientId: string; clientSecret: string; callbackPublicKey: string; requireSignature: boolean },
  ) {
    if (!cfg.clientId || !cfg.clientSecret) throw new PaymentConfigError('BOG_CLIENT_ID and BOG_CLIENT_SECRET are required')
    if (cfg.requireSignature && !cfg.callbackPublicKey) {
      throw new PaymentConfigError('BOG_CALLBACK_PUBLIC_KEY is required in production')
    }
  }

  private async accessToken(): Promise<string> {
    if (this.token && this.token.expiresAt > Date.now() + 30_000) return this.token.value
    const res = await fetch(TOKEN_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Authorization: `Basic ${Buffer.from(`${this.cfg.clientId}:${this.cfg.clientSecret}`).toString('base64')}`,
      },
      body: new URLSearchParams({ grant_type: 'client_credentials' }),
      signal: AbortSignal.timeout(10_000),
    })
    if (!res.ok) throw new Error(`BOG auth failed: HTTP ${res.status}`)
    const json = (await res.json()) as { access_token: string; expires_in: number }
    // Docs show an ambiguous expires_in sample; cap token reuse at 5 minutes.
    const ttl = Math.min(Number(json.expires_in) || 300, 300) * 1000
    this.token = { value: json.access_token, expiresAt: Date.now() + ttl }
    return json.access_token
  }

  async createCheckout(req: Parameters<PaymentAdapter['createCheckout']>[0]) {
    const token = await this.accessToken()
    const amount = Number(minorToDecimalString(req.amountMinor, req.currency))
    const body = {
      callback_url: req.callbackUrl,
      external_order_id: req.orderReference,
      ttl: 30,
      payment_method: req.methods.filter((m) => ['card', 'google_pay', 'apple_pay'].includes(m)),
      buyer: req.buyer?.name ? { full_name: req.buyer.name } : undefined,
      purchase_units: {
        currency: req.currency,
        total_amount: amount,
        basket: [{ product_id: 'gift-card', description: req.description, quantity: 1, unit_price: amount }],
      },
      redirect_urls: { success: req.successUrl, fail: req.failUrl },
    }
    const res = await fetch(`${API}/ecommerce/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        'Idempotency-Key': req.idempotencyKey,
        'Accept-Language': req.locale === 'ka' ? 'ka' : 'en',
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15_000),
    })
    if (!res.ok) throw new Error(`BOG create order failed: HTTP ${res.status}`)
    const json = (await res.json()) as { id: string; _links: { redirect: { href: string } } }
    const redirect = new URL(json._links.redirect.href)
    if (redirect.protocol !== 'https:' || !redirect.hostname.endsWith('bog.ge')) {
      throw new Error('Unexpected BOG redirect host')
    }
    return { providerOrderId: json.id, redirectUrl: redirect.toString() }
  }

  async parseCallback(rawBody: string, headers: Headers) {
    const signature = headers.get('callback-signature')
    let signatureVerified = false
    if (this.cfg.callbackPublicKey && signature) {
      signatureVerified = crypto
        .createVerify('RSA-SHA256')
        .update(rawBody, 'utf8')
        .verify(this.cfg.callbackPublicKey, signature, 'base64')
    }
    if (this.cfg.requireSignature && !signatureVerified) throw new Error('Invalid BOG callback signature')
    const json = JSON.parse(rawBody) as { event?: string; zoned_request_time?: string; body?: { order_id?: string } }
    if (json.event !== 'order_payment' || !json.body?.order_id) throw new Error('Unrecognised BOG callback')
    const eventId = crypto.createHash('sha256').update(rawBody).digest('hex')
    return { providerOrderId: String(json.body.order_id), signatureVerified, eventId: `bog:${eventId}` }
  }

  async getPaymentState(providerOrderId: string): Promise<ProviderPaymentState> {
    if (!/^[A-Za-z0-9-]{8,64}$/.test(providerOrderId)) throw new Error('Invalid provider order id')
    const token = await this.accessToken()
    const res = await fetch(`${API}/receipt/${encodeURIComponent(providerOrderId)}`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(10_000),
    })
    if (!res.ok) throw new Error(`BOG receipt failed: HTTP ${res.status}`)
    const r = (await res.json()) as {
      order_id: string
      external_order_id?: string
      order_status?: { key?: string }
      purchase_units?: { request_amount?: string; transfer_amount?: string; refund_amount?: string; currency_code?: string }
      payment_detail?: { transfer_method?: { key?: string } }
    }
    const raw = r.order_status?.key ?? 'unknown'
    const pu = r.purchase_units ?? {}
    return {
      providerOrderId: r.order_id,
      externalOrderId: r.external_order_id ?? null,
      status: STATUS_MAP[raw] ?? 'processing',
      rawStatus: raw,
      amountMinor: pu.transfer_amount ? decimalStringToMinor(pu.transfer_amount) : pu.request_amount ? decimalStringToMinor(pu.request_amount) : null,
      refundedMinor: pu.refund_amount ? decimalStringToMinor(pu.refund_amount) : 0,
      currency: pu.currency_code ?? null,
      method: r.payment_detail?.transfer_method?.key ?? null,
    }
  }
}
