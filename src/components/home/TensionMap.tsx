'use client'

import Link from 'next/link'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type MutableRefObject } from 'react'
import { track } from '@/lib/analytics-client'
import { tpl } from '@/i18n/dictionaries'

/* ==========================================================================
   Tension map — "Where do you feel it today?"
   1. Map:      tap the body where you hold tension → warm amber glows
   2. Pressure: gentle / medium / firm
   3. Breathe:  hold the body for three breaths → the glows cool to green
   4. Ritual:   the matching procedure, with the reason in plain words
   A playful guide to the menu, never a medical assessment.
   ========================================================================== */

export type Intention = 'deep' | 'gentle' | 'restore' | 'face'
export type Zone = 'mind' | 'face' | 'neck' | 'upper' | 'lower' | 'legs'
export type Pressure = 'gentle' | 'medium' | 'firm'
type RitualPick = { title: string; href: string; minutes: number[]; priceLabel?: string | null }

export type TensionCopy = {
  steps: [string, string, string, string]
  mapPrompt: string
  mapHint: string
  pressurePrompt: string
  breathePrompt: string
  next: string
  justRelax: string
  hold: string
  inhale: string
  exhale: string
  count: string
  tension: string
  skip: string
  resultKicker: string
  resultFor: string
  resultCta: string
  enquire: string
  again: string
  browse: string
  disclaimer: string
  min: string
  and: string
  zones: Record<Zone, string>
  pressures: Record<Pressure, string>
}

const ZONES: { key: Zone; spots: { cx: number; cy: number; rx: number; ry: number }[]; label: [number, number] }[] = [
  { key: 'mind', spots: [{ cx: 100, cy: 14, rx: 26, ry: 12 }], label: [100, -2] },
  { key: 'face', spots: [{ cx: 100, cy: 46, rx: 15, ry: 18 }], label: [146, 46] },
  { key: 'neck', spots: [{ cx: 100, cy: 86, rx: 40, ry: 13 }], label: [158, 86] },
  { key: 'upper', spots: [{ cx: 100, cy: 128, rx: 30, ry: 24 }], label: [152, 128] },
  { key: 'lower', spots: [{ cx: 100, cy: 192, rx: 28, ry: 18 }], label: [148, 192] },
  {
    key: 'legs',
    spots: [
      { cx: 84, cy: 315, rx: 11, ry: 56 },
      { cx: 116, cy: 315, rx: 11, ry: 56 },
    ],
    label: [150, 315],
  },
]

