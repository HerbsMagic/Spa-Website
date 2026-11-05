import { env } from '@/lib/env'
import { BogAdapter } from './bog'
import { DevSandboxAdapter } from './dev-sandbox'
import { PaymentConfigError, type PaymentAdapter } from './types'

let adapter: PaymentAdapter | null | undefined

/** Returns the configured adapter, or null when payments are not configured (checkout then fails safely). */
export function paymentAdapter(): PaymentAdapter | null {
  if (adapter !== undefined) return adapter
  const e = env()
  try {
    if (e.PAYMENT_PROVIDER === 'dev-sandbox') {
      if (e.APP_ENV === 'production' || e.APP_ENV === 'staging') {
        throw new PaymentConfigError('dev-sandbox is development-only')
      }
      adapter = new DevSandboxAdapter()
    } else if (e.PAYMENT_PROVIDER === 'bog') {
      adapter = new BogAdapter({
        clientId: e.BOG_CLIENT_ID,
        clientSecret: e.BOG_CLIENT_SECRET,
        callbackPublicKey: e.BOG_CALLBACK_PUBLIC_KEY.replace(/\\n/g, '\n'),
        requireSignature: e.APP_ENV === 'production',
      })
    } else {
      adapter = null
    }
  } catch (err) {
    console.error('[payments] not configured:', (err as Error).message)
    adapter = null
  }
  return adapter
}

export type { PaymentAdapter } from './types'
