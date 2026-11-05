import { notFound, redirect } from 'next/navigation'
import { env } from '@/lib/env'
import { formatMoney } from '@/lib/money'
import { sandboxSign, sandboxStore } from '@/server/payments/dev-sandbox'

// DEVELOPMENT ONLY — simulates the provider's hosted payment page.

export const dynamic = 'force-dynamic'

function guard() {
  const e = env()
  if (e.APP_ENV === 'production' || e.APP_ENV === 'staging' || e.PAYMENT_PROVIDER !== 'dev-sandbox') notFound()
}

async function decide(fd: FormData) {
  'use server'
  guard()
  const id = String(fd.get('id'))
  const outcome = String(fd.get('outcome'))
  const ret = String(fd.get('return'))
  const fail = String(fd.get('fail'))
  const callback = String(fd.get('callback'))
  const o = sandboxStore.get(id)
  if (!o) notFound()
  o.status = outcome === 'pay' ? 'succeeded' : outcome === 'decline' ? 'failed' : 'created'
  if (outcome !== 'abandon') {
    const body = JSON.stringify({ order_id: id, nonce: crypto.randomUUID() })
    // Simulate the provider's server-to-server callback (fire before redirect).
    await fetch(callback, { method: 'POST', headers: { 'content-type': 'application/json', 'x-sandbox-signature': sandboxSign(body) }, body }).catch(() => {})
  }
  const safe = (u: string) => (u.startsWith(env().NEXT_PUBLIC_SITE_URL) ? u : '/')
  redirect(safe(outcome === 'pay' ? ret : fail))
}

export default async function SandboxPay({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  guard()
  const sp = await searchParams
  const o = sandboxStore.get(sp.id ?? '')
  if (!o) notFound()
  return (
    <main style={{ maxWidth: 480, margin: '0 auto', background: '#fff', padding: 32, borderRadius: 12, border: '3px dashed #b91c1c' }}>
          <p style={{ color: '#b91c1c', fontWeight: 700 }}>DEVELOPMENT SANDBOX — no real payment</p>
          <h1 style={{ fontSize: 22 }}>Pay {formatMoney(o.amountMinor, 'GEL', 'en')}</h1>
          <p>Order {o.ref}</p>
          <form action={decide} style={{ display: 'grid', gap: 8 }}>
            <input type="hidden" name="id" value={o.id} />
            <input type="hidden" name="return" value={sp.return} />
            <input type="hidden" name="fail" value={sp.fail} />
            <input type="hidden" name="callback" value={sp.callback} />
            <button name="outcome" value="pay" style={{ padding: 12 }}>Simulate successful payment</button>
            <button name="outcome" value="decline" style={{ padding: 12 }}>Simulate declined payment</button>
            <button name="outcome" value="abandon" style={{ padding: 12 }}>Return without paying</button>
          </form>
        </main>
  )
}
