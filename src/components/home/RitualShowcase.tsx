'use client'

import Image from 'next/image'
import Link from 'next/link'
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import { track } from '@/lib/analytics-client'
import { tpl } from '@/i18n/dictionaries'

/* "Signature rituals" — a product-showcase carousel for procedures.
   The selected ritual floats centre stage on aura rings; the others sit on an
   arc. Background colour and the giant word behind it follow the ritual's
   experience. Click, drag/swipe, arrow keys or the buttons to move. */

export type Ritual = {
  id: number | string
  title: string
  summary?: string | null
  category?: string | null
  href: string
  image: string
  minutes: number[]
  priceLabel?: string | null
  experience: string[]
}

export type RitualCopy = {
  kicker: string
  title: string
  view: string
  enquire: string
  enquireHref: string
  prev: string
  next: string
  hint: string
  of: string
  duration: string
  price: string
  feel: string
  onRequest: string
  priceList: string
  min: string
  priceListHref: string
  words: Record<string, string>
  feelLabels: Record<string, string>
}

const MOOD: Record<string, { bg: string; glow: string }> = {
  deep: { bg: '#14283a', glow: '#3e6a92' },
  gentle: { bg: '#5e4520', glow: '#d9b273' },
  restore: { bg: '#0c3326', glow: '#4f9a77' },
  face: { bg: '#5a2f2a', glow: '#d49482' },
  none: { bg: '#10302a', glow: '#c9a063' },
}
const moodOf = (r: Ritual) => r.experience.find((e) => MOOD[e]) ?? 'none'

