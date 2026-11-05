'use client'

import Link from 'next/link'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Fragment, useCallback, useEffect, useRef, useState } from 'react'
import { AuraShader } from './AuraShader'
import { HeroVideo } from '../client-bits'
import { IconArrow } from '../icons'
import { track } from '@/lib/analytics-client'
import { tpl } from '@/i18n/dictionaries'

export type HeroCopy = {
  heading: string
  text?: string | null
  primary: { label: string; href: string }
  secondary: { label: string; href: string }
  principles: { title: string; text?: string | null }[]
  video?: { src: string; poster?: string | null } | null
  t: {
    hold: string
    inhale: string
    exhale: string
    again: string
    count: string
    doneTitle: string
    doneText: string
    doneCta: string
    gameLabel: string
    pause: string
    play: string
  }
  finderHref: string
}

const INHALE_MS = 4000
const EXHALE_MS = 3000
const GOAL = 3

export function Hero(p: HeroCopy) {
  const reduce = useReducedMotion()
  const breathRef = useRef(0)
  const ringsRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef<SVGCircleElement>(null)
  const [phase, setPhase] = useState<'idle' | 'in' | 'out'>('idle')
  const [count, setCount] = useState(0)
  const [done, setDone] = useState(false)
  const raf = useRef(0)
  const holding = useRef(false)
  const value = useRef(0)

  const paint = useCallback((v: number) => {
    breathRef.current = v
    value.current = v
    if (ringsRef.current) ringsRef.current.style.transform = `scale(${0.82 + v * 0.36})`
    if (progressRef.current) progressRef.current.style.strokeDashoffset = String(301.6 * (1 - v))
  }, [])

  const animateTo = useCallback(
    (target: number, ms: number, onEnd?: () => void) => {
      cancelAnimationFrame(raf.current)
      const from = value.current
      const t0 = performance.now()
      const dur = Math.max(200, ms * Math.abs(target - from))
      const step = (now: number) => {
        const k = Math.min(1, (now - t0) / dur)
        const e = 1 - Math.pow(1 - k, 3)
        paint(from + (target - from) * e)
        if (k < 1) raf.current = requestAnimationFrame(step)
        else onEnd?.()
      }
      raf.current = requestAnimationFrame(step)
    },
    [paint],
  )

  const begin = useCallback(() => {
    if (holding.current || done) return
    holding.current = true
    setPhase('in')
    animateTo(1, INHALE_MS)
  }, [animateTo, done])

  const end = useCallback(() => {
    if (!holding.current) return
    holding.current = false
    const full = value.current > 0.85
    setPhase('out')
    animateTo(0, EXHALE_MS, () => {
      setPhase('idle')
      if (full) {
        setCount((c) => {
          const next = c + 1
          if (next >= GOAL) {
            setDone(true)
            track('breathe_complete', { breaths: next }, 'breathe')
            if ('vibrate' in navigator) navigator.vibrate?.([12, 60, 12])
          } else if ('vibrate' in navigator) navigator.vibrate?.(10)
          return next
        })
      }
    })
  }, [animateTo])

  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  const words = p.heading.split(/\s+/)
  const instruction = phase === 'in' ? p.t.inhale : phase === 'out' ? p.t.exhale : count > 0 ? p.t.again : p.t.hold

  return (
    <section className="hero-x on-dark" aria-labelledby="hero-title">
      <div className="hero-x-bg" aria-hidden="true">
        <div className="art-field" />
        {p.video ? <HeroVideo src={p.video.src} poster={p.video.poster} pauseLabel={p.t.pause} playLabel={p.t.play} /> : <AuraShader breathRef={breathRef} />}
        <div className="hero-x-vignette" />
      </div>

      <div className="container hero-x-grid">
        <div className="hero-x-copy">
          <h1 id="hero-title" className="hero-x-title">
            {words.map((w, i) => (
              <Fragment key={i}>
                <span className="word">
                  <motion.span
                    className="word-inner"
                    initial={reduce ? false : { y: '110%', rotate: 4 }}
                    animate={{ y: '0%', rotate: 0 }}
                    transition={{ duration: 0.9, delay: 0.15 + i * 0.07, ease: [0.23, 1, 0.32, 1] }}
                  >
                    {w}
                  </motion.span>
                </span>
                {i < words.length - 1 ? ' ' : null}
              </Fragment>
            ))}
          </h1>
          {p.text ? (
            <motion.p className="lede" initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.6 }}>
              {p.text}
            </motion.p>
          ) : null}
          <motion.div className="hero-ctas" initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.75 }}>
            <Link className="btn btn-gold magnetic" href={p.primary.href}>
              {p.primary.label}
              <IconArrow />
            </Link>
            <Link className="btn btn-ghost" href={p.secondary.href}>
              {p.secondary.label}
            </Link>
          </motion.div>
        </div>

        {p.principles.length ? (
          <ul className="hero-principles hero-x-principles">
            {p.principles.map((pr, i) => (
              <li key={i}>
                <strong>{pr.title}</strong>
                {pr.text}
              </li>
            ))}
          </ul>
        ) : null}

        <div className="breathe" role="group" aria-label={p.t.gameLabel}>
          <div className="breathe-stage">
            <div className="breathe-rings" ref={ringsRef} aria-hidden="true">
              {[0, 1, 2, 3, 4].map((i) => (
                <span key={i} style={{ inset: `${i * 9}%`, opacity: 0.18 + i * 0.13 }} />
              ))}
            </div>
            <AnimatePresence mode="wait">
              {done ? (
                <motion.div
                  key="done"
                  className="breathe-done"
                  initial={reduce ? false : { opacity: 0, scale: 0.92, filter: 'blur(6px)' }}
                  animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                  transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
                >
                  <strong>{p.t.doneTitle}</strong>
                  <span>{p.t.doneText}</span>
                  <Link className="btn btn-gold btn-sm" href={p.finderHref}>
                    {p.t.doneCta}
                  </Link>
                </motion.div>
              ) : (
                <motion.button
                  key="btn"
                  type="button"
                  className="breathe-btn"
                  data-phase={phase}
                  onPointerDown={(e) => {
                    ;(e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId)
                    begin()
                  }}
                  onPointerUp={end}
                  onPointerCancel={end}
                  onPointerLeave={end}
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
                  exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
                >
                  <svg viewBox="0 0 100 100" aria-hidden="true">
                    <circle cx="50" cy="50" r="48" className="track" />
                    <circle ref={progressRef} cx="50" cy="50" r="48" className="progress" style={{ strokeDasharray: 301.6, strokeDashoffset: 301.6 }} />
                  </svg>
                  <span className="breathe-label">{instruction}</span>
                </motion.button>
              )}
            </AnimatePresence>
          </div>
          <div className="breathe-meta">
            <div className="breathe-dots" aria-hidden="true">
              {Array.from({ length: GOAL }, (_, i) => (
                <span key={i} data-on={i < count} />
              ))}
            </div>
            <p role="status" aria-live="polite" className="breathe-count">
              {done ? p.t.doneTitle : tpl(p.t.count, { n: count, total: GOAL })}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
