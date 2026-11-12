'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Botanical, FloatingField, type BotanicalKind, type FloatItem } from './Botanicals'
import { track } from '@/lib/analytics-client'
import { tpl } from '@/i18n/dictionaries'

gsap.registerPlugin(useGSAP, ScrollTrigger)

/* "A visit, in four movements" — a pinned, scroll-driven story of a visit
   (Arrive → Warm → Release → Restore). Each movement swaps the arch image
   with a circular reveal, a giant background word and its own floating
   botanicals. "Release" holds a small game: catch three botanicals into the
   bottle to craft an oil blend you can ask for at your aroma ritual.
   On small screens or with reduced motion the movements simply stack. */

type Step = { n: string; title: string; text: string; meta: string; word: string }
type Oil = { label: string; note: string; adj: string; noun: string }
export type JourneyCopy = {
  kicker: string
  title: string
  hint: string
  of: string
  steps: [Step, Step, Step, Step]
  blend: {
    title: string
    hint: string
    yours: string
    cta: string
    again: string
    left: string
    note: string
    oils: Record<OilKey, Oil>
  }
}
type OilKey = 'lavender' | 'eucalyptus' | 'citrus' | 'rose' | 'cedar'
const OILS: { key: OilKey; kind: BotanicalKind; color: string }[] = [
  { key: 'lavender', kind: 'lavender', color: '#a593e0' },
  { key: 'eucalyptus', kind: 'eucalyptus', color: '#7fb8a0' },
  { key: 'citrus', kind: 'citrus', color: '#f2b45a' },
  { key: 'rose', kind: 'rose', color: '#e59a90' },
  { key: 'cedar', kind: 'cedar', color: '#9a7a4e' },
]
const IMAGES = ['/images/sanctuary.webp', '/images/hot-stone.webp', '/images/aroma-ritual.webp', '/images/journal-rest.webp']
const TINTS = ['#0f2f27', '#2a2118', '#2b1f2c', '#132a33']
const FIELDS: FloatItem[][] = [
  [
    { kind: 'eucalyptus', x: 6, y: 18, depth: 0.9, rot: -20 },
    { kind: 'lavender', x: 84, y: 12, depth: 0.4, rot: 18 },
    { kind: 'eucalyptus', x: 88, y: 70, depth: 0.7, rot: 40 },
    { kind: 'lavender', x: 12, y: 78, depth: 0.25, rot: -8 },
  ],
  [
    { kind: 'stone', x: 4, y: 70, depth: 1, rot: -8, size: 90 },
    { kind: 'stone', x: 82, y: 78, depth: 0.7, rot: 12, size: 90 },
    { kind: 'stone', x: 86, y: 16, depth: 0.3, rot: 0, size: 90 },
    { kind: 'eucalyptus', x: 10, y: 12, depth: 0.45, rot: 30 },
  ],
  [
    { kind: 'drop', x: 8, y: 16, depth: 0.8, rot: -10 },
    { kind: 'rose', x: 86, y: 20, depth: 0.95, rot: 25 },
    { kind: 'citrus', x: 82, y: 76, depth: 0.5, rot: 0 },
    { kind: 'drop', x: 14, y: 74, depth: 0.35, rot: 8 },
    { kind: 'lavender', x: 48, y: 4, depth: 0.2, rot: 70 },
  ],
  [
    { kind: 'cedar', x: 6, y: 20, depth: 0.85, rot: -25 },
    { kind: 'rose', x: 88, y: 66, depth: 0.6, rot: -30 },
    { kind: 'eucalyptus', x: 84, y: 10, depth: 0.3, rot: 60 },
    { kind: 'stone', x: 10, y: 80, depth: 0.5, size: 80 },
  ],
]

