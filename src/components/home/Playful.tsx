'use client'

import Link from 'next/link'
import Image from 'next/image'
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'

/** Gift card that tilts toward the pointer, with a light sheen. Illustrative only. */
export function TiltGiftCard({ values, label, previewNote, cta, href }: { values: string[]; label: string; previewNote: string; cta: string; href: string }) {
  const reduce = useReducedMotion()
  const mx = useMotionValue(0.5)
  const my = useMotionValue(0.5)
  const rx = useSpring(useTransform(my, [0, 1], [10, -10]), { stiffness: 160, damping: 18 })
  const ry = useSpring(useTransform(mx, [0, 1], [-14, 14]), { stiffness: 160, damping: 18 })
  const sheenX = useTransform(mx, [0, 1], ['0%', '100%'])
  const [i, setI] = useState(Math.min(1, values.length - 1))

  return (
    <div className="tilt-wrap">
      <motion.div
        className="tilt-card"
        style={reduce ? undefined : { rotateX: rx, rotateY: ry }}
        onPointerMove={(e) => {
          if (reduce || e.pointerType !== 'mouse') return
          const r = e.currentTarget.getBoundingClientRect()
          mx.set((e.clientX - r.left) / r.width)
          my.set((e.clientY - r.top) / r.height)
        }}
        onPointerLeave={() => {
          mx.set(0.5)
          my.set(0.5)
        }}
      >
        <div className="gift-art" aria-hidden="true"><Image src="/images/gift-home.webp" alt="" fill sizes="(min-width: 900px) 480px, 100vw" /></div>
        <motion.div className="tilt-sheen" style={{ backgroundPositionX: sheenX }} aria-hidden="true" />
        <span className="gift-preview-mark">{label}</span>
        <span className="wordmark-name" style={{ color: 'var(--ivory)', position: 'relative' }}>
          AURA PLUS
        </span>
        <div className="tilt-amount tabular" aria-live="polite">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={values[i]}
              initial={reduce ? false : { y: 30, opacity: 0, rotateX: -60 }}
              animate={{ y: 0, opacity: 1, rotateX: 0 }}
              exit={reduce ? { opacity: 0 } : { y: -30, opacity: 0, rotateX: 60 }}
              transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
              style={{ display: 'inline-block' }}
            >
              {values[i]}
            </motion.span>
          </AnimatePresence>
        </div>
      </motion.div>
      <div className="tilt-values" role="group" aria-label={label}>
        {values.map((v, k) => (
          <button key={v} type="button" className="chip" aria-pressed={k === i} onClick={() => setI(k)}>
            {v}
          </button>
        ))}
      </div>
      <p className="tilt-note">{previewNote}</p>
      <Link className="btn btn-gold" href={href}>
        {cta}
      </Link>
    </div>
  )
}

/** Horizontal rail: native scroll + scroll-snap, mouse drag on desktop, progress bar. */
export function Rail({ children, label }: { children: ReactNode; label: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [progress, setProgress] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const onScroll = () => setProgress(el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth))
    onScroll()
    el.addEventListener('scroll', onScroll, { passive: true })
    let down = false
    let sx = 0
    let sl = 0
    let moved = false
    const pd = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      down = true
      moved = false
      sx = e.clientX
      sl = el.scrollLeft
      el.dataset.drag = 'true'
    }
    const pm = (e: PointerEvent) => {
      if (!down) return
      const dx = e.clientX - sx
      if (Math.abs(dx) > 4) moved = true
      el.scrollLeft = sl - dx
    }
    const pu = () => {
      down = false
      delete el.dataset.drag
    }
    const click = (e: MouseEvent) => {
      if (moved) {
        e.preventDefault()
        e.stopPropagation()
        moved = false
      }
    }
    el.addEventListener('pointerdown', pd)
    window.addEventListener('pointermove', pm)
    window.addEventListener('pointerup', pu)
    el.addEventListener('click', click, true)
    return () => {
      el.removeEventListener('scroll', onScroll)
      el.removeEventListener('pointerdown', pd)
      window.removeEventListener('pointermove', pm)
      window.removeEventListener('pointerup', pu)
      el.removeEventListener('click', click, true)
    }
  }, [])
  return (
    <div className="rail">
      <div className="rail-track" ref={ref} role="region" aria-label={label} tabIndex={0}>
        {children}
      </div>
      <div className="rail-progress" aria-hidden="true">
        <span style={{ transform: `scaleX(${0.12 + progress * 0.88})` }} />
      </div>
    </div>
  )
}

/** Pointer spotlight: sets --mx/--my on the element for a CSS radial highlight. */
export function Spotlight({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  return (
    <div
      ref={ref}
      className={`spotlight ${className}`}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return
        const r = e.currentTarget.getBoundingClientRect()
        e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
        e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
      }}
    >
      {children}
    </div>
  )
}
