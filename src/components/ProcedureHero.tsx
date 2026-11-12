'use client'

import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react'
import { FloatingField, type BotanicalKind, type FloatItem } from './home/Botanicals'

/* Cinematic procedure hero: drifting arch image with scroll parallax,
   botanicals that match the treatment, and a "Your time" dial — choose a
   duration and the arc sweeps round a 60-minute face while the price rolls. */

type Opt = { minutes: number; price: string; label?: string | null }

const KINDS: Record<string, BotanicalKind[]> = {
  'hot-river-stone-four-hands-massage': ['stone', 'stone', 'eucalyptus', 'stone'],
  'sultan-four-hands-massage': ['drop', 'lavender', 'rose', 'citrus'],
  'peeling-massage': ['citrus', 'drop', 'rose', 'citrus'],
  'luxury-algae-massage': ['drop', 'eucalyptus', 'drop', 'cedar'],
  'nefertiti-massage': ['rose', 'drop', 'lavender', 'rose'],
  'manual-lymphatic-drainage': ['drop', 'drop', 'eucalyptus', 'drop'],
  'deep-tissue-massage': ['stone', 'eucalyptus', 'cedar', 'stone'],
  'myofascial-massage': ['cedar', 'stone', 'eucalyptus', 'drop'],
  'classical-massage': ['eucalyptus', 'drop', 'lavender', 'stone'],
  'hot-stone': ['stone', 'stone', 'eucalyptus', 'stone'],
  'aroma-ritual': ['drop', 'lavender', 'rose', 'citrus'],
  'facial-care': ['rose', 'drop', 'citrus', 'rose'],
  'deep-tissue': ['stone', 'eucalyptus', 'cedar', 'stone'],
  myofascial: ['cedar', 'stone', 'eucalyptus', 'drop'],
  'classic-massage': ['eucalyptus', 'drop', 'lavender', 'stone'],
}
const SPOTS: Omit<FloatItem, 'kind'>[] = [
  { x: 4, y: 12, depth: 0.9, rot: -18 },
  { x: 90, y: 8, depth: 0.35, rot: 22 },
  { x: 92, y: 74, depth: 0.75, rot: 8 },
  { x: 8, y: 80, depth: 0.45, rot: -6 },
]

function Dial({ minutes }: { minutes: number }) {
  const reduce = useReducedMotion()
  const R1 = 86
  const R2 = 72
  const first = Math.min(1, minutes / 60)
  const second = Math.max(0, Math.min(1, (minutes - 60) / 60))
  return (
    <svg viewBox="0 0 200 200" className="phero-dial" aria-hidden="true">
      {Array.from({ length: 60 }, (_, i) => {
        const a = (i / 60) * Math.PI * 2 - Math.PI / 2
        const long = i % 5 === 0
        const r0 = long ? 92 : 95
        return <line key={i} x1={100 + Math.cos(a) * r0} y1={100 + Math.sin(a) * r0} x2={100 + Math.cos(a) * 99} y2={100 + Math.sin(a) * 99} className={long ? 'tick is-long' : 'tick'} />
      })}
      <circle cx="100" cy="100" r={R1} className="track" />
      <circle cx="100" cy="100" r={R2} className="track" />
      <motion.circle
        cx="100"
        cy="100"
        r={R1}
        className="arc"
        initial={false}
        animate={{ pathLength: first }}
        transition={reduce ? { duration: 0 } : { duration: 0.9, ease: [0.23, 1, 0.32, 1] }}
        transform="rotate(-90 100 100)"
      />
      <motion.circle
        cx="100"
        cy="100"
        r={R2}
        className="arc is-second"
        initial={false}
        animate={{ pathLength: second, opacity: second > 0 ? 1 : 0 }}
        transition={reduce ? { duration: 0 } : { duration: 0.9, delay: second > 0 ? 0.5 : 0, ease: [0.23, 1, 0.32, 1] }}
        transform="rotate(-90 100 100)"
      />
    </svg>
  )
}

