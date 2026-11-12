import type { Metadata } from 'next'
import Link from 'next/link'
import { retryPayment } from '@/app/(frontend)/actions'
import { CopyButton, TrackView } from '@/components/client-bits'
import { getDictionary } from '@/i18n/dictionaries'
import { payloadClient } from '@/lib/data'
import { formatMoney } from '@/lib/money'
import type { Locale } from '@/lib/locales'
import { applyProviderState, findOrderByToken, recordProviderEvent } from '@/server/orders'
import { paymentAdapter } from '@/server/payments'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { robots: { index: false, follow: false }, referrer: 'no-referrer' }

type P = { params: Promise<{ locale: Locale; token: string }>; searchParams: Promise<{ returned?: string; failed?: string; placed?: string }> }

export default async function OrderPage({ params, searchParams }: P) {
  const { locale, token } = await params
  const sp = await searchParams
  const t = getDictionary(locale)
  const o = t.order
  const g = t.gift.order
  const payload = await payloadClient()
  let order = await findOrderByToken(payload, token)

  if (!order) {
    return (
      <section className="section">
        <div className="container-narrow">
          <h1 style={{ fontSize: 'var(--step-4)' }}>{o.title}</h1>
          <p className="lede" style={{ marginTop: 'var(--s-5)' }}>
            {g.notFound}
          </p>
          <Link className="btn" href={`/${locale}/contact`}>
            {t.nav.contact}
          </Link>
        </div>
      </section>
    )
  }

  // Returning from the provider is NOT proof of payment: ask the provider server-to-server.
  if (order.paymentStatus === 'pending_payment' && sp.returned && order.paymentMethod !== 'bank_transfer') {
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

  const loc = locale === 'ka' ? 'ka' : 'en'
  const [inv, settings, full] = await Promise.all([
    payload.find({ collection: 'invoices', where: { order: { equals: order.id } }, limit: 1, overrideAccess: true, showHiddenFields: true, depth: 0 }),
    payload.findGlobal({ slug: 'gift-card-settings', overrideAccess: true, locale: loc }),
    payload.findByID({ collection: 'orders', id: order.id, overrideAccess: true, depth: 1, locale: loc }),
  ])
  const invoice = inv.docs[0]
  const fmt = (m: number) => formatMoney(m, 'GEL', locale)
  const isBank = order.paymentMethod === 'bank_transfer'
  const isService = order.kind === 'service'
  const ps = order.paymentStatus
  const os = order.orderStatus ?? 'submitted'
  const canPay = ps === 'pending_payment' && !isBank && !['rejected', 'cancelled'].includes(os)
  const specialist = typeof full.specialist === 'object' && full.specialist ? full.specialist.name : null
  const when = order.appointmentStart
    ? new Intl.DateTimeFormat(locale === 'ka' ? 'ka-GE' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Tbilisi' }).format(new Date(order.appointmentStart))
    : null

  let banner: { tone: 'ok' | 'err' | 'wait'; title: string; text: string }
  if (os === 'rejected') banner = { tone: 'err', title: o.rejected, text: order.decisionReason ?? '' }
  else if (os === 'cancelled' || ps === 'cancelled') banner = { tone: 'err', title: g.cancelled, text: '' }
  else if (ps === 'refunded') banner = { tone: 'err', title: g.refunded, text: '' }
  else if (os === 'awaiting_clarification') banner = { tone: 'wait', title: o.clarification, text: order.decisionReason ?? '' }
  else if (os === 'confirmed' || os === 'completed') banner = { tone: 'ok', title: o.orderStatuses[os]!, text: o.confirmedText }
  else if (ps === 'paid') banner = { tone: 'ok', title: g.paidAwaiting, text: o.reviewText }
  else if (isBank) banner = { tone: 'wait', title: sp.placed ? o.received : o.awaitingBank, text: o.awaitingBankText }
  else if (sp.failed) banner = { tone: 'err', title: g.failed, text: '' }
  else banner = { tone: 'wait', title: g.pending, text: sp.returned ? g.returnedPending : g.pendingText }

  return (
    <section className="section order-page">
      {ps === 'paid' ? <TrackView event="purchase" params={{ transaction_id: order.reference, value: order.totalMinor / 100, currency: 'GEL' }} once={`purchase-${order.reference}`} /> : null}
      <div className="container-narrow">
        <p className="eyebrow">{order.reference}</p>
        <h1 style={{ fontSize: 'var(--step-4)' }}>{isService ? o.titleBooking : o.title}</h1>
        <div role="status" aria-live="polite" style={{ marginTop: 'var(--s-5)' }}>
          <div className={`form-status ${banner.tone === 'ok' ? 'ok' : banner.tone === 'err' ? 'err' : 'wait'}`}>
            <strong>{banner.title}.</strong> {banner.text}
          </div>
        </div>

        {isBank && ps !== 'paid' && !['rejected', 'cancelled'].includes(os) && settings.bank?.iban ? (
          <div className="bank-card">
            <h2>{o.bankTitle}</h2>
            <p>{o.bankText}</p>
            <dl className="summary-table tabular">
              <div>
                <dt>{o.bank}</dt>
                <dd>{settings.bank.bankName}</dd>
              </div>
              {settings.bank.accountHolder || settings.invoice?.legalName ? (
                <div>
                  <dt>{o.holder}</dt>
                  <dd>{settings.bank.accountHolder || settings.invoice?.legalName}</dd>
                </div>
              ) : null}
              <div>
                <dt>{o.iban}</dt>
                <dd className="copy-row">
                  <span>{settings.bank.iban}</span>
                  <CopyButton value={settings.bank.iban} label={o.copy} done={o.copied} />
                </dd>
              </div>
              <div>
                <dt>{o.payRef}</dt>
                <dd className="copy-row">
                  <span>{order.reference}</span>
                  <CopyButton value={order.reference} label={o.copy} done={o.copied} />
                </dd>
              </div>
              <div className="total">
                <dt>{o.amount}</dt>
                <dd>{fmt(order.totalMinor)}</dd>
              </div>
            </dl>
            {settings.bank.instructions ? <p className="field-hint">{settings.bank.instructions}</p> : null}
          </div>
        ) : null}

        <dl className="summary-table tabular" style={{ marginTop: 'var(--s-6)' }}>
          <div>
            <dt>{o.items}</dt>
            <dd>
              {(order.lines ?? []).length
                ? (order.lines ?? []).map((l, i) => (
                    <span key={i} style={{ display: 'block' }}>
                      {l.description}
                      {l.quantity > 1 ? ` × ${l.quantity}` : ''}
                    </span>
                  ))
                : fmt(order.valueMinor)}
            </dd>
          </div>
          {when ? (
            <div>
              <dt>{o.when}</dt>
              <dd>{when}</dd>
            </div>
          ) : null}
          {isService ? (
            <div>
              <dt>{o.specialist}</dt>
              <dd>{specialist ?? o.noPreference}</dd>
            </div>
          ) : null}
          <div>
            <dt>{o.payment}</dt>
            <dd>
              <span className="status-pill" data-state={ps}>
                {o.paymentStatuses[ps]}
              </span>{' '}
              <small style={{ color: 'var(--text-2)' }}>{t.checkout.methods[order.paymentMethod ?? ''] ?? ''}</small>
            </dd>
          </div>
          <div>
            <dt>{o.status}</dt>
            <dd>
              <span className="status-pill" data-state={os}>
                {o.orderStatuses[os]}
              </span>
            </dd>
          </div>
          {order.surchargeMinor ? (
            <div>
              <dt>{t.checkout.amexFee}</dt>
              <dd>{fmt(order.surchargeMinor)}</dd>
            </div>
          ) : null}
          <div className="total">
            <dt>{t.gift.total}</dt>
            <dd>{fmt(order.totalMinor)}</dd>
          </div>
        </dl>
        {isService && !['rejected', 'cancelled', 'confirmed', 'completed'].includes(os) ? <p className="field-hint" style={{ marginTop: 'var(--s-4)' }}>{o.held} {t.flow.policy24}</p> : null}

        <div className="hero-ctas">
          {canPay ? (
            <form action={retryPayment}>
              <input type="hidden" name="token" value={token} />
              <input type="hidden" name="locale" value={locale} />
              <button className="btn" type="submit">
                {sp.failed ? g.retry : g.pay}
              </button>
            </form>
          ) : null}
          {invoice?.filePath ? (
            <a className="btn btn-ghost" href={`/orders/${token}/invoice`}>
              {g.downloadInvoice}
            </a>
          ) : ps === 'paid' ? (
            <p style={{ color: 'var(--text-2)' }}>{g.invoicePending}</p>
          ) : null}
          {canPay ? (
            <Link className="btn btn-ghost" href={`/${locale}/order/${token}?returned=1`}>
              {g.refresh}
            </Link>
          ) : null}
          <Link className="btn btn-ghost" href={`/${locale}/legal/booking`}>
            {t.checkout.policyLink}
          </Link>
        </div>
      </div>
    </section>
  )
}
