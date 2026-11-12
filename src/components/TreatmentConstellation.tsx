'use client'

import Image from 'next/image'
import Link from 'next/link'
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react'
import { useMemo, useRef, useState, type CSSProperties } from 'react'
export { intensityOf } from '@/lib/intensity'

/* Treatment constellation: every procedure is a glowing capsule that spans
   the durations it comes in (x = minutes) and sits in its intensity lane
   (firm / medium / gentle). Filtered-out procedures fade back. */

export type ConstellationItem = {
  id: number
  slug: string
  title: string
  summary: string
  minutes: number[]
  priceLabel: string
  image: string
  intensity: 0 | 1 | 2 // 0 gentle, 1 medium, 2 firm
  visible: boolean
}

const LANE_COLOR = ['#7fd3a8', '#e3c48f', '#7fa8e6']


export function TreatmentConstellation({
  items,
  href,
  t,
}: {
  items: ConstellationItem[]
  href: (slug: string) => string
  t: { title: string; hint: string; axis: string; lanes: { firm: string; medium: string; gentle: string }; view: string; min: string }
}) {
  const reduce = useReducedMotion()
  const [hover, setHover] = useState<number | null>(null)
  const fieldRef = useRef<HTMLDivElement>(null)
  const inView = useInView(fieldRef, { once: true, amount: 0.2 })

  const { lo, hi, ticks, placed } = useMemo(() => {
    const all = items.flatMap((i) => i.minutes)
    const lo = Math.max(0, Math.floor((Math.min(...all, 60) - 10) / 15) * 15)
    const hi = Math.ceil((Math.max(...all, 60) + 10) / 15) * 15
    const ticks: number[] = []
    for (let m = lo; m <= hi; m += 15) ticks.push(m)
    const loAll = lo
    const hiAll = hi
    // stack capsules inside each lane so they never overlap
    const rows: Record<number, [number, number][][]> = { 0: [], 1: [], 2: [] }
    const placed = items.map((it) => {
      const a = Math.min(...it.minutes)
      const b = Math.max(...it.minutes)
      const room = Math.max(b, a + (hiAll - loAll) * 0.4) // leave space for the name
      const lane = rows[it.intensity]
      let r = lane.findIndex((row) => row.every(([x0, x1]) => room + 4 < x0 || a - 4 > x1))
      if (r < 0) {
        lane.push([])
        r = lane.length - 1
      }
      lane[r].push([a, room])
      return { ...it, a, b, row: r }
    })
    return { lo, hi, ticks, placed }
  }, [items])

  const x = (m: number) => ((m - lo) / (hi - lo)) * 100
  const laneOrder: (0 | 1 | 2)[] = [2, 1, 0]
  const laneLabel = { 0: t.lanes.gentle, 1: t.lanes.medium, 2: t.lanes.firm }
  const active = placed.find((p) => p.id === hover)

  return (
    <section className="atlas" aria-labelledby="atlas-title">
      <div className="atlas-head">
        <h2 id="atlas-title">{t.title}</h2>
        <p>{t.hint}</p>
      </div>
      <div ref={fieldRef} className="atlas-field" onPointerLeave={() => setHover(null)}>
        <div className="atlas-grid" aria-hidden="true">
          {ticks.map((m) => (
            <span key={m} className="atlas-tick" style={{ left: `${x(m)}%` }}>
              <i>{m}</i>
            </span>
          ))}
        </div>
        <ol className="atlas-lanes">
          {laneOrder.map((l) => {
            const inLane = placed.filter((p) => p.intensity === l)
            const rows = Math.max(1, ...inLane.map((p) => p.row + 1))
            return (
              <li key={l} className="atlas-lane" style={{ '--rows': rows, '--lane': LANE_COLOR[l] } as CSSProperties}>
                <span className="atlas-lane-label">
                  <span className="atlas-lane-dots" aria-hidden="true">
                    {[0, 1, 2].map((d) => (
                      <i key={d} data-on={d <= l} />
                    ))}
                  </span>
                  {laneLabel[l]}
                </span>
                <div className="atlas-track">
                  {inLane.map((p, k) => {
                    const left = x(p.a)
                    const width = Math.max(x(p.b) - left, 0)
                    return (
                      <motion.div
                        key={p.id}
                        className={`atlas-capsule${p.visible ? '' : ' is-dim'}${hover === p.id ? ' is-hover' : ''}`}
                        style={{ left: `${left}%`, width: `calc(${width}% + 44px)`, top: `calc(${p.row} * 52px + 6px)` }}
                        initial={reduce ? false : { opacity: 0, scaleX: 0.2 }}
                        animate={inView || reduce ? { opacity: 1, scaleX: 1 } : { opacity: 0, scaleX: 0.2 }}
                        transition={{ duration: 0.8, delay: reduce ? 0 : 0.1 + k * 0.08 + (2 - l) * 0.12, ease: [0.23, 1, 0.32, 1] }}
                      >
                        <Link
                          href={href(p.slug)}
                          className="atlas-capsule-link"
                          onPointerEnter={() => setHover(p.id)}
                          onFocus={() => setHover(p.id)}
                          onBlur={() => setHover(null)}
                          tabIndex={p.visible ? 0 : -1}
                          aria-label={`${p.title}, ${p.minutes.join(' / ')} ${t.min}, ${p.priceLabel}`}
                        >
                          <span className="atlas-thumb">
                            <Image src={p.image} alt="" fill sizes="40px" />
                          </span>
                          <span className="atlas-name">{p.title}</span>
                          {p.minutes.length > 1
                            ? p.minutes.map((m) => <span key={m} className="atlas-stop" style={{ left: `calc(22px + ${((m - p.a) / Math.max(1, p.b - p.a)) * 100}% - ${((m - p.a) / Math.max(1, p.b - p.a)) * 44}px)` }} aria-hidden="true" />)
                            : null}
                        </Link>
                      </motion.div>
                    )
                  })}
                </div>
              </li>
            )
          })}
        </ol>
        <p className="atlas-axis" aria-hidden="true">
          {t.axis} →
        </p>

        <AnimatePresence>
          {active ? (
            <motion.div
              key={active.id}
              className="atlas-pop"
              style={{ left: `clamp(120px, ${x((active.a + active.b) / 2)}%, calc(100% - 140px))` }}
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
              aria-hidden="true"
            >
              <span className="atlas-pop-img">
                <Image src={active.image} alt="" fill sizes="240px" />
              </span>
              <strong>{active.title}</strong>
              <span className="atlas-pop-meta tabular">
                {active.minutes.join(' / ')} {t.min} · {active.priceLabel}
              </span>
              <span className="atlas-pop-sum">{active.summary}</span>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </section>
  )
}
