'use client'

import Image from 'next/image'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useActionState, useEffect, useMemo, useState } from 'react'
import { fetchDays, fetchSlots, submitBooking, type FormState } from '@/app/(frontend)/actions'
import type { Dictionary } from '@/i18n/dictionaries'
import type { CheckoutMethod } from '@/lib/data'
import { formatMoney, surchargeMinor } from '@/lib/money'
import { CheckoutFields, checkoutError } from './forms/CheckoutFields'
import { Field, Honeypot, Submit } from './forms/Forms'
import { TreatmentIcon } from './TreatmentIcon'

/*
 * Booking journey (designer brief §6):
 * Specialist → Service → Date → Available time → Checkout → Confirmation.
 * Every choice is kept in the URL, so the browser Back button steps back one
 * step and never loses the chosen specialist, service, date or time.
 */

export type FlowProcedure = {
  id: number
  title: string
  note: string | null
  kind: 'treatment' | 'consultation'
  icon: string
  category: string
  categoryOrder: number
  options: { minutes: number; priceMinor: number }[]
}
export type FlowSpecialist = { id: number; name: string; role: string; photo: string | null; treatments: number[]; consultation: number | null }

type Step = 'specialist' | 'service' | 'date' | 'time' | 'details'
const STEPS: Step[] = ['specialist', 'service', 'date', 'time', 'details']

type Props = {
  locale: string
  t: Dictionary['flow']
  checkoutT: Dictionary['checkout']
  giftT: Dictionary['gift']
  common: Dictionary['common']
  specT: Dictionary['specialists']
  procedures: FlowProcedure[]
  specialists: FlowSpecialist[]
  methods: CheckoutMethod[]
  amexFeeBp: number
  today: string
  horizonDays: number
}

const initial: FormState = { status: 'idle' }

const offers = (s: FlowSpecialist, procId: number) => s.treatments.includes(procId) || s.consultation === procId

function addDays(date: string, n: number) {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(Date.UTC(y!, m! - 1, d! + n)).toISOString().slice(0, 10)
}

