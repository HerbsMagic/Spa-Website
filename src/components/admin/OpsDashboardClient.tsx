'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import './ops-dashboard.css'

export type OpsData = {
  generatedAt: string
  today: string
  days: number
  orders: { ref: string; pay: string; ful: string; gift: boolean; total: number; test: boolean; day: string; paidDay: string | null; ageH: number }[]
  enquiries: { kind: string; status: string; day: string; procedure: number | null }[]
  procedures: Record<string, string>
  userName: string | null
  hour: number
  subscribers: { status: string; day: string }[]
  payments: { status: string; day: string }[]
  emails: { status: string; day: string }[]
  dataRequests: { kind: string; status: string; day: string }[]
  pipeline: { status: string; kind: string; ref: string; ageD: number }[]
  openRequests: { ref: string; kind: string; dueInD: number | null }[]
  queue: { ref: string; gift: boolean; ageH: number }[]
  activity: { id: number; action: string; entity: string; entityId: string; actor: string; at: string }[]
}

const RANGES = [7, 30, 90] as const
const KINDS = [
  { key: 'general', label: 'General', slot: 1 },
  { key: 'procedure', label: 'Procedure', slot: 2 },
  { key: 'program', label: 'Programme', slot: 3 },
  { key: 'corporate', label: 'Corporate', slot: 4 },
] as const
const STAGES = [
  { key: 'new', label: 'New' },
  { key: 'in_progress', label: 'In progress' },
  { key: 'proposal_sent', label: 'Proposal sent' },
] as const
const ADMIN = '/admin/collections'

