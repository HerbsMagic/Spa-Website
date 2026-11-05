'use client'

import Link from 'next/link'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useMemo, useState } from 'react'
import { recommend, type FinderAnswers, type FinderItem } from '@/lib/finder'
import { track } from '@/lib/analytics-client'

type Item = FinderItem & { title: string; summary: string; href: string; priceLabel?: string | null }

export type QuizCopy = {
  title: string
  intro: string
  start: string
  restart: string
  browse: string
  yourAura: string
  matches: string
  gift: string
  giftHref: string
  browseHref: string
  disclaimer: string
  steps: { key: 'time' | 'feel' | 'setting'; q: string; a: Record<string, string> }[]
  names: { feel: Record<string, string>; time: Record<string, string> }
  stepLabel: string
}

const HUES: Record<string, [string, string]> = {
  deep: ['#172A3A', '#3E5C76'],
  gentle: ['#C9A063', '#F1DFC0'],
  restore: ['#0F3B2E', '#4F8A6E'],
  face: ['#B9786A', '#F0CDBF'],
  none: ['#1B4D3E', '#C9A063'],
}
const ENERGY: Record<string, { lobes: number; amp: number }> = {
  short: { lobes: 7, amp: 14 },
  mid: { lobes: 5, amp: 9 },
  long: { lobes: 3, amp: 5 },
  none: { lobes: 4, amp: 8 },
}

function blob(r: number, lobes: number, amp: number, phase: number) {
  const pts = 72
  let d = ''
  for (let i = 0; i <= pts; i++) {
    const t = (i / pts) * Math.PI * 2
    const rr = r + Math.sin(t * lobes + phase) * amp + Math.cos(t * (lobes - 1) - phase) * amp * 0.4
    d += `${i ? 'L' : 'M'}${(150 + Math.cos(t) * rr).toFixed(1)} ${(150 + Math.sin(t) * rr).toFixed(1)}`
  }
  return d + 'Z'
}