export function ProcedureHero({
  crumbs,
  title,
  summary,
  category,
  image,
  slug,
  options,
  priceOnRequest,
  level,
  feels,
  bookHref,
  t,
}: {
  crumbs: ReactNode
  title: string
  summary: string
  category?: string | null
  image: ReactNode
  slug: string
  options: Opt[]
  priceOnRequest: boolean
  level: 0 | 1 | 2
  feels?: string | null
  bookHref?: string | null
  t: { yourTime: string; chooseTime: string; enquireFor: string; intensity: string; feels: string; min: string; priceOnRequest: string; lanes: { firm: string; medium: string; gentle: string } }
}) {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLElement>(null)
  const [i, setI] = useState(0)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '18%'])
  const words = title.split(/\s+/)
  const opt = options[i]
  const kinds = KINDS[slug] ?? ['eucalyptus', 'lavender', 'drop', 'stone']
  const field = SPOTS.map((s, k) => ({ ...s, kind: kinds[k % kinds.length] }))
  const levelName = [t.lanes.gentle, t.lanes.medium, t.lanes.firm][level]

  useEffect(() => setI(0), [slug])

  return (
    <section ref={ref} className="phero on-dark">
      <div className="phero-bg" aria-hidden="true" />
      <div className="container">
        {crumbs}
        <div className="phero-grid">
          <div className="phero-copy">
            {category ? (
              <motion.p className="phero-cat" initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
                {category}
              </motion.p>
            ) : null}
            <h1 className="phero-title">
              {words.map((w, k) => (
                <Fragment key={k}>
                <span className="word">
                  <motion.span
                    className="word-inner"
                    initial={reduce ? false : { y: '110%', rotate: 3 }}
                    animate={{ y: '0%', rotate: 0 }}
                    transition={{ duration: 0.85, delay: 0.1 + k * 0.08, ease: [0.23, 1, 0.32, 1] }}
                  >
                    {w}
                  </motion.span>
                </span>
                {k < words.length - 1 ? ' ' : null}
                </Fragment>
              ))}
            </h1>
            <motion.p className="phero-summary" initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.45 }}>
              {summary}
            </motion.p>

            <motion.dl className="phero-facts" initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.6 }}>
              <div>
                <dt>{t.intensity}</dt>
                <dd>
                  <span className="phero-level" aria-hidden="true">
                    {[0, 1, 2].map((d) => (
                      <i key={d} data-on={d <= level} />
                    ))}
                  </span>
                  {levelName}
                </dd>
              </div>
              {feels ? (
                <div>
                  <dt>{t.feels}</dt>
                  <dd>{feels}</dd>
                </div>
              ) : null}
            </motion.dl>
          </div>

          <div className="phero-stage">
            <FloatingField items={field} className="phero-float" />
            <motion.div className="phero-arch" style={{ y }}>
              <div className="phero-arch-img">{image}</div>
              <span className="phero-arch-ring" aria-hidden="true" />
            </motion.div>

            {opt ? (
              <motion.div className="phero-time" initial={reduce ? false : { opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, delay: 0.7, ease: [0.23, 1, 0.32, 1] }}>
                <p className="phero-time-label">{t.yourTime}</p>
                <div className="phero-dial-wrap">
                  <Dial minutes={opt.minutes} />
                  <div className="phero-dial-center" aria-live="polite">
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span key={opt.minutes} className="phero-min tabular" initial={reduce ? false : { y: 22, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={reduce ? { opacity: 0 } : { y: -22, opacity: 0 }} transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}>
                        {opt.minutes}
                      </motion.span>
                    </AnimatePresence>
                    <span className="phero-min-unit">{t.min}</span>
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span key={opt.price} className="phero-price tabular" initial={reduce ? false : { y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, delay: 0.05 }}>
                        {priceOnRequest ? t.priceOnRequest : opt.price}
                      </motion.span>
                    </AnimatePresence>
                  </div>
                </div>
                {options.length > 1 ? (
                  <div className="phero-opts" role="radiogroup" aria-label={t.chooseTime}>
                    {options.map((o, k) => (
                      <button key={k} type="button" role="radio" aria-checked={k === i} onClick={() => setI(k)}>
                        {o.label || `${o.minutes} ${t.min}`}
                      </button>
                    ))}
                  </div>
                ) : null}
                <a className="btn btn-gold btn-sm phero-cta" href={bookHref ? `${bookHref}&m=${opt.minutes}&step=specialist` : '#enquiry'}>
                  {t.enquireFor.replace('{n}', String(opt.minutes))}
                </a>
              </motion.div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  )
}

/* Sticky chapter bar with scrollspy and a reading-progress line. */
export function ChapterNav({ items, label }: { items: { id: string; label: string }[]; label: string }) {
  const [active, setActive] = useState(items[0]?.id)
  const [progress, setProgress] = useState(0)
  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => Boolean(e))
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
        if (vis) setActive(vis.target.id)
      },
      { rootMargin: '-30% 0px -60% 0px' },
    )
    els.forEach((e) => io.observe(e))
    const onScroll = () => {
      const first = els[0]
      const last = els[els.length - 1]
      if (!first || !last) return
      const start = first.getBoundingClientRect().top + window.scrollY - 200
      const end = last.getBoundingClientRect().bottom + window.scrollY - window.innerHeight * 0.6
      setProgress(Math.min(1, Math.max(0, (window.scrollY - start) / Math.max(1, end - start))))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      io.disconnect()
      window.removeEventListener('scroll', onScroll)
    }
  }, [items])
  if (items.length < 2) return null
  return (
    <nav className="chapters" aria-label={label}>
      <ol>
        {items.map((it, k) => (
          <li key={it.id}>
            <a href={`#${it.id}`} aria-current={active === it.id ? 'true' : undefined}>
              <span>{String(k + 1).padStart(2, '0')}</span>
              {it.label}
            </a>
          </li>
        ))}
      </ol>
      <span className="chapters-progress" aria-hidden="true">
        <span style={{ transform: `scaleX(${progress})` }} />
      </span>
    </nav>
  )
}

