'use client'

import Link from 'next/link'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { tpl, type Dictionary } from '@/i18n/dictionaries'
import { recommend, type FinderAnswers, type FinderItem } from '@/lib/finder'
import { track } from '@/lib/analytics-client'

type Item = FinderItem & { title: string; summary: string; href: string }

const STEPS = ['time', 'feel', 'setting'] as const

export function Finder({ items, t, locale }: { items: Item[]; t: Dictionary['finder']; locale: string }) {
  const [step, setStep] = useState(-1)
  const [answers, setAnswers] = useState<FinderAnswers>({})
  const reduce = useReducedMotion()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const done = step >= STEPS.length

  useEffect(() => {
    if (step >= 0) headingRef.current?.focus()
    if (done) track('finder_complete', { time: answers.time ?? 'skip', feel: answers.feel ?? 'skip', setting: answers.setting ?? 'skip' }, 'finder')
  }, [step, done, answers])

  const q = step >= 0 && !done ? t.q[STEPS[step]] : null
  const key = STEPS[step]
  const result = done ? recommend(items, answers) : null
  const picks = result ? result.ids.map((id) => items.find((i) => i.id === id)!).filter(Boolean) : []

  const variants = {
    initial: reduce ? { opacity: 0 } : { opacity: 0, x: 24 },
    animate: { opacity: 1, x: 0 },
    exit: reduce ? { opacity: 0 } : { opacity: 0, x: -24 },
  }

  return (
    <div className="finder">
      {step === -1 ? (
        <div>
          <p className="lede">{t.intro}</p>
          <div className="finder-nav" style={{ marginTop: 'var(--s-6)' }}>
            <button className="btn" type="button" onClick={() => setStep(0)}>
              {t.start}
            </button>
            <Link className="btn btn-ghost" href={`/${locale}/procedures`}>
              {t.browse}
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="finder-progress" role="progressbar" aria-valuemin={0} aria-valuemax={STEPS.length} aria-valuenow={Math.min(step, STEPS.length)} aria-label={done ? t.resultTitle : tpl(t.step, { a: step + 1, b: STEPS.length })}>
            <span style={{ transform: `scaleX(${Math.min(step, STEPS.length) / STEPS.length})` }} />
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={step} variants={variants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.26, ease: [0.23, 1, 0.32, 1] }}>
              {q ? (
                <>
                  <p style={{ color: 'var(--text-2)', fontSize: 'var(--step--1)' }}>{tpl(t.step, { a: step + 1, b: STEPS.length })}</p>
                  <h2 ref={headingRef} tabIndex={-1} style={{ fontSize: 'var(--step-3)' }}>
                    {q.q}
                  </h2>
                  <div className="finder-options" role="group" aria-label={q.q}>
                    {Object.entries(q.a).map(([value, label]) => (
                      <button
                        key={value}
                        type="button"
                        className="finder-option"
                        aria-pressed={(answers as Record<string, string>)[key] === value}
                        onClick={() => {
                          setAnswers((a) => ({ ...a, [key]: value }))
                          setStep((s) => s + 1)
                        }}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <div className="finder-nav">
                    {step > 0 ? (
                      <button className="btn btn-ghost btn-sm" type="button" onClick={() => setStep((s) => s - 1)}>
                        {t.back}
                      </button>
                    ) : null}
                    <button
                      className="btn btn-ghost btn-sm"
                      type="button"
                      onClick={() => {
                        setAnswers((a) => ({ ...a, [key]: undefined }))
                        setStep((s) => s + 1)
                      }}
                    >
                      {t.skip}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <h2 ref={headingRef} tabIndex={-1} style={{ fontSize: 'var(--step-3)' }}>
                    {t.resultTitle}
                  </h2>
                  {!result?.exact ? <p style={{ color: 'var(--text-2)' }}>{t.resultEmpty}</p> : null}
                  <ul className="proc-list" style={{ marginTop: 'var(--s-5)' }}>
                    {picks.map((p) => (
                      <li key={p.id} className="proc-row" style={{ gridTemplateColumns: '1fr auto' }}>
                        <div>
                          <h3>
                            <Link href={p.href}>{p.title}</Link>
                          </h3>
                          <p className="proc-summary">{p.summary}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                  {answers.setting === 'gift' ? (
                    <p style={{ marginTop: 'var(--s-5)' }}>
                      <Link className="link-arrow" href={`/${locale}/gift-cards`}>
                        {t.giftHint}
                      </Link>
                    </p>
                  ) : null}
                  <p className="note">{t.consult}</p>
                  <div className="finder-nav">
                    <button
                      className="btn btn-ghost"
                      type="button"
                      onClick={() => {
                        setAnswers({})
                        setStep(0)
                      }}
                    >
                      {t.restart}
                    </button>
                    <Link className="btn" href={`/${locale}/procedures`}>
                      {t.browse}
                    </Link>
                  </div>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </>
      )}
    </div>
  )
}