/* ---------- helpers ---------- */
function dayList(today: string, n: number, offset = 0) {
  const [y, m, d] = today.split('-').map(Number)
  const base = Date.UTC(y, m - 1, d)
  const out: string[] = []
  for (let i = n - 1 + offset; i >= offset; i--) out.push(new Date(base - i * 864e5).toISOString().slice(0, 10))
  return out
}
const gel = (minor: number, compact = false) => {
  const v = minor / 100
  if (compact && v >= 1000) return `₾${(v / 1000).toFixed(v >= 10000 ? 0 : 1)}K`
  return `₾${v.toLocaleString('en', { maximumFractionDigits: v % 1 ? 2 : 0 })}`
}
const num = (n: number) => (n >= 10000 ? `${(n / 1000).toFixed(1)}K` : n.toLocaleString('en'))
const shortDay = (k: string) => new Date(`${k}T00:00:00Z`).toLocaleDateString('en', { day: 'numeric', month: 'short', timeZone: 'UTC' })
const niceMax = (v: number) => {
  if (v <= 0) return 4
  const p = 10 ** Math.floor(Math.log10(v))
  const n = [1, 2, 2.5, 5, 10].find((s) => s * p >= v) ?? 10
  return n * p
}
const ago = (iso: string, now: number) => {
  const s = Math.max(0, (now - new Date(iso).getTime()) / 1000)
  if (s < 60) return 'just now'
  if (s < 3600) return `${Math.floor(s / 60)} min ago`
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`
  return `${Math.floor(s / 86400)} d ago`
}
const humanAction = (a: string) => a.replace(/[._]/g, ' ').replace(/^\w/, (c) => c.toUpperCase())

/* ---------- small parts ---------- */
function Sparkline({ values }: { values: number[] }) {
  const max = Math.max(1, ...values)
  const w = 96
  const h = 28
  const step = w / Math.max(1, values.length - 1)
  const d = values.map((v, i) => `${i ? 'L' : 'M'}${(i * step).toFixed(1)} ${(h - 2 - (v / max) * (h - 4)).toFixed(1)}`).join(' ')
  const last = values.length - 1
  return (
    <svg className="ops-spark" viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      <path d={d} fill="none" stroke="var(--ops-muted-line)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={last * step} cy={h - 2 - (values[last] / max) * (h - 4)} r={3} fill="var(--ops-s1)" />
    </svg>
  )
}

function Delta({ now, prev, upIsGood = true, label }: { now: number; prev: number; upIsGood?: boolean; label: string }) {
  if (!prev && !now) return <span className="ops-delta">No change vs {label}</span>
  if (!prev) return <span className="ops-delta">New vs {label}</span>
  const pct = Math.round(((now - prev) / prev) * 100)
  const good = pct === 0 ? null : pct > 0 === upIsGood
  return (
    <span className={`ops-delta${good === true ? ' is-good' : good === false ? ' is-bad' : ''}`}>
      <span aria-hidden="true">{pct > 0 ? '▲' : pct < 0 ? '▼' : '•'}</span> {pct > 0 ? '+' : ''}
      {pct}% vs {label}
    </span>
  )
}

function Tile({ label, value, delta, trend, href, hint }: { label: string; value: string; delta: ReactNode; trend: number[]; href?: string; hint?: string }) {
  const body = (
    <>
      <span className="ops-tile-label">{label}</span>
      <span className="ops-tile-value">{value}</span>
      <span className="ops-tile-foot">
        {delta}
        <Sparkline values={trend} />
      </span>
      {hint ? <span className="ops-tile-hint">{hint}</span> : null}
    </>
  )
  return href ? (
    <a className="ops-tile" href={href}>
      {body}
    </a>
  ) : (
    <div className="ops-tile">{body}</div>
  )
}

type Series = { key: string; label: string; slot: number; values: number[] }

/** Bars over time. One series = plain bars; several = stacked with 2px surface gaps. */
function BarChart({ days, series, format, title }: { days: string[]; series: Series[]; format: (n: number) => string; title: string }) {
  const [hover, setHover] = useState<number | null>(null)
  const W = 640
  const H = 210
  const pad = { l: 44, r: 8, t: 10, b: 24 }
  const totals = days.map((_, i) => series.reduce((s, se) => s + se.values[i], 0))
  const max = niceMax(Math.max(...totals))
  const iw = W - pad.l - pad.r
  const ih = H - pad.t - pad.b
  const step = iw / days.length
  const bw = Math.max(2, Math.min(28, step - 2))
  const y = (v: number) => pad.t + ih - (v / max) * ih
  const ticks = [0, max / 2, max]
  const labelEvery = Math.ceil(days.length / 7)
  const hx = hover != null ? pad.l + hover * step + step / 2 : 0

  if (totals.every((v) => v === 0)) {
    return (
      <div className="ops-chart is-empty" role="img" aria-label={`${title}: nothing recorded in this period`}>
        <p>Nothing recorded in this period.</p>
      </div>
    )
  }
  return (
    <div className="ops-chart" onPointerLeave={() => setHover(null)}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={title}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} className="ops-grid" />
            <text x={pad.l - 8} y={y(t) + 4} className="ops-axis" textAnchor="end">
              {format(t)}
            </text>
          </g>
        ))}
        {days.map((d, i) => {
          const x = pad.l + i * step + (step - bw) / 2
          let acc = 0
          const segs = series.filter((s) => s.values[i] > 0)
          return (
            <g key={d} opacity={hover == null || hover === i ? 1 : 0.45}>
              {segs.map((s, k) => {
                const v = s.values[i]
                const y0 = y(acc)
                acc += v
                const y1 = y(acc)
                const top = k === segs.length - 1
                const hgt = Math.max(1, y0 - y1 - (top ? 0 : 2))
                const r = top ? Math.min(4, bw / 2, hgt) : 0
                const yy = y1 + (top ? 0 : 2)
                return (
                  <path
                    key={s.key}
                    fill={`var(--ops-s${s.slot})`}
                    d={`M${x} ${y0}V${yy + r}Q${x} ${yy} ${x + r} ${yy}H${x + bw - r}Q${x + bw} ${yy} ${x + bw} ${yy + r}V${y0}Z`}
                  />
                )
              })}
              {i % labelEvery === 0 ? (
                <text x={x + bw / 2} y={H - 6} className="ops-axis" textAnchor="middle">
                  {shortDay(d)}
                </text>
              ) : null}
              <rect x={pad.l + i * step} y={pad.t} width={step} height={ih} fill="transparent" onPointerEnter={() => setHover(i)} onFocus={() => setHover(i)} />
            </g>
          )
        })}
        <line x1={pad.l} x2={W - pad.r} y1={y(0)} y2={y(0)} className="ops-baseline" />
      </svg>
      {hover != null ? (
        <div className="ops-tip" style={{ left: `${(hx / W) * 100}%` }}>
          <strong>{shortDay(days[hover])}</strong>
          {series.length > 1 ? (
            <>
              {series.map((s) => (
                <span key={s.key} className="ops-tip-row">
                  <i style={{ background: `var(--ops-s${s.slot})` }} />
                  {s.label}
                  <b>{format(s.values[hover])}</b>
                </span>
              ))}
              <span className="ops-tip-row is-total">
                Total<b>{format(totals[hover])}</b>
              </span>
            </>
          ) : (
            <span className="ops-tip-row">
              {series[0].label}
              <b>{format(series[0].values[hover])}</b>
            </span>
          )}
        </div>
      ) : null}
    </div>
  )
}

function DataTable({ days, series, format }: { days: string[]; series: Series[]; format: (n: number) => string }) {
  return (
    <div className="ops-table-wrap">
      <table className="ops-table">
        <thead>
          <tr>
            <th>Day</th>
            {series.map((s) => (
              <th key={s.key}>{s.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...days].reverse().map((d, ri) => {
            const i = days.length - 1 - ri
            return (
              <tr key={d}>
                <td>{shortDay(d)}</td>
                {series.map((s) => (
                  <td key={s.key}>{format(s.values[i])}</td>
                ))}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function Panel({ title, sub, children, action }: { title: string; sub?: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="ops-panel">
      <header className="ops-panel-head">
        <div>
          <h3>{title}</h3>
          {sub ? <p>{sub}</p> : null}
        </div>
        {action}
      </header>
      {children}
    </section>
  )
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
function WeekBars({ values, secondary }: { values: number[]; secondary: number[] }) {
  const [hover, setHover] = useState<number | null>(null)
  const max = Math.max(1, ...values)
  const top = values.indexOf(Math.max(...values))
  if (values.every((v) => v === 0)) return <p className="ops-note">No paid orders in this period.</p>
  return (
    <div className="ops-week" onPointerLeave={() => setHover(null)}>
      {values.map((v, i) => (
        <div key={i} className={`ops-week-col${hover === i ? ' is-hover' : ''}`} onPointerEnter={() => setHover(i)}>
          <span className="ops-week-val">{hover === i || i === top ? v : ''}</span>
          <span className="ops-week-bar" style={{ height: `${Math.max(3, (v / max) * 100)}%`, background: i === top ? 'var(--ops-s1)' : 'var(--ops-ramp-0)' }} />
          <span className="ops-week-day">{WEEKDAYS[i]}</span>
          {hover === i ? (
            <span className="ops-tip ops-week-tip">
              <strong>{WEEKDAYS[i]}</strong>
              <span className="ops-tip-row">
                Paid orders<b>{v}</b>
              </span>
              <span className="ops-tip-row">
                Enquiries<b>{secondary[i]}</b>
              </span>
            </span>
          ) : null}
        </div>
      ))}
    </div>
  )
}

const STATUS_ICON = { critical: '!', serious: '!', warning: '◷', good: '✓' } as const

/* ---------- main ---------- */
export function OpsDashboardClient({ data }: { data: OpsData }) {
  const router = useRouter()
  const [range, setRange] = useState<(typeof RANGES)[number]>(30)
  const [withTest, setWithTest] = useState(false)
  const [tables, setTables] = useState(false)
  const [feedFilter, setFeedFilter] = useState('all')
  const [now, setNow] = useState(() => new Date(data.generatedAt).getTime())
  const seen = useRef<Set<number>>(new Set(data.activity.map((a) => a.id)))
  const [fresh, setFresh] = useState<Set<number>>(new Set())

  // Live: refresh the server data every minute while the tab is visible.
  useEffect(() => {
    const t = window.setInterval(() => {
      if (!document.hidden) router.refresh()
    }, 60_000)
    const c = window.setInterval(() => setNow(Date.now()), 30_000)
    return () => {
      window.clearInterval(t)
      window.clearInterval(c)
    }
  }, [router])
  useEffect(() => {
    setNow(Date.now())
    const added = data.activity.filter((a) => !seen.current.has(a.id)).map((a) => a.id)
    added.forEach((id) => seen.current.add(id))
    if (added.length) setFresh(new Set(added))
  }, [data])

  const m = useMemo(() => {
    const cur = dayList(data.today, range)
    const prev = dayList(data.today, range, range)
    const inCur = new Set(cur)
    const inPrev = new Set(prev)
    const orders = data.orders.filter((o) => withTest || !o.test)
    const paid = (set: Set<string>) => orders.filter((o) => o.paidDay && set.has(o.paidDay) && (o.pay === 'paid' || o.pay === 'refunded'))
    const paidCur = paid(inCur)
    const paidPrev = paid(inPrev)
    const sum = (l: { total: number }[]) => l.reduce((s, o) => s + o.total, 0)
    const byDay = <T,>(list: T[], days: string[], key: (t: T) => string | null, val: (t: T) => number = () => 1) => {
      const idx = new Map(days.map((d, i) => [d, i]))
      const out = days.map(() => 0)
      for (const t of list) {
        const k = key(t)
        const i = k ? idx.get(k) : undefined
        if (i != null) out[i] += val(t)
      }
      return out
    }
    const enqCur = data.enquiries.filter((e) => inCur.has(e.day))
    const enqPrev = data.enquiries.filter((e) => inPrev.has(e.day))
    const real = (l: typeof data.enquiries) => l.filter((e) => e.status !== 'spam')
    const decided = (l: typeof data.enquiries) => l.filter((e) => e.status === 'won' || e.status === 'closed')
    const winRate = (l: typeof data.enquiries) => {
      const d = decided(l).length
      return d ? Math.round((l.filter((e) => e.status === 'won').length / d) * 100) : null
    }
    const subsCur = data.subscribers.filter((s) => s.status === 'confirmed' && inCur.has(s.day))
    const subsPrev = data.subscribers.filter((s) => s.status === 'confirmed' && inPrev.has(s.day))
    const payCur = data.payments.filter((p) => inCur.has(p.day))
    const payDone = payCur.filter((p) => ['succeeded', 'failed', 'expired'].includes(p.status))
    const payRate = payDone.length ? Math.round((payDone.filter((p) => p.status === 'succeeded').length / payDone.length) * 100) : null
    const emailsCur = data.emails.filter((e) => inCur.has(e.day))
    const giftCount = paidCur.filter((o) => o.gift).length
    const spark = (vals: number[]) => {
      const n = 12
      const size = Math.ceil(vals.length / n)
      const out: number[] = []
      for (let i = 0; i < vals.length; i += size) out.push(vals.slice(i, i + size).reduce((a, b) => a + b, 0))
      return out
    }
    const revenueSeries = byDay(paidCur, cur, (o) => o.paidDay, (o) => o.total)
    const enqSeries = KINDS.map((k) => ({ key: k.key, label: k.label, slot: k.slot, values: byDay(real(enqCur).filter((e) => e.kind === k.key), cur, (e) => e.day) }))
    const procCount = new Map<number, number>()
    for (const e of real(enqCur)) if (e.procedure != null) procCount.set(e.procedure, (procCount.get(e.procedure) ?? 0) + 1)
    const topProcs = [...procCount.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id, count]) => ({ id, title: data.procedures[id] ?? `Procedure #${id}`, count }))
    const weekday = (k: string) => (new Date(`${k}T00:00:00Z`).getUTCDay() + 6) % 7 // Mon = 0
    const wdOrders = [0, 0, 0, 0, 0, 0, 0]
    const wdEnq = [0, 0, 0, 0, 0, 0, 0]
    for (const o of paidCur) if (o.paidDay) wdOrders[weekday(o.paidDay)] += 1
    for (const e of real(enqCur)) wdEnq[weekday(e.day)] += 1
    return {
      cur,
      topProcs,
      wdOrders,
      wdEnq,
      revenue: sum(paidCur),
      revenuePrev: sum(paidPrev),
      revenueSeries,
      paidCount: paidCur.length,
      paidPrev: paidPrev.length,
      paidSpark: spark(byDay(paidCur, cur, (o) => o.paidDay)),
      avgOrder: paidCur.length ? sum(paidCur) / paidCur.length : 0,
      enq: real(enqCur).length,
      enqPrev: real(enqPrev).length,
      enqSeries,
      enqSpark: spark(byDay(real(enqCur), cur, (e) => e.day)),
      winRate: winRate(enqCur),
      winPrev: winRate(enqPrev),
      won: enqCur.filter((e) => e.status === 'won').length,
      subs: subsCur.length,
      subsPrev: subsPrev.length,
      subsSpark: spark(byDay(subsCur, cur, (s) => s.day)),
      payRate,
      payTotal: payDone.length,
      emailsSent: emailsCur.filter((e) => e.status === 'sent').length,
      emailsFailed: emailsCur.filter((e) => e.status === 'failed' || e.status === 'dead').length,
      giftShare: paidCur.length ? giftCount / paidCur.length : 0,
      giftCount,
      selfCount: paidCur.length - giftCount,
      spam: enqCur.length - real(enqCur).length,
      privacyNew: data.dataRequests.filter((d) => inCur.has(d.day)).length,
      revSpark: spark(revenueSeries),
      pendingOld: orders.filter((o) => o.pay === 'pending_payment' && o.ageH > 24 && !o.test).length,
    }
  }, [data, range, withTest])

  const label = `previous ${range} days`
  const stageCounts = STAGES.map((s) => ({ ...s, n: data.pipeline.filter((p) => p.status === s.key).length }))
  const stageMax = Math.max(1, ...stageCounts.map((s) => s.n))
  const staleNew = data.pipeline.filter((p) => p.status === 'new' && p.ageD > 2).length
  const overdue = data.openRequests.filter((r) => r.dueInD != null && r.dueInD < 0).length
  const dueSoon = data.openRequests.filter((r) => r.dueInD != null && r.dueInD >= 0 && r.dueInD <= 7).length
  const oldQueue = data.queue.filter((q) => q.ageH > 48).length

  const alerts = [
    overdue && { level: 'critical', text: `${overdue} privacy request${overdue > 1 ? 's' : ''} past the legal due date`, href: `${ADMIN}/data-requests?where[status][not_in]=completed,refused` },
    m.emailsFailed && { level: 'serious', text: `${m.emailsFailed} email${m.emailsFailed > 1 ? 's' : ''} failed to send in this period`, href: `${ADMIN}/notifications?where[status][in]=failed,dead` },
    m.pendingOld && { level: 'serious', text: `${m.pendingOld} order${m.pendingOld > 1 ? 's' : ''} waiting for payment for over 24 h`, href: `${ADMIN}/orders?where[paymentStatus][equals]=pending_payment` },
    dueSoon && { level: 'warning', text: `${dueSoon} privacy request${dueSoon > 1 ? 's' : ''} due within 7 days`, href: `${ADMIN}/data-requests?where[status][not_in]=completed,refused` },
    data.queue.length && { level: 'warning', text: `${data.queue.length} paid gift card${data.queue.length > 1 ? 's' : ''} to prepare${oldQueue ? ` (${oldQueue} older than 48 h)` : ''}`, href: `${ADMIN}/orders?where[fulfilmentStatus][in]=new,awaiting_preparation&where[paymentStatus][equals]=paid` },
    staleNew && { level: 'warning', text: `${staleNew} new enquir${staleNew > 1 ? 'ies' : 'y'} not picked up for 2+ days`, href: `${ADMIN}/enquiries?where[status][equals]=new` },
  ].filter(Boolean) as { level: keyof typeof STATUS_ICON; text: string; href: string }[]

  const entities = ['all', ...Array.from(new Set(data.activity.map((a) => a.entity)))]
  const feed = data.activity.filter((a) => feedFilter === 'all' || a.entity === feedFilter)

  return (
    <div className="ops">
      <header className="ops-head">
        <div>
          <p className="ops-eyebrow">
            <span className="ops-live" aria-hidden="true" /> Live · updated {new Date(data.generatedAt).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' })}
          </p>
          <h2>
            {data.hour < 12 ? 'Good morning' : data.hour < 18 ? 'Good afternoon' : 'Good evening'}
            {data.userName ? `, ${data.userName}` : ''}.
          </h2>
          <p className="ops-summary">
            In the last {range} days: <b>{m.paidCount} paid gift card{m.paidCount === 1 ? '' : 's'}</b> worth <b>{gel(m.revenue)}</b>, <b>{m.enq} enquir{m.enq === 1 ? 'y' : 'ies'}</b> and{' '}
            <b>{m.subs} new subscriber{m.subs === 1 ? '' : 's'}</b>.{' '}
            {alerts.length ? (
              <>
                <b className="ops-summary-attn">{alerts.length} thing{alerts.length === 1 ? '' : 's'}</b> need{alerts.length === 1 ? 's' : ''} attention.
              </>
            ) : (
              'Nothing needs attention.'
            )}
          </p>
        </div>
        <div className="ops-filters" role="group" aria-label="Dashboard filters">
          <div className="ops-seg" role="group" aria-label="Time range">
            {RANGES.map((r) => (
              <button key={r} type="button" aria-pressed={range === r} onClick={() => setRange(r)}>
                {r} days
              </button>
            ))}
          </div>
          <label className="ops-check">
            <input type="checkbox" checked={withTest} onChange={(e) => setWithTest(e.target.checked)} /> Include test orders
          </label>
          <label className="ops-check">
            <input type="checkbox" checked={tables} onChange={(e) => setTables(e.target.checked)} /> Show tables
          </label>
          <button
            type="button"
            className="ops-refresh"
            onClick={() => {
              const rows = [['day', 'revenue_gel', ...m.enqSeries.map((s) => `enquiries_${s.key}`)]]
              m.cur.forEach((d, i) => rows.push([d, (m.revenueSeries[i] / 100).toFixed(2), ...m.enqSeries.map((s) => String(s.values[i]))]))
              const url = URL.createObjectURL(new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv' }))
              const a = document.createElement('a')
              a.href = url
              a.download = `aura-daily-totals-${range}d.csv`
              a.click()
              URL.revokeObjectURL(url)
            }}
          >
            Export CSV
          </button>
          <button type="button" className="ops-refresh" onClick={() => router.refresh()}>
            Refresh
          </button>
        </div>
      </header>

      <div className="ops-tiles">
        <Tile label="Gift card revenue" value={gel(m.revenue, true)} delta={<Delta now={m.revenue} prev={m.revenuePrev} label={label} />} trend={m.revSpark} href={`${ADMIN}/orders?where[paymentStatus][equals]=paid`} hint={m.paidCount ? `Avg. order ${gel(m.avgOrder)}` : undefined} />
        <Tile label="Paid orders" value={num(m.paidCount)} delta={<Delta now={m.paidCount} prev={m.paidPrev} label={label} />} trend={m.paidSpark} href={`${ADMIN}/orders`} hint={m.paidCount ? `${Math.round(m.giftShare * 100)}% bought as gifts` : undefined} />
        <Tile label="Enquiries" value={num(m.enq)} delta={<Delta now={m.enq} prev={m.enqPrev} label={label} />} trend={m.enqSpark} href={`${ADMIN}/enquiries`} hint={m.spam ? `${m.spam} marked as spam, not counted` : undefined} />
        <Tile
          label="Enquiry win rate"
          value={m.winRate == null ? '—' : `${m.winRate}%`}
          delta={m.winRate != null && m.winPrev != null ? <Delta now={m.winRate} prev={m.winPrev} label={label} /> : <span className="ops-delta">{m.won} won in period</span>}
          trend={m.enqSpark}
          hint="Won ÷ (won + closed)"
        />
        <Tile label="Newsletter sign-ups" value={num(m.subs)} delta={<Delta now={m.subs} prev={m.subsPrev} label={label} />} trend={m.subsSpark} href={`${ADMIN}/newsletter-subscribers`} hint="Confirmed (double opt-in)" />
        <Tile
          label="Payment success"
          value={m.payRate == null ? '—' : `${m.payRate}%`}
          delta={<span className="ops-delta">{m.payTotal} completed attempt{m.payTotal === 1 ? '' : 's'}</span>}
          trend={m.paidSpark}
          href={`${ADMIN}/payment-attempts`}
        />
      </div>

      <div className="ops-grid-2">
        <Panel title="Gift card revenue per day" sub={`Paid orders, by payment date · last ${range} days`}>
          {tables ? (
            <DataTable days={m.cur} series={[{ key: 'rev', label: 'Revenue', slot: 1, values: m.revenueSeries }]} format={(n) => gel(n)} />
          ) : (
            <BarChart title="Gift card revenue per day" days={m.cur} series={[{ key: 'rev', label: 'Revenue', slot: 1, values: m.revenueSeries }]} format={(n) => gel(n, true)} />
          )}
        </Panel>
        <Panel
          title="Enquiries per day by type"
          sub={`Excluding spam · last ${range} days`}
          action={
            <ul className="ops-legend">
              {m.enqSeries.map((s) => (
                <li key={s.key}>
                  <i style={{ background: `var(--ops-s${s.slot})` }} />
                  {s.label} <b>{s.values.reduce((a, b) => a + b, 0)}</b>
                </li>
              ))}
            </ul>
          }
        >
          {tables ? <DataTable days={m.cur} series={m.enqSeries} format={num} /> : <BarChart title="Enquiries per day by type" days={m.cur} series={m.enqSeries} format={num} />}
        </Panel>
      </div>

      <div className="ops-grid-3">
        <Panel title="Needs attention" sub="Right now">
          {alerts.length ? (
            <ul className="ops-alerts">
              {alerts.map((a) => (
                <li key={a.text} className={`is-${a.level}`}>
                  <span className="ops-alert-icon" aria-hidden="true">
                    {STATUS_ICON[a.level]}
                  </span>
                  <span className="ops-alert-level">{a.level === 'critical' ? 'Urgent' : a.level === 'serious' ? 'Problem' : 'To do'}</span>
                  <a href={a.href}>{a.text} →</a>
                </li>
              ))}
            </ul>
          ) : (
            <ul className="ops-alerts">
              <li className="is-good">
                <span className="ops-alert-icon" aria-hidden="true">
                  {STATUS_ICON.good}
                </span>
                <span className="ops-alert-level">All clear</span>
                <span>Nothing is overdue or waiting.</span>
              </li>
            </ul>
          )}
        </Panel>

        <Panel title="Sales pipeline" sub="Open enquiries right now">
          <ul className="ops-funnel">
            {stageCounts.map((s, i) => (
              <li key={s.key}>
                <a href={`${ADMIN}/enquiries?where[status][equals]=${s.key}`}>
                  <span className="ops-funnel-label">{s.label}</span>
                  <span className="ops-funnel-track">
                    <span className="ops-funnel-bar" style={{ width: `${(s.n / stageMax) * 100}%`, background: `var(--ops-ramp-${i})` }} />
                  </span>
                  <b>{s.n}</b>
                </a>
              </li>
            ))}
          </ul>
          <p className="ops-note">
            {m.won} won in the last {range} days. Corporate enquiries open: {data.pipeline.filter((p) => p.kind === 'corporate').length}.
          </p>
        </Panel>

        <Panel title="Orders mix" sub={`Paid orders · last ${range} days`}>
          <div className="ops-split" role="img" aria-label={`${m.giftCount} gifts, ${m.selfCount} for themselves`}>
            {m.giftCount ? <span style={{ flex: m.giftCount, background: 'var(--ops-s1)' }} /> : null}
            {m.selfCount ? <span style={{ flex: m.selfCount, background: 'var(--ops-s2)' }} /> : null}
            {!m.giftCount && !m.selfCount ? <span style={{ flex: 1, background: 'var(--ops-track)' }} /> : null}
          </div>
          <ul className="ops-legend is-stack">
            <li>
              <i style={{ background: 'var(--ops-s1)' }} />
              Bought as a gift <b>{m.giftCount}</b>
            </li>
            <li>
              <i style={{ background: 'var(--ops-s2)' }} />
              For themselves <b>{m.selfCount}</b>
            </li>
          </ul>
          <dl className="ops-mini">
            <div>
              <dt>Emails sent</dt>
              <dd>{num(m.emailsSent)}</dd>
            </div>
            <div>
              <dt>Emails failed</dt>
              <dd>{num(m.emailsFailed)}</dd>
            </div>
            <div>
              <dt>Privacy requests</dt>
              <dd>{num(m.privacyNew)}</dd>
            </div>
            <div>
              <dt>To prepare</dt>
              <dd>{num(data.queue.length)}</dd>
            </div>
          </dl>
        </Panel>
      </div>

      <div className="ops-grid-2">
        <Panel title="Most-asked-about procedures" sub={`Procedure enquiries · last ${range} days`}>
          {m.topProcs.length ? (
            <ul className="ops-funnel">
              {m.topProcs.map((p) => (
                <li key={p.id}>
                  <a href={`${ADMIN}/procedures/${p.id}`}>
                    <span className="ops-funnel-label is-wide">{p.title}</span>
                    <span className="ops-funnel-track">
                      <span className="ops-funnel-bar" style={{ width: `${(p.count / m.topProcs[0].count) * 100}%`, background: 'var(--ops-s1)' }} />
                    </span>
                    <b>{p.count}</b>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="ops-note">No procedure enquiries in this period.</p>
          )}
        </Panel>
        <Panel title="Busiest days of the week" sub={`Paid orders by weekday · last ${range} days`}>
          <WeekBars values={m.wdOrders} secondary={m.wdEnq} />
        </Panel>
      </div>

      <Panel
        title="Recent activity"
        sub="From the audit log · newest first"
        action={
          <div className="ops-chips" role="group" aria-label="Filter activity">
            {entities.map((e) => (
              <button key={e} type="button" aria-pressed={feedFilter === e} onClick={() => setFeedFilter(e)}>
                {e === 'all' ? 'All' : e.replace(/-/g, ' ')}
              </button>
            ))}
          </div>
        }
      >
        {feed.length ? (
          <ol className="ops-feed">
            {feed.map((a) => {
              const href = a.entity === 'gift-card-settings' ? '/admin/globals/gift-card-settings' : `${ADMIN}/${a.entity}/${a.entityId}`
              return (
                <li key={a.id} className={fresh.has(a.id) ? 'is-fresh' : ''}>
                  <span className={`ops-actor is-${a.actor}`}>{a.actor}</span>
                  <a href={href}>
                    {humanAction(a.action)} <span className="ops-feed-ref">#{a.entityId}</span>
                  </a>
                  <time dateTime={a.at} title={new Date(a.at).toLocaleString('en')}>
                    {ago(a.at, now)}
                  </time>
                </li>
              )
            })}
          </ol>
        ) : (
          <p className="ops-note">No recorded activity yet.</p>
        )}
      </Panel>
    </div>
  )
}