/* body outline: left half as points, mirrored, smoothed with Catmull-Rom */
const LEFT: [number, number][] = [
  [91, 66], [84, 73], [71, 78], [59, 85], [52, 99], [49, 124], [46, 150], [43, 178], [40, 205], [37, 226], [40, 237], [47, 231],
  [51, 207], [55, 181], [59, 153], [63, 132], [65, 152], [66, 176], [64, 201], [66, 223], [70, 251], [73, 286], [75, 321],
  [77, 356], [78, 386], [74, 402], [80, 410], [92, 408], [93, 386], [92, 356], [93, 321], [95, 286], [97, 256], [100, 246],
]
function bodyPath() {
  const pts = [...LEFT, ...LEFT.slice(0, -1).reverse().map(([x, y]) => [200 - x, y] as [number, number])]
  let d = `M${pts[0][0]} ${pts[0][1]}`
  for (let i = 0; i < pts.length; i++) {
    const p0 = pts[(i - 1 + pts.length) % pts.length]
    const p1 = pts[i]
    const p2 = pts[(i + 1) % pts.length]
    const p3 = pts[(i + 2) % pts.length]
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0]} ${p2[1]}`
  }
  return d + 'Z'
}
const BODY = bodyPath()

/* warm → cool as tension is released */
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t))
const WARM = [242, 164, 70]
const COOL = [127, 211, 168]

export function recommend(zones: Zone[], pressure: Pressure | null): Intention {
  if (zones.length === 1 && zones[0] === 'face') return 'face'
  if (pressure === 'firm') return 'deep'
  if (zones.includes('legs') && pressure !== 'gentle') return 'restore'
  if (zones.includes('lower') && pressure === 'medium') return 'restore'
  if (zones.includes('face') && zones.length <= 2 && !zones.includes('lower')) return 'face'
  return 'gentle'
}

const INHALE_MS = 4000
const EXHALE_MS = 3000
const GOAL = 3

export function TensionMap({
  rituals,
  browseHref,
  enquireHref,
  t,
  breath,
  onMood,
}: {
  rituals: Partial<Record<Intention, RitualPick>>
  browseHref: string
  enquireHref: string
  t: TensionCopy
  breath: MutableRefObject<number>
  onMood: (m: Intention | null) => void
}) {
  const reduce = useReducedMotion()
  const [step, setStep] = useState(0)
  const [zones, setZones] = useState<Zone[]>([])
  const [pressure, setPressure] = useState<Pressure | null>(null)
  const [count, setCount] = useState(0)
  const [phase, setPhase] = useState<'idle' | 'in' | 'out'>('idle')
  const [hover, setHover] = useState<Zone | null>(null)
  const [ripple, setRipple] = useState<{ z: Zone; n: number } | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const raf = useRef(0)
  const holding = useRef(false)

  const mood = useMemo(() => recommend(zones, pressure), [zones, pressure])
  const released = step >= 3 ? 1 : count / GOAL
  const glow = `rgb(${mix(WARM, COOL, released).join(' ')})`

  useEffect(() => onMood(step >= 2 ? mood : null), [mood, step, onMood])
  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  const paint = useCallback(
    (v: number) => {
      breath.current = v
      rootRef.current?.style.setProperty('--breath', v.toFixed(3))
    },
    [breath],
  )
  const animateTo = useCallback(
    (to: number, ms: number, onEnd?: () => void) => {
      cancelAnimationFrame(raf.current)
      const from = breath.current
      const t0 = performance.now()
      const dur = Math.max(200, ms * Math.abs(to - from))
      const tick = (now: number) => {
        const k = Math.min(1, (now - t0) / dur)
        paint(from + (to - from) * (1 - Math.pow(1 - k, 3)))
        if (k < 1) raf.current = requestAnimationFrame(tick)
        else onEnd?.()
      }
      raf.current = requestAnimationFrame(tick)
    },
    [breath, paint],
  )

  const toggle = (z: Zone) => {
    if (step !== 0) return
    setZones((cur) => (cur.includes(z) ? cur.filter((x) => x !== z) : [...cur, z]))
    setRipple((r) => ({ z, n: (r?.n ?? 0) + 1 }))
    if ('vibrate' in navigator) navigator.vibrate?.(6)
  }
  const finish = () => {
    setStep(3)
    track('tension_map_complete', { zones: zones.join('+') || 'none', pressure: pressure ?? 'none', ritual: mood }, 'tension-map')
    if ('vibrate' in navigator) navigator.vibrate?.([12, 60, 12])
  }
  const begin = () => {
    if (step !== 2 || holding.current) return
    holding.current = true
    setPhase('in')
    animateTo(1, INHALE_MS)
  }
  const end = () => {
    if (!holding.current) return
    holding.current = false
    const full = breath.current > 0.85
    setPhase('out')
    animateTo(0, EXHALE_MS, () => {
      setPhase('idle')
      if (full)
        setCount((c) => {
          const next = c + 1
          if (next >= GOAL) window.setTimeout(finish, reduce ? 0 : 500)
          else if ('vibrate' in navigator) navigator.vibrate?.(10)
          return next
        })
    })
  }
  const reset = () => {
    setStep(0)
    setZones([])
    setPressure(null)
    setCount(0)
    paint(0)
  }

  const ritual = rituals[mood]
  const zoneList = (zones.length ? zones : (['mind'] as Zone[])).map((z) => t.zones[z].toLowerCase())
  const reason = tpl(t.resultFor, {
    zones: zoneList.length > 1 ? `${zoneList.slice(0, -1).join(', ')} ${t.and} ${zoneList[zoneList.length - 1]}` : zoneList[0],
    pressure: (pressure ? t.pressures[pressure] : t.pressures.gentle).toLowerCase(),
  })
  const breatheLabel = phase === 'in' ? t.inhale : phase === 'out' ? t.exhale : t.hold

  return (
    <div ref={rootRef} className={`tmap is-step-${step}`} style={{ '--glow': glow } as CSSProperties} role="group" aria-label={t.steps.join(', ')}>
      <ol className="tmap-steps" aria-hidden="true">
        {t.steps.map((s, i) => (
          <li key={s} className={i === step ? 'is-on' : i < step ? 'is-done' : ''}>
            <span>{String(i + 1).padStart(2, '0')}</span>
            {s}
          </li>
        ))}
      </ol>

      <div className="tmap-body">
        {/* the figure */}
        <div
          className={`tmap-figure${step === 2 ? ' is-breathing' : ''}`}
          data-phase={phase}
          onPointerDown={(e) => {
            if (step !== 2) return
            ;(e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId)
            begin()
          }}
          onPointerUp={end}
          onPointerCancel={end}
          onContextMenu={(e) => step === 2 && e.preventDefault()}
        >
          <svg viewBox="-20 -24 240 450" className="tmap-svg" aria-hidden="true">
            <defs>
              <radialGradient id="tmap-heat">
                <stop offset="0%" stopColor="var(--glow)" stopOpacity="0.95" />
                <stop offset="55%" stopColor="var(--glow)" stopOpacity="0.35" />
                <stop offset="100%" stopColor="var(--glow)" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="tmap-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#c9a063" stopOpacity="0.16" />
                <stop offset="1" stopColor="#c9a063" stopOpacity="0.04" />
              </linearGradient>
            </defs>

            {/* aura around the body, swelling with the breath */}
            <ellipse className="tmap-aura" cx="100" cy="200" rx="104" ry="214" />

            {/* outline: draws itself in, then a spark of light travels around it */}
            <path d={BODY} className="tmap-silhouette" fill="url(#tmap-fill)" pathLength={1} />
            <ellipse cx="100" cy="40" rx="22" ry="27" className="tmap-silhouette" fill="url(#tmap-fill)" pathLength={1} />
            <path d={BODY} className="tmap-spark" pathLength={1} />
            <path d="M100 100 V 232" className="tmap-spine" pathLength={1} />

            {/* heat where tension is held */}
            {ZONES.map((z) =>
              zones.includes(z.key)
                ? z.spots.map((s, i) => (
                    <g key={`${z.key}-${i}`} className="tmap-heat">
                      <ellipse cx={s.cx} cy={s.cy} rx={s.rx * 1.5} ry={s.ry * 1.5} fill="url(#tmap-heat)" />
                    </g>
                  ))
                : null,
            )}
            {ripple && zones.includes(ripple.z)
              ? ZONES.find((z) => z.key === ripple.z)!.spots.map((s, i) => (
                  <ellipse key={`${ripple.n}-${i}`} cx={s.cx} cy={s.cy} rx={s.rx} ry={s.ry} className="tmap-ripple" />
                ))
              : null}

            {/* hit areas */}
            {step === 0
              ? ZONES.map((z) =>
                  z.spots.map((s, i) => (
                    <ellipse
                      key={`${z.key}-hit-${i}`}
                      cx={s.cx}
                      cy={s.cy}
                      rx={s.rx + 6}
                      ry={s.ry + 6}
                      className={`tmap-hit${hover === z.key ? ' is-hover' : ''}${zones.includes(z.key) ? ' is-on' : ''}`}
                      onClick={() => toggle(z.key)}
                      onPointerEnter={() => setHover(z.key)}
                      onPointerLeave={() => setHover((h) => (h === z.key ? null : h))}
                    />
                  )),
                )
              : null}

            {/* labels sit on their glow, centred on the body */}
            {ZONES.filter((z) => zones.includes(z.key) || hover === z.key).map((z) => {
              const spot = z.spots.length > 1 ? { cx: 100, cy: z.spots[0].cy } : z.spots[0]
              return (
                <text key={z.key + '-label'} className="tmap-label" x={spot.cx} y={spot.cy + 3} textAnchor="middle">
                  {t.zones[z.key]}
                </text>
              )
            })}
          </svg>

          {step === 2 ? (
            <span className="tmap-breathe-cue" aria-hidden="true">
              {breatheLabel}
            </span>
          ) : null}
        </div>

        {/* the controls */}
        <div className="tmap-panel" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={step}
              className="tmap-stage"
              initial={reduce ? { opacity: 0 } : { opacity: 0, x: 18, filter: 'blur(4px)' }}
              animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, x: -12, filter: 'blur(4px)' }}
              transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
            >
              {step === 0 ? (
                <>
                  <p className="tmap-q">{t.mapPrompt}</p>
                  <p className="tmap-hint">{t.mapHint}</p>
                  <div className="tmap-chips" role="group" aria-label={t.mapPrompt}>
                    {ZONES.map((z) => (
                      <button key={z.key} type="button" className="tmap-chip" aria-pressed={zones.includes(z.key)} onClick={() => toggle(z.key)} onPointerEnter={() => setHover(z.key)} onPointerLeave={() => setHover(null)}>
                        {t.zones[z.key]}
                      </button>
                    ))}
                  </div>
                  <div className="tmap-actions">
                    <button type="button" className="btn btn-gold btn-sm" disabled={!zones.length} onClick={() => setStep(1)}>
                      {t.next}
                    </button>
                    <button
                      type="button"
                      className="tmap-link"
                      onClick={() => {
                        setZones(['mind'])
                        setPressure('gentle')
                        setStep(2)
                      }}
                    >
                      {t.justRelax}
                    </button>
                  </div>
                </>
              ) : step === 1 ? (
                <>
                  <p className="tmap-q">{t.pressurePrompt}</p>
                  <div className="tmap-pressure" role="radiogroup" aria-label={t.pressurePrompt}>
                    {(['gentle', 'medium', 'firm'] as Pressure[]).map((p, i) => (
                      <button key={p} type="button" role="radio" aria-checked={pressure === p} className="tmap-press" onClick={() => setPressure(p)}>
                        <span className="tmap-press-dots" aria-hidden="true">
                          {[0, 1, 2].map((d) => (
                            <i key={d} data-on={d <= i} />
                          ))}
                        </span>
                        {t.pressures[p]}
                      </button>
                    ))}
                  </div>
                  <div className="tmap-actions">
                    <button type="button" className="btn btn-gold btn-sm" disabled={!pressure} onClick={() => setStep(2)}>
                      {t.next}
                    </button>
                  </div>
                </>
              ) : step === 2 ? (
                <>
                  <p className="tmap-q">{t.breathePrompt}</p>
                  <div className="tmap-meter">
                    <span className="tmap-meter-label">{t.tension}</span>
                    <span className="tmap-meter-track">
                      <span style={{ transform: `scaleX(${1 - count / GOAL})` }} />
                    </span>
                    <b className="tabular">{Math.round((1 - count / GOAL) * 100)}%</b>
                  </div>
                  <button
                    type="button"
                    className="tmap-hold"
                    data-phase={phase}
                    onPointerDown={(e) => {
                      ;(e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId)
                      begin()
                    }}
                    onPointerUp={end}
                    onPointerCancel={end}
                    onKeyDown={(e) => {
                      if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
                        e.preventDefault()
                        begin()
                      }
                    }}
                    onKeyUp={(e) => {
                      if (e.key === ' ' || e.key === 'Enter') end()
                    }}
                    onContextMenu={(e) => e.preventDefault()}
                  >
                    <span className="tmap-hold-fill" aria-hidden="true" />
                    <span className="tmap-hold-label">{breatheLabel}</span>
                  </button>
                  <div className="tmap-actions">
                    <span className="tmap-dots" aria-hidden="true">
                      {Array.from({ length: GOAL }, (_, i) => (
                        <span key={i} data-on={i < count} />
                      ))}
                    </span>
                    <span role="status">{tpl(t.count, { n: count, total: GOAL })}</span>
                    <button type="button" className="tmap-link" onClick={finish}>
                      {t.skip}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <p className="tmap-kicker">{t.resultKicker}</p>
                  <p className="tmap-reason">{reason}</p>
                  {ritual ? (
                    <>
                      <p className="tmap-ritual">{ritual.title}</p>
                      <p className="tmap-meta tabular">
                        {ritual.minutes.length ? `${ritual.minutes.join(' / ')} ${t.min}` : ''}
                        {ritual.priceLabel ? ` · ${ritual.priceLabel}` : ''}
                      </p>
                      <div className="tmap-actions">
                        <Link className="btn btn-gold btn-sm" href={ritual.href}>
                          {t.resultCta}
                        </Link>
                        <Link className="btn btn-ghost btn-sm" href={enquireHref}>
                          {t.enquire}
                        </Link>
                      </div>
                    </>
                  ) : (
                    <div className="tmap-actions">
                      <Link className="btn btn-gold btn-sm" href={browseHref}>
                        {t.browse}
                      </Link>
                    </div>
                  )}
                  <button type="button" className="tmap-link tmap-again" onClick={reset}>
                    {t.again}
                  </button>
                </>
              )}
            </motion.div>
          </AnimatePresence>
          <p className="tmap-disclaimer">{t.disclaimer}</p>
        </div>
      </div>
    </div>
  )
}
