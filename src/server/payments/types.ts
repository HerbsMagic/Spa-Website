import type { CurrencyCode } from '@/lib/money'

export type ProviderStatus = 'created' | 'processing' | 'succeeded' | 'failed' | 'expired' | 'refunded' | 'partially_refunded'

export type CheckoutRequest = {
  orderReference: string
  amountMinor: number
  currency: CurrencyCode
  description: string
  locale: 'ka' | 'en' | 'ru'
  methods: string[]
  callbackUrl: string
  successUrl: string
  failUrl: string
  idempotencyKey: string
  buyer?: { name?: string }
}

export type CheckoutSession = { providerOrderId: string; redirectUrl: string }

/** Authoritative status fetched server-to-server from the provider. */
export type ProviderPaymentState = {
  providerOrderId: string
  externalOrderId: string | null
  status: ProviderStatus
  rawStatus: string
  amountMinor: number | null
  refundedMinor: number
  currency: string | null
  method: string | null
}

export interface PaymentAdapter {
  readonly id: string
  readonly isSandbox: boolean
  createCheckout(req: CheckoutRequest): Promise<CheckoutSession>
  /** Verify a callback request; returns the provider order id it refers to. */
  parseCallback(rawBody: string, headers: Headers): Promise<{ providerOrderId: string; signatureVerified: boolean; eventId: string }>
  getPaymentState(providerOrderId: string): Promise<ProviderPaymentState>
}

export class PaymentConfigError extends Error {}