export function BookingFlow(p: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const sp = useSearchParams()
  const reduce = useReducedMotion()
  const t = p.t

  // ---- state from the URL ----
  const sRaw = sp.get('s')
  const specialist = sRaw && sRaw !== 'any' ? (p.specialists.find((x) => String(x.id) === sRaw) ?? null) : null
  const sChosen = sRaw === 'any' || Boolean(specialist)
  const proc = p.procedures.find((x) => String(x.id) === sp.get('p')) ?? null
  const minutes = proc ? (proc.options.find((o) => String(o.minutes) === sp.get('m'))?.minutes ?? (proc.options.length === 1 ? proc.options[0]!.minutes : null)) : null
  const date = /^\d{4}-\d{2}-\d{2}$/.test(sp.get('d') ?? '') ? sp.get('d')! : null
  const time = /^\d{2}:\d{2}$/.test(sp.get('t') ?? '') ? sp.get('t')! : null
  const option = proc && minutes ? proc.options.find((o) => o.minutes === minutes)! : null

  const complete: Record<Step, boolean> = {
    specialist: sChosen,
    service: Boolean(proc && minutes),
    date: Boolean(date),
    time: Boolean(time),
    details: false,
  }
  const firstOpen = STEPS.find((s) => !complete[s]) ?? 'details'
  const asked = sp.get('step') as Step | null
  // A step can be shown only if all earlier steps are complete.
  const step: Step = asked && STEPS.indexOf(asked) <= STEPS.indexOf(firstOpen) ? asked : firstOpen
  const stepIndex = STEPS.indexOf(step)

  function go(patch: Record<string, string | null>, nextStep?: Step) {
    const q = new URLSearchParams(sp.toString())
    for (const [k, v] of Object.entries(patch)) {
      if (v === null) q.delete(k)
      else q.set(k, v)
    }
    if (nextStep && nextStep !== step && Object.keys(patch).length) {
      // Record the choice on the current step's history entry first, so the
      // browser Back button returns here with the choice still selected.
      const here = new URLSearchParams(q.toString())
      here.set('step', step)
      window.history.replaceState(window.history.state, '', `${pathname}?${here.toString()}`)
    }
    if (nextStep) q.set('step', nextStep)
    router.push(`${pathname}?${q.toString()}`, { scroll: false })
  }

  // ---- choices ----
  function chooseSpecialist(id: number | 'any') {
    const s = id === 'any' ? null : p.specialists.find((x) => x.id === id)!
    const keepProc = proc && (!s || offers(s, proc.id))
    go({ s: String(id), ...(keepProc ? {} : { p: null, m: null, d: null, t: null }), t: null }, keepProc && minutes ? 'date' : 'service')
  }
  function chooseService(id: number, mins: number) {
    const sameProc = proc?.id === id && minutes === mins
    go({ p: String(id), m: String(mins), ...(sameProc ? {} : { t: null }) }, sChosen ? 'date' : 'specialist')
  }
  function chooseDate(d: string) {
    go({ d, t: d === date ? time : null }, 'time')
  }
  function chooseTime(tm: string) {
    go({ t: tm }, 'details')
  }

  // ---- lists ----
  const specialistOptions = proc ? p.specialists.filter((s) => offers(s, proc.id)) : p.specialists
  const serviceOptions = specialist ? p.procedures.filter((x) => offers(specialist, x.id)) : p.procedures
  const grouped = useMemo(() => {
    const map = new Map<string, { order: number; items: FlowProcedure[] }>()
    for (const x of serviceOptions) {
      const key = x.kind === 'consultation' ? t.consultations : x.category || t.treatments
      const order = x.kind === 'consultation' ? -1 : x.categoryOrder
      if (!map.has(key)) map.set(key, { order, items: [] })
      map.get(key)!.items.push(x)
    }
    return [...map.entries()].sort((a, b) => a[1].order - b[1].order)
  }, [serviceOptions, t])

  const fmt = (m: number) => formatMoney(m, 'GEL', p.locale)
  const price = (m: number) => (m === 0 ? t.free : fmt(m))
  const whenLabel = date
    ? new Intl.DateTimeFormat(p.locale === 'ka' ? 'ka-GE' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`))
    : null

  const stepLabel: Record<Step, string> = { specialist: t.steps.specialist, service: t.steps.service, date: t.steps.date, time: t.steps.time, details: t.steps.details }
  const motionProps = reduce
    ? {}
    : { initial: { opacity: 0, x: 24 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -24 }, transition: { duration: 0.32, ease: [0.23, 1, 0.32, 1] as const } }

  return (
    <div className="flow">
      <ol className="flow-steps" aria-label={t.title}>
        {STEPS.map((s, i) => {
          const reachable = i <= STEPS.indexOf(firstOpen)
          return (
            <li key={s} className={`${s === step ? 'is-current' : ''}${complete[s] ? ' is-done' : ''}`}>
              <button type="button" disabled={!reachable || s === step} onClick={() => go({}, s)} aria-current={s === step ? 'step' : undefined}>
                <span className="flow-dot">{complete[s] && s !== step ? '✓' : i + 1}</span>
                <span className="flow-step-label">{stepLabel[s]}</span>
              </button>
            </li>
          )
        })}
        <li className="flow-steps-end" aria-hidden="true">
          <span className="flow-dot">6</span>
          <span className="flow-step-label">{t.steps.done}</span>
        </li>
      </ol>

      <div className="flow-body">
        <div className="flow-main">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={step} {...motionProps}>
              {step === 'specialist' ? (
                <section aria-labelledby="flow-h">
                  <h2 id="flow-h" className="flow-h">
                    {t.chooseSpecialist}
                  </h2>
                  <div className="flow-people">
                    <button type="button" className={`flow-person is-any${sRaw === 'any' ? ' is-on' : ''}`} onClick={() => chooseSpecialist('any')}>
                      <span className="flow-person-photo is-any" aria-hidden="true">
                        ✦
                      </span>
                      <span>
                        <strong>{t.noPreference}</strong>
                        <small>{t.noPreferenceText}</small>
                      </span>
                    </button>
                    {specialistOptions.map((s) => (
                      <button key={s.id} type="button" className={`flow-person${specialist?.id === s.id ? ' is-on' : ''}`} onClick={() => chooseSpecialist(s.id)}>
                        <span className="flow-person-photo">
                          {s.photo ? <Image src={s.photo} alt="" fill sizes="64px" /> : <span aria-hidden="true">{s.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}</span>}
                        </span>
                        <span>
                          <strong>{s.name}</strong>
                          <small>{s.role}</small>
                        </span>
                      </button>
                    ))}
                  </div>
                </section>
              ) : null}

              {step === 'service' ? (
                <section aria-labelledby="flow-h">
                  <h2 id="flow-h" className="flow-h">
                    {t.chooseService}
                  </h2>
                  {grouped.map(([cat, g]) => (
                    <div key={cat} className="flow-group">
                      <h3>{cat}</h3>
                      <ul className="flow-services">
                        {g.items.map((x) => (
                          <li key={x.id} className={proc?.id === x.id ? 'is-on' : ''}>
                            <TreatmentIcon kind={x.icon} size={40} />
                            <span className="flow-service-text">
                              <strong>{x.title}</strong>
                              {x.note ? <small>{x.note}</small> : null}
                            </span>
                            <span className="flow-service-opts">
                              {x.options.map((o) => (
                                <button
                                  key={o.minutes}
                                  type="button"
                                  className={`flow-opt${proc?.id === x.id && minutes === o.minutes ? ' is-on' : ''}`}
                                  onClick={() => chooseService(x.id, o.minutes)}
                                  aria-label={`${x.title}, ${o.minutes} ${t.minutes}, ${price(o.priceMinor)}`}
                                >
                                  <span>
                                    {o.minutes} {t.minutes}
                                  </span>
                                  <b className="tabular">{price(o.priceMinor)}</b>
                                </button>
                              ))}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </section>
              ) : null}

              {step === 'date' && proc && minutes ? (
                <DateStep t={t} locale={p.locale} today={p.today} horizonDays={p.horizonDays} selected={date} onPick={chooseDate} query={{ procedureId: proc.id, minutes, specialistId: specialist?.id ?? null }} />
              ) : null}

              {step === 'time' && proc && minutes && date ? (
                <TimeStep t={t} whenLabel={whenLabel!} selected={time} onPick={chooseTime} query={{ procedureId: proc.id, minutes, specialistId: specialist?.id ?? null, date }} />
              ) : null}

              {step === 'details' && proc && option && date && time ? (
                <DetailsStep {...p} proc={proc} option={option} specialist={specialist} date={date} time={time} whenLabel={whenLabel!} />
              ) : null}
            </motion.div>
          </AnimatePresence>

          {stepIndex > 0 ? (
            <button type="button" className="btn btn-ghost btn-sm flow-back" onClick={() => go({}, STEPS[stepIndex - 1])}>
              ← {t.back}
            </button>
          ) : null}
        </div>

        <aside className="flow-summary" aria-label={t.summary}>
          <h2>{t.summary}</h2>
          <dl>
            <div>
              <dt>{t.steps.specialist}</dt>
              <dd>{specialist ? specialist.name : sRaw === 'any' ? t.noPreference : '—'}</dd>
            </div>
            <div>
              <dt>{t.steps.service}</dt>
              <dd>
                {proc ? (
                  <>
                    {proc.title}
                    {minutes ? ` · ${minutes} ${t.minutes}` : ''}
                  </>
                ) : (
                  '—'
                )}
              </dd>
            </div>
            <div>
              <dt>{t.steps.date}</dt>
              <dd>{whenLabel ?? '—'}</dd>
            </div>
            <div>
              <dt>{t.steps.time}</dt>
              <dd className="tabular">{time ?? '—'}</dd>
            </div>
            {option ? (
              <div className="total">
                <dt>{p.giftT.total}</dt>
                <dd className="tabular">{price(option.priceMinor)}</dd>
              </div>
            ) : null}
          </dl>
          <p className="flow-policy">{t.policy24}</p>
        </aside>
      </div>
    </div>
  )
}

function DateStep({
  t,
  locale,
  today,
  horizonDays,
  selected,
  onPick,
  query,
}: {
  t: Dictionary['flow']
  locale: string
  today: string
  horizonDays: number
  selected: string | null
  onPick: (d: string) => void
  query: { procedureId: number; minutes: number; specialistId: number | null }
}) {
  const last = addDays(today, horizonDays)
  const [month, setMonth] = useState(() => (selected ?? today).slice(0, 7))
  const [free, setFree] = useState<Set<string> | null>(null)
  const first = `${month}-01`
  const from = first < today ? today : first
  const [y, m] = month.split('-').map(Number)
  const daysInMonth = new Date(Date.UTC(y!, m!, 0)).getUTCDate()
  const lastOfMonth = `${month}-${String(daysInMonth).padStart(2, '0')}`

  useEffect(() => {
    let live = true
    setFree(null)
    const span = Math.max(1, Math.round((Date.parse(lastOfMonth) - Date.parse(from)) / 864e5) + 1)
    fetchDays({ ...query, date: from, days: span }).then((d) => live && setFree(new Set(d)))
    return () => {
      live = false
    }
  }, [from, lastOfMonth, query.procedureId, query.minutes, query.specialistId]) // eslint-disable-line react-hooks/exhaustive-deps

  const lead = (new Date(Date.UTC(y!, m! - 1, 1)).getUTCDay() + 6) % 7 // Monday first
  const title = new Intl.DateTimeFormat(locale === 'ka' ? 'ka-GE' : 'en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${first}T00:00:00Z`))
  const weekdays = Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(locale === 'ka' ? 'ka-GE' : 'en-GB', { weekday: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(2026, 10, 2 + i))))
  const shift = (n: number) => {
    const d = new Date(Date.UTC(y!, m! - 1 + n, 1)).toISOString().slice(0, 7)
    setMonth(d)
  }

  return (
    <section aria-labelledby="flow-h">
      <h2 id="flow-h" className="flow-h">
        {t.chooseDate}
      </h2>
      <div className="cal">
        <div className="cal-head">
          <button type="button" onClick={() => shift(-1)} disabled={month <= today.slice(0, 7)} aria-label={t.prevMonth}>
            ‹
          </button>
          <strong>{title}</strong>
          <button type="button" onClick={() => shift(1)} disabled={month >= last.slice(0, 7)} aria-label={t.nextMonth}>
            ›
          </button>
        </div>
        <div className="cal-grid" role="grid" aria-busy={free === null}>
          {weekdays.map((w) => (
            <span key={w} className="cal-wd" aria-hidden="true">
              {w}
            </span>
          ))}
          {Array.from({ length: lead }, (_, i) => (
            <span key={`b${i}`} />
          ))}
          {Array.from({ length: daysInMonth }, (_, i) => {
            const d = `${month}-${String(i + 1).padStart(2, '0')}`
            const ok = Boolean(free?.has(d))
            return (
              <button key={d} type="button" className={`cal-day${d === selected ? ' is-on' : ''}${ok ? ' is-free' : ''}${d === today ? ' is-today' : ''}`} disabled={!ok} onClick={() => onPick(d)} aria-pressed={d === selected}>
                {i + 1}
              </button>
            )
          })}
        </div>
        <p className="cal-note" aria-live="polite">
          {free === null ? t.loading : free.size === 0 ? t.noDays : ' '}
        </p>
      </div>
    </section>
  )
}