export function AuraQuiz({ items, copy }: { items: Item[]; copy: QuizCopy }) {
  const reduce = useReducedMotion()
  const [step, setStep] = useState(-1)
  const [a, setA] = useState<FinderAnswers>({})
  const total = copy.steps.length
  const done = step >= total
  const feel = a.feel ?? 'none'
  const time = a.time ?? 'none'
  const [c1, c2] = HUES[feel]!
  const e = ENERGY[time]!
  const layers = useMemo(() => [0, 1, 2].map((i) => blob(92 - i * 22, e.lobes + i, e.amp * (1 - i * 0.2), i * 1.3 + step)), [e.lobes, e.amp, step])
  const picks = useMemo(() => {
    if (!done) return []
    const r = recommend(items, a)
    return r.ids.map((id) => items.find((x) => x.id === id)!).filter(Boolean)
  }, [done, items, a])
  const name = `${copy.names.feel[feel] ?? copy.names.feel.none} ${copy.names.time[time] ?? copy.names.time.none}`

  const choose = (key: string, v: string) => {
    const next = { ...a, [key]: v }
    setA(next)
    setStep((s) => s + 1)
    if (step + 1 >= total) track('aura_quiz_complete', { feel: next.feel ?? 'skip', time: next.time ?? 'skip' }, 'aura-quiz')
  }

  const current = !done && step >= 0 ? copy.steps[step]! : null

  return (
    <div className="quiz">
      <div className="quiz-orb" aria-hidden="true">
        <svg viewBox="0 0 300 300">
          <defs>
            <radialGradient id="orbFill" cx="40%" cy="35%" r="70%">
              <motion.stop offset="0%" animate={{ stopColor: c2 }} transition={{ duration: 0.8 }} />
              <motion.stop offset="100%" animate={{ stopColor: c1 }} transition={{ duration: 0.8 }} />
            </radialGradient>
            <filter id="orbGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="14" />
            </filter>
          </defs>
          <motion.path d={layers[0]} fill={c2} opacity={0.35} filter="url(#orbGlow)" animate={{ d: layers[0] }} transition={{ duration: reduce ? 0 : 1, ease: [0.77, 0, 0.175, 1] }} />
          {layers.map((d, i) => (
            <motion.path
              key={i}
              d={d}
              fill={i === 0 ? 'url(#orbFill)' : 'none'}
              stroke={i === 0 ? 'none' : '#C9A063'}
              strokeWidth={i === 0 ? 0 : 1.2}
              opacity={i === 0 ? 1 : 0.7}
              animate={{ d }}
              transition={{ duration: reduce ? 0 : 1, ease: [0.77, 0, 0.175, 1], delay: i * 0.06 }}
            />
          ))}
        </svg>
        <div className="quiz-orb-spin" style={{ transform: `rotate(${Math.max(0, step + 1) * 40}deg)`, transition: reduce ? 'none' : 'transform 1.2s cubic-bezier(0.77, 0, 0.175, 1)' }} />
      </div>

      <div className="quiz-panel" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          {step === -1 ? (
            <motion.div key="intro" {...fade(reduce)}>
              <h2 className="quiz-title">{copy.title}</h2>
              <p className="lede">{copy.intro}</p>
              <button className="btn btn-gold" type="button" onClick={() => setStep(0)}>
                {copy.start}
              </button>
            </motion.div>
          ) : current ? (
            <motion.div key={`q${step}`} {...fade(reduce)}>
              <p className="quiz-step">
                {copy.stepLabel.replace('{a}', String(step + 1)).replace('{b}', String(total))}
              </p>
              <div className="quiz-progress" aria-hidden="true">
                {copy.steps.map((_, i) => (
                  <span key={i} data-on={i <= step} />
                ))}
              </div>
              <h3 className="quiz-q">{current.q}</h3>
              <div className="quiz-options">
                {Object.entries(current.a).map(([v, label], i) => (
                  <motion.button
                    key={v}
                    type="button"
                    className="quiz-option"
                    onClick={() => choose(current.key, v)}
                    initial={reduce ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 + i * 0.05, duration: 0.3 }}
                    whileHover={reduce ? undefined : { y: -3 }}
                    whileTap={{ scale: 0.97 }}
                  >
                    <span className="quiz-swatch" data-v={v} aria-hidden="true" />
                    {label}
                  </motion.button>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div key="result" {...fade(reduce)}>
              <p className="quiz-step">{copy.yourAura}</p>
              <h3 className="quiz-name">{name}</h3>
              {picks.length ? (
                <>
                  <p className="quiz-matches">{copy.matches}</p>
                  <ul className="quiz-picks">
                    {picks.map((pk) => (
                      <li key={pk.id}>
                        <Link href={pk.href}>
                          <span>{pk.title}</span>
                          {pk.priceLabel ? <em className="tabular">{pk.priceLabel}</em> : null}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
              {a.setting === 'gift' ? (
                <p>
                  <Link className="link-arrow" href={copy.giftHref}>
                    {copy.gift}
                  </Link>
                </p>
              ) : null}
              <p className="quiz-disclaimer">{copy.disclaimer}</p>
              <div className="hero-ctas">
                <button
                  className="btn btn-ghost btn-sm"
                  type="button"
                  onClick={() => {
                    setA({})
                    setStep(0)
                  }}
                >
                  {copy.restart}
                </button>
                <Link className="btn btn-gold btn-sm" href={copy.browseHref}>
                  {copy.browse}
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

function fade(reduce: boolean | null) {
  return {
    initial: reduce ? { opacity: 0 } : { opacity: 0, y: 14, filter: 'blur(4px)' },
    animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
    exit: reduce ? { opacity: 0 } : { opacity: 0, y: -10, filter: 'blur(4px)' },
    transition: { duration: 0.35, ease: [0.23, 1, 0.32, 1] as const },
  }
}