/* ---------- blend game ---------- */
function BlendCraft({ copy, aromaHref }: { copy: JourneyCopy['blend']; aromaHref: string }) {
  const reduce = useReducedMotion()
  const [picks, setPicks] = useState<OilKey[]>([])
  const full = picks.length >= 3
  const name = full ? `${copy.oils[picks[0]].adj} ${copy.oils[picks[2]].noun}` : ''

  const pick = (k: OilKey) => {
    if (full || picks.includes(k)) return
    const next = [...picks, k]
    setPicks(next)
    if ('vibrate' in navigator) navigator.vibrate?.(8)
    if (next.length === 3) track('blend_complete', { oils: next.join('+') }, 'blend')
  }

  return (
    <div className="blend">
      <p className="blend-title">{copy.title}</p>
      <LayoutGroup>
        <div className="blend-row">
          <ul className="blend-chips">
            {OILS.map((o) => {
              const used = picks.includes(o.key)
              return (
                <li key={o.key}>
                  <button type="button" className="blend-chip" onClick={() => pick(o.key)} disabled={used || full} aria-pressed={used} style={{ '--c': o.color } as CSSProperties}>
                    <span className="blend-chip-art">
                      {!used ? (
                        <motion.span layoutId={`oil-${o.key}`} className="blend-piece" transition={{ type: 'spring', stiffness: 260, damping: 22 }}>
                          <Botanical kind={o.kind} size={40} />
                        </motion.span>
                      ) : null}
                    </span>
                    <span className="blend-chip-label">{copy.oils[o.key].label}</span>
                  </button>
                </li>
              )
            })}
          </ul>

          <div className="blend-bottle" role="img" aria-label={picks.length ? picks.map((k) => copy.oils[k].label).join(', ') : copy.hint}>
            <svg viewBox="0 0 120 200" className="blend-glass" aria-hidden="true">
              <defs>
                <clipPath id="blend-body">
                  <path d="M42 46 V30 H78 V46 C100 58 108 80 108 110 V170 C108 184 98 192 84 192 H36 C22 192 12 184 12 170 V110 C12 80 20 58 42 46 Z" />
                </clipPath>
                <linearGradient id="blend-shine" x1="0" x2="1">
                  <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
                  <stop offset="0.25" stopColor="#fff" stopOpacity="0" />
                </linearGradient>
              </defs>
              <rect x="46" y="6" width="28" height="24" rx="5" fill="#7d5e2b" />
              <rect x="46" y="6" width="28" height="6" rx="3" fill="#c9a063" />
              <g clipPath="url(#blend-body)">
                <rect x="0" y="0" width="120" height="200" fill="rgb(244 239 230 / 0.06)" />
                {picks.map((k, i) => {
                  const c = OILS.find((o) => o.key === k)!.color
                  const h = 46
                  const y = 192 - (i + 1) * h
                  return (
                    <motion.g key={k} initial={reduce ? false : { y: h }} animate={{ y: 0 }} transition={{ duration: 0.9, ease: [0.23, 1, 0.32, 1], delay: reduce ? 0 : 0.35 }}>
                      <rect x="0" y={y} width="120" height={h + 2} fill={c} opacity={0.85} />
                      <path className="blend-wave" d={`M0 ${y} Q15 ${y - 5} 30 ${y} T60 ${y} T90 ${y} T120 ${y} V${y + 6} H0 Z`} fill={c} />
                    </motion.g>
                  )
                })}
                <rect x="0" y="0" width="120" height="200" fill="url(#blend-shine)" />
              </g>
              <path d="M42 46 V30 H78 V46 C100 58 108 80 108 110 V170 C108 184 98 192 84 192 H36 C22 192 12 184 12 170 V110 C12 80 20 58 42 46 Z" fill="none" stroke="rgb(244 239 230 / 0.55)" strokeWidth="2" />
            </svg>
            <div className="blend-in">
              {picks.map((k) => {
                const o = OILS.find((x) => x.key === k)!
                return (
                  <motion.span key={k} layoutId={`oil-${k}`} className="blend-piece is-in" transition={{ type: 'spring', stiffness: 260, damping: 22 }}>
                    <Botanical kind={o.kind} size={30} />
                  </motion.span>
                )
              })}
            </div>
          </div>
        </div>
      </LayoutGroup>

      <div className="blend-foot" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          {full ? (
            <motion.div key="done" className="blend-result" initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <span className="blend-yours">{copy.yours}</span>
              <strong>{name}</strong>
              <span className="blend-notes">{picks.map((k) => copy.oils[k].note).join(' · ')}</span>
              <div className="blend-ctas">
                <Link className="btn btn-gold btn-sm" href={aromaHref}>
                  {copy.cta}
                </Link>
                <button type="button" className="blend-link" onClick={() => setPicks([])}>
                  {copy.again}
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.p key="hint" className="blend-hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {picks.length ? tpl(copy.left, { n: 3 - picks.length }) : copy.hint}
            </motion.p>
          )}
        </AnimatePresence>
        <p className="blend-note">{copy.note}</p>
      </div>
    </div>
  )
}

