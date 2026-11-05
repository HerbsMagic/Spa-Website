import type { Metadata } from 'next'
import Link from 'next/link'
import { retryPayment } from '@/app/(frontend)/actions'
import { TrackView } from '@/components/client-bits'
import { getDictionary } from '@/i18n/dictionaries'
import { payloadClient } from '@/lib/data'
import { formatMoney } from '@/lib/money'
import type { Locale } from '@/lib/locales'
import { applyProviderState, findOrderByToken, recordProviderEvent } from '@/server/orders'
import { paymentAdapter } from '@/server/payments'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { robots: { index: false, follow: false }, referrer: 'no-referrer' }

type P = { params: Promise<{ locale: Locale; token: string }>; searchParams: Promise<{ returned?: string; failed?: string }> }

export default async function OrderPage({ params, searchParams }: P) {
  const { locale, token } = await params
  const sp = await searchParams
  const t = getDictionary(locale)
  const o = t.gift.order
  const payload = await payloadClient()
  let order = await findOrderByToken(payload, token)

  if (!order) {
    return (
      <section className="section">
        <div className="container-narrow">
          <h1 style={{ fontSize: 'var(--step-4)' }}>{o.title}</h1>
          <p className="lede" style={{ marginTop: 'var(--s-5)' }}>
            {o.notFound}
          </p>
          <Link className="btn" href={`/${locale}/contact`}>
            {t.nav.contact}
          </Link>
        </div>
      </section>
    )
  }

  // Returning from the provider is NOT proof of payment. If we are still pending,
  // ask the provider server-to-server; only its authoritative answer changes state.
  if (order.paymentStatus === 'pending_payment' && sp.returned) {
    const adapter = paymentAdapter()
    const attempts = await payload.find({ collection: 'payment-attempts', where: { order: { equals: order.id } }, sort: '-createdAt', limit: 1, overrideAccess: true, depth: 0 })
    const latest = attempts.docs[0]
    if (adapter && latest?.providerOrderId && latest.provider === adapter.id) {
      try {
        const state = await adapter.getPaymentState(latest.providerOrderId)
        await recordProviderEvent(payload, { provider: adapter.id, kind: 'status_check', dedupeKey: `${adapter.id}:check:${latest.providerOrderId}:${state.rawStatus}`, providerOrderId: latest.providerOrderId, payload: { status: state.rawStatus } })
        await applyProviderState(payload, state, 'status_check')
        order = (await findOrderByToken(payload, token)) ?? order
      } catch (err) {
        console.warn('[order] status check failed', (err as Error).message)
      }
    }
  }

  const inv = await payload.find({ collection: 'invoices', where: { order: { equals: order.id } }, limit: 1, overrideAccess: true, showHiddenFields: true, depth: 0 })
  const invoice = inv.docs[0]
  const fmt = (m: number) => formatMoney(m, 'GEL', locale)
  const pending = order.paymentStatus === 'pending_payment'

  return (
    <section className="section">
      {order.paymentStatus === 'paid' ? (
        <TrackView event="purchase" params={{ transaction_id: order.reference, value: order.totalMinor / 100, currency: 'GEL' }} once={`purchase-${order.reference}`} />
      ) : null}
      <div className="container-narrow">
        <h1 style={{ fontSize: 'var(--step-4)' }}>{o.title}</h1>
        <div role="status" aria-live="polite" style={{ marginTop: 'var(--s-5)' }}>
          {order.paymentStatus === 'paid' && order.fulfilmentStatus === 'new' ? (
            <div className="form-status ok">
              <strong>{o.paidAwaiting}.</strong> {o.paidAwaitingText}
            </div>
          ) : order.paymentStatus === 'paid' ? (
            <div className="form-status ok">
              <strong>{o.paid}.</strong> {order.fulfilmentStatus === 'completed' ? o.completed : o.paidText}
            </div>
          ) : order.paymentStatus === 'cancelled' ? (
            <div className="form-status err">{o.cancelled}</div>
          ) : order.paymentStatus === 'refunded' ? (
            <div className="form-status err">{o.refunded}</div>
          ) : sp.failed ? (
            <div className="form-status err">{o.failed}</div>
          ) : (
            <div className="form-status" style={{ background: '#f5ead3' }}>
              <strong>{o.pending}.</strong> {sp.returned ? o.returnedPending : o.pendingText}
            </div>
          )}
        </div>

        <dl className="summary-table tabular" style={{ marginTop: 'var(--s-6)' }}>
          <div>
            <dt>{o.reference}</dt>
            <dd>{order.reference}</dd>
          </div>
          <div>
            <dt>{o.payment}</dt>
            <dd>
              <span className="status-pill" data-state={order.paymentStatus}>
                {o.statuses[order.paymentStatus]}
              </span>
            </dd>
          </div>
          <div>
            <dt>{o.fulfilment}</dt>
            <dd>
              <span className="status-pill" data-state={order.fulfilmentStatus}>
                {o.fulfilmentStatuses[order.fulfilmentStatus]}
              </span>
            </dd>
          </div>
          <div>
            <dt>{t.gift.value}</dt>
            <dd>{fmt(order.valueMinor)}</dd>
          </div>
          {order.surchargeMinor ? (
            <div>
              <dt>{t.gift.fee}</dt>
              <dd>{fmt(order.surchargeMinor)}</dd>
            </div>
          ) : null}
          <div className="total">
            <dt>{t.gift.total}</dt>
            <dd>{fmt(order.totalMinor)}</dd>
          </div>
        </dl>

        <div className="hero-ctas">
          {pending ? (
            <form action={retryPayment}>
              <input type="hidden" name="token" value={token} />
              <input type="hidden" name="locale" value={locale} />
              <button className="btn" type="submit">
                {sp.failed ? o.retry : o.pay}
              </button>
            </form>
          ) : null}
          {invoice?.filePath ? (
            <a className="btn btn-ghost" href={`/orders/${token}/invoice`}>
              {o.downloadInvoice}
            </a>
          ) : (
            <p style={{ color: 'var(--text-2)' }}>{o.invoicePending}</p>
          )}
          {pending ? (
            <Link className="btn btn-ghost" href={`/${locale}/gift-cards/order/${token}?returned=1`}>
              {o.refresh}
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  )
}