function TimeStep({
  t,
  whenLabel,
  selected,
  onPick,
  query,
}: {
  t: Dictionary['flow']
  whenLabel: string
  selected: string | null
  onPick: (tm: string) => void
  query: { procedureId: number; minutes: number; specialistId: number | null; date: string }
}) {
  const [slots, setSlots] = useState<string[] | null>(null)
  useEffect(() => {
    let live = true
    setSlots(null)
    fetchSlots(query).then((s) => live && setSlots(s))
    return () => {
      live = false
    }
  }, [query.procedureId, query.minutes, query.specialistId, query.date]) // eslint-disable-line react-hooks/exhaustive-deps

  const parts: [string, string[]][] = slots
    ? [
        ['☼', slots.filter((s) => s < '12:00')],
        ['◐', slots.filter((s) => s >= '12:00' && s < '17:00')],
        ['☾', slots.filter((s) => s >= '17:00')],
      ]
    : []
  return (
    <section aria-labelledby="flow-h">
      <h2 id="flow-h" className="flow-h">
        {t.chooseTime}
      </h2>
      <p className="flow-sub">{whenLabel}</p>
      {slots === null ? <p className="cal-note">{t.loading}</p> : null}
      {slots && !slots.length ? <p className="cal-note">{t.noSlots}</p> : null}
      {parts.map(([icon, list]) =>
        list.length ? (
          <div key={icon} className="slot-row">
            <span className="slot-part" aria-hidden="true">
              {icon}
            </span>
            <div className="slots">
              {list.map((s) => (
                <button key={s} type="button" className={`slot tabular${s === selected ? ' is-on' : ''}`} onClick={() => onPick(s)} aria-pressed={s === selected}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : null,
      )}
    </section>
  )
}

function DetailsStep(
  p: Props & { proc: FlowProcedure; option: { minutes: number; priceMinor: number }; specialist: FlowSpecialist | null; date: string; time: string; whenLabel: string },
) {
  const [state, action] = useActionState(submitBooking, initial)
  const [method, setMethod] = useState(p.methods.find((m) => m.usable)?.id ?? '')
  const [idem] = useState(() => (typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : ''))
  const fee = method === 'amex' && p.amexFeeBp ? surchargeMinor(p.option.priceMinor, p.amexFeeBp) : 0
  const err = state.status === 'error' && state.message ? checkoutError(state.message, p.checkoutT, p.giftT) : null
  return (
    <section aria-labelledby="flow-h">
      <h2 id="flow-h" className="flow-h">
        {p.t.yourDetails}
      </h2>
      <p className="flow-sub">
        {p.proc.title} · {p.option.minutes} {p.t.minutes} · {p.whenLabel}, {p.time}
        {p.specialist ? ` · ${p.specialist.name}` : ''}
      </p>
      <form action={action} className="form" noValidate>
        <Honeypot />
        <input type="hidden" name="idempotencyKey" value={idem} />
        <input type="hidden" name="locale" value={p.locale} />
        <input type="hidden" name="procedureId" value={p.proc.id} />
        <input type="hidden" name="minutes" value={p.option.minutes} />
        <input type="hidden" name="specialistId" value={p.specialist?.id ?? ''} />
        <input type="hidden" name="date" value={p.date} />
        <input type="hidden" name="time" value={p.time} />
        <CheckoutFields t={p.checkoutT} gift={p.giftT} common={p.common} locale={p.locale} methods={p.methods} errors={state.errors ?? {}} phoneRequired method={method} onMethod={setMethod} policyHref={`/${p.locale}/legal/booking`} />
        <Field label={p.t.notes} name="notes" optional optionalLabel={p.common.optional} hint={p.t.notesHint}>
          {(i) => <textarea className="textarea" id={i.id} name="notes" maxLength={1000} aria-describedby={i.describedBy} />}
        </Field>
        {fee ? (
          <p className="field-hint">
            {p.checkoutT.amexFee}: {formatMoney(fee, 'GEL', p.locale)}
          </p>
        ) : null}
        <p className="flow-policy">{p.t.requested}</p>
        <div role="status" aria-live="polite">
          {err ? <p className="form-status err">{err}</p> : null}
        </div>
        <div>
          <Submit label={method === 'bank_transfer' ? p.checkoutT.submitBank : p.checkoutT.submitCard} pending={p.common.sending} />
        </div>
      </form>
    </section>
  )
}