/* ---------- the journey ---------- */
export function RitualJourney({ copy, aromaHref }: { copy: JourneyCopy; aromaHref: string }) {
  const reduce = useReducedMotion()
  const root = useRef<HTMLElement>(null)
  const fill = useRef<HTMLSpanElement>(null)
  const st = useRef<ScrollTrigger | null>(null)
  const [step, setStep] = useState(0)
  const [pinned, setPinned] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 900px) and (prefers-reduced-motion: no-preference)')
    const on = () => setPinned(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  useGSAP(
    () => {
      if (!pinned || !root.current) return
      const q = gsap.utils.selector(root)
      const imgs = q('.journey-img')
      const words = q('.journey-word')
      gsap.set(imgs.slice(1), { clipPath: 'circle(0% at 50% 62%)' })
      gsap.set(words.slice(1), { opacity: 0, yPercent: 40 })
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: () => `+=${window.innerHeight * 3.4}`,
          pin: '.journey-pin',
          scrub: 0.6,
          anticipatePin: 1,
          onUpdate: (self) => {
            if (fill.current) fill.current.style.transform = `scaleX(${self.progress})`
            const s = Math.min(3, Math.floor(self.progress * 4 + 0.08))
            setStep((cur) => (cur === s ? cur : s))
          },
        },
      })
      st.current = tl.scrollTrigger ?? null
      for (let k = 1; k < 4; k++) {
        const at = k - 0.45
        tl.to(imgs[k], { clipPath: 'circle(85% at 50% 62%)', duration: 0.6 }, at)
        tl.fromTo(imgs[k], { scale: 1.18 }, { scale: 1, duration: 0.9 }, at)
        tl.to(words[k - 1], { opacity: 0, yPercent: -40, duration: 0.4 }, at)
        tl.to(words[k], { opacity: 1, yPercent: 0, duration: 0.5 }, at + 0.15)
      }
      tl.to({}, { duration: 0.5 }, 3.4) // breathing room at the end
    },
    { scope: root, dependencies: [pinned], revertOnUpdate: true },
  )

  const goTo = (k: number) => {
    const t = st.current
    if (!t) return
    window.scrollTo({ top: t.start + ((k + 0.25) / 4) * (t.end - t.start), behavior: 'smooth' })
  }

  const tint = TINTS[step]

  if (!pinned) {
    // stacked version: small screens and reduced motion
    return (
      <section className="journey is-stacked on-dark" aria-labelledby="journey-title">
        <div className="container">
          <p className="journey-kicker">{copy.kicker}</p>
          <h2 id="journey-title" className="journey-title">
            {copy.title}
          </h2>
          <ol className="journey-list">
            {copy.steps.map((s, i) => (
              <li key={i} className="journey-item" style={{ '--tint': TINTS[i] } as CSSProperties}>
                <div className="journey-arch">
                  <Image src={IMAGES[i]} alt="" fill sizes="90vw" className="journey-img" />
                  <span className="journey-meta-chip">{s.meta}</span>
                </div>
                <p className="journey-num">
                  {String(i + 1).padStart(2, '0')} · {s.n}
                </p>
                <h3>{s.title}</h3>
                <p className="journey-text">{s.text}</p>
                {i === 2 ? <BlendCraft copy={copy.blend} aromaHref={aromaHref} /> : null}
              </li>
            ))}
          </ol>
        </div>
      </section>
    )
  }

  const s = copy.steps[step]
  return (
    <section ref={root} className="journey on-dark" aria-labelledby="journey-title">
      <div className="journey-pin" style={{ '--tint': tint } as CSSProperties}>
        <div className="journey-bg" aria-hidden="true" />
        <div className="journey-words" aria-hidden="true">
          {copy.steps.map((x, i) => (
            <p key={i} className="journey-word">
              {x.word}
            </p>
          ))}
        </div>

        <div className="container journey-grid">
          <div className={`journey-copy${step === 2 ? ' is-game' : ''}`}>
            <p className="journey-kicker">{copy.kicker}</p>
            <h2 id="journey-title" className="journey-title">
              {copy.title}
            </h2>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={step}
                className="journey-step"
                initial={{ opacity: 0, y: 26, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -18, filter: 'blur(6px)' }}
                transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
              >
                <p className="journey-num" aria-live="polite">
                  <span>{String(step + 1).padStart(2, '0')}</span> {s.n}
                </p>
                <h3>{s.title}</h3>
                <p className="journey-text">{s.text}</p>
                {step === 2 ? <BlendCraft copy={copy.blend} aromaHref={aromaHref} /> : null}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="journey-stage">
            {FIELDS.map((f, i) => (
              <FloatingField key={i} items={f} active={i === step} className="journey-field" />
            ))}
            <div className="journey-arch">
              {IMAGES.map((src, i) => (
                <Image key={src} src={src} alt="" fill sizes="(min-width: 900px) 40vw, 90vw" className="journey-img" style={{ zIndex: i }} priority={false} />
              ))}
              <span className="journey-arch-ring" aria-hidden="true" />
            </div>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={step}
                className="journey-meta-chip"
                initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.8, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
              >
                {s.meta}
              </motion.span>
            </AnimatePresence>
          </div>
        </div>

        <div className="container journey-rail">
          <div className="journey-track" aria-hidden="true">
            <span ref={fill} />
          </div>
          <ol>
            {copy.steps.map((x, i) => (
              <li key={i}>
                <button type="button" className={i === step ? 'is-on' : i < step ? 'is-done' : ''} onClick={() => goTo(i)} aria-current={i === step ? 'step' : undefined}>
                  <span>{String(i + 1).padStart(2, '0')}</span>
                  {x.n}
                </button>
              </li>
            ))}
          </ol>
          <p className="journey-hint">{copy.hint}</p>
        </div>
      </div>
    </section>
  )
}