export function RitualShowcase({ items, copy }: { items: Ritual[]; copy: RitualCopy }) {
  const reduce = useReducedMotion()
  const [i, setI] = useState(0)
  const [narrow, setNarrow] = useState(false)
  const n = items.length
  const cur = items[i]
  const mood = moodOf(cur)
  const drag = useRef<{ x: number; moved: boolean } | null>(null)

  // gentle tilt of the hero image toward the pointer
  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const rx = useSpring(useTransform(py, [-1, 1], [6, -6]), { stiffness: 120, damping: 16 })
  const ry = useSpring(useTransform(px, [-1, 1], [-8, 8]), { stiffness: 120, damping: 16 })

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 760px)')
    const on = () => setNarrow(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  const go = useCallback(
    (to: number) => {
      const next = ((to % n) + n) % n
      setI(next)
      track('ritual_view', { position: next + 1 }, undefined)
    },
    [n],
  )

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      go(i + 1)
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      go(i - 1)
    }
  }
  const onDown = (e: PointerEvent) => {
    drag.current = { x: e.clientX, moved: false }
  }
  const onMove = (e: PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect()
    if (!reduce && e.pointerType === 'mouse') {
      px.set(((e.clientX - r.left) / r.width) * 2 - 1)
      py.set(((e.clientY - r.top) / r.height) * 2 - 1)
    }
    const d = drag.current
    if (!d || d.moved) return // one step per swipe
    const dx = e.clientX - d.x
    if (Math.abs(dx) > 60) {
      d.moved = true
      go(i + (dx < 0 ? 1 : -1))
    }
  }
  const onUp = () => {
    window.setTimeout(() => (drag.current = null), 0)
  }

  const spread = narrow ? 120 : 250
  const durations = cur.minutes.length ? `${cur.minutes.join(' / ')} ${copy.min}` : '—'
  const feel = copy.feelLabels[mood] ?? copy.feelLabels.none

  return (
    <section
      className="rituals on-dark"
      aria-roledescription="carousel"
      aria-labelledby="rituals-title"
      style={{ '--r-bg': MOOD[mood].bg, '--r-glow': MOOD[mood].glow } as CSSProperties}
    >
      <div className="rituals-bg" aria-hidden="true" />
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.p
          key={mood}
          className="rituals-word"
          aria-hidden="true"
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 40, filter: 'blur(12px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: -40, filter: 'blur(12px)' }}
          transition={{ duration: 0.7, ease: [0.23, 1, 0.32, 1] }}
        >
          {copy.words[mood] ?? copy.words.none}
        </motion.p>
      </AnimatePresence>

      <div className="container rituals-inner">
        <div className="rituals-copy">
          <p className="rituals-kicker">{copy.kicker}</p>
          <h2 id="rituals-title">{copy.title}</h2>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={cur.id}
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
              className="rituals-detail"
            >
              {cur.category ? <p className="rituals-cat">{cur.category}</p> : null}
              <h3>{cur.title}</h3>
              {cur.summary ? <p className="rituals-summary">{cur.summary}</p> : null}
              <div className="rituals-ctas">
                <Link className="btn btn-gold" href={cur.href}>
                  {copy.view}
                </Link>
                <Link className="btn btn-ghost" href={copy.enquireHref}>
                  {copy.enquire}
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div
          className="rituals-stage"
          tabIndex={0}
          role="group"
          aria-label={copy.hint}
          onKeyDown={onKey}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onPointerLeave={() => {
            px.set(0)
            py.set(0)
            onUp()
          }}
        >
          <div className="rituals-pedestal" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>

          {items.map((r, k) => {
            let o = k - i
            if (o > n / 2) o -= n
            if (o < -n / 2) o += n
            const a = Math.abs(o)
            const active = o === 0
            return (
              <motion.button
                key={r.id}
                type="button"
                className={`ritual-card${active ? ' is-active' : ''}`}
                aria-label={r.title}
                aria-current={active ? 'true' : undefined}
                tabIndex={active ? -1 : 0}
                onClick={() => {
                  if (drag.current?.moved) return
                  if (!active) go(k)
                }}
                initial={false}
                animate={{
                  x: o * spread - (a > 1 ? Math.sign(o) * (a - 1) * spread * 0.35 : 0),
                  y: active ? 0 : 26 + a * a * 12,
                  rotate: o * 7,
                  scale: active ? 1 : Math.max(0.42, 0.68 - (a - 1) * 0.14),
                  opacity: a > 2 ? 0 : active ? 1 : 0.75 - (a - 1) * 0.3,
                  zIndex: 10 - a,
                }}
                transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 170, damping: 24, mass: 0.9 }}
                style={{ pointerEvents: a > 2 ? 'none' : undefined }}
              >
                <motion.span className="ritual-arch" style={active && !reduce ? { rotateX: rx, rotateY: ry } : undefined}>
                  <Image src={r.image} alt="" fill sizes="(min-width: 900px) 320px, 60vw" draggable={false} />
                  <span className="ritual-sheen" aria-hidden="true" />
                </motion.span>
              </motion.button>
            )
          })}

          {/* ingredient-style callouts around the featured ritual */}
          <AnimatePresence initial={false}>
            <motion.ul
              key={cur.id}
              className="rituals-callouts"
              initial="hide"
              animate="show"
              exit="hide"
              variants={{ show: { transition: { staggerChildren: reduce ? 0 : 0.08, delayChildren: reduce ? 0 : 0.2 } }, hide: {} }}
            >
              {[
                { k: 'duration', label: copy.duration, value: durations },
                { k: 'price', label: copy.price, value: cur.priceLabel ?? copy.onRequest },
                { k: 'feel', label: copy.feel, value: feel },
              ].map((c) => (
                <motion.li
                  key={c.k}
                  className={`rituals-callout is-${c.k}`}
                  variants={{ hide: { opacity: 0, scale: 0.85 }, show: { opacity: 1, scale: 1 } }}
                  transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
                >
                  <span className="rituals-callout-label">{c.label}</span>
                  <span className="rituals-callout-value">{c.value}</span>
                </motion.li>
              ))}
            </motion.ul>
          </AnimatePresence>
        </div>

        <div className="rituals-nav">
          <button type="button" className="rituals-arrow" onClick={() => go(i - 1)} aria-label={copy.prev}>
            ←
          </button>
          <div className="rituals-progress" aria-hidden="true">
            <span style={{ transform: `scaleX(${(i + 1) / n})` }} />
          </div>
          <p className="rituals-count tabular" aria-live="polite">
            <span className="visually-hidden">{cur.title}, </span>
            {String(i + 1).padStart(2, '0')} <span aria-hidden="true">/</span>
            <span className="visually-hidden"> {copy.of} </span> {String(n).padStart(2, '0')}
          </p>
          <button type="button" className="rituals-arrow" onClick={() => go(i + 1)} aria-label={copy.next}>
            →
          </button>
          <Link className="rituals-all" href={copy.priceListHref}>
            {copy.priceList} →
          </Link>
        </div>
        <p className="rituals-hint" aria-hidden="true">
          {tpl(copy.hint, {})}
        </p>
      </div>
    </section>
  )
}
