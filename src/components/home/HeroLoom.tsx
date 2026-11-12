'use client'

import Link from 'next/link'
import { motion, useReducedMotion } from 'motion/react'
import { Fragment, useEffect, useRef, useState, type MutableRefObject } from 'react'
import { HeroVideo } from '../client-bits'
import { FloatingField, type FloatItem } from './Botanicals'
import { IconArrow } from '../icons'
import { TensionMap, type Intention, type TensionCopy } from './TensionMap'

/* ==========================================================================
   Aura Loom — the first screen.
   Silk strands of light flow across the hero (canvas 2D) and part around the
   pointer. On the right, the tension map: tap where you feel it, choose a
   pressure, breathe it out, and meet the matching ritual. The strands take
   the colour of that ritual and swell with each breath.
   ========================================================================== */

export type { Intention }
type RitualPick = { title: string; href: string; minutes: number[]; priceLabel?: string | null }

export type LoomProps = {
  heading: string
  text?: string | null
  primary: { label: string; href: string }
  secondary: { label: string; href: string }
  video?: { src: string; poster?: string | null } | null
  principles: { title: string; text?: string | null }[]
  rituals: Partial<Record<Intention, RitualPick>>
  browseHref: string
  enquireHref: string
  t: TensionCopy & { pause: string; play: string }
}

/* palettes: two light colours per intention, blended along each strand */
const PAL: Record<Intention | 'idle', [string, string]> = {
  idle: ['#c9a063', '#4f9a77'],
  deep: ['#6f9fe0', '#c9a063'],
  gentle: ['#f0cf8c', '#c9a063'],
  restore: ['#4fc08f', '#c9d98a'],
  face: ['#ec9f8c', '#f3d6b8'],
}
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))

// botanicals drifting through the light, near ones sharp, far ones soft
const HERO_FLOAT: FloatItem[] = [
  { kind: 'eucalyptus', x: 44, y: 8, depth: 0.35, rot: -30 },
  { kind: 'drop', x: 52, y: 78, depth: 0.85, rot: 12, size: 54 },
  { kind: 'lavender', x: 94, y: 30, depth: 0.55, rot: 22 },
  { kind: 'stone', x: 88, y: 84, depth: 0.95, rot: -6, size: 84 },
  { kind: 'rose', x: 36, y: 62, depth: 0.2, rot: 40 },
  { kind: 'citrus', x: 62, y: 14, depth: 0.15, rot: 0, size: 50 },
]

/* ---------- the loom (canvas) ---------- */
function Loom({ mood, breath, reduce }: { mood: Intention | null; breath: MutableRefObject<number>; reduce: boolean | null }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const target = useRef(PAL.idle.map(hex))
  const colors = useRef(PAL.idle.map(hex))

  useEffect(() => {
    target.current = PAL[mood ?? 'idle'].map(hex)
  }, [mood])

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    let w = 0
    let h = 0
    let raf = 0
    let visible = true
    const dpr = Math.min(1.5, window.devicePixelRatio || 1)
    const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999 }
    const resize = () => {
      const r = canvas.getBoundingClientRect()
      w = r.width
      h = r.height
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(canvas)
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      pointer.tx = e.clientX - r.left
      pointer.ty = e.clientY - r.top
    }
    const onLeave = () => {
      pointer.tx = -9999
      pointer.ty = -9999
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)

    const STRANDS = w < 700 ? 22 : 34
    const seeds = Array.from({ length: STRANDS }, (_, j) => ({
      base: 0.12 + (j / STRANDS) * 0.82,
      phase: j * 0.7 + Math.sin(j * 12.9) * 3,
      amp: 10 + ((j * 37) % 23),
      speed: 0.25 + ((j * 13) % 10) / 40,
      alpha: 0.16 + ((j * 29) % 17) / 45,
      glow: j % 7 === 0,
    }))

    const draw = (time: number) => {
      const t = time / 1000
      const b = breath.current
      // ease colours toward the current intention
      for (let c = 0; c < 2; c++) for (let k = 0; k < 3; k++) colors.current[c][k] += (target.current[c][k] - colors.current[c][k]) * 0.04
      pointer.x += (pointer.tx - pointer.x) * 0.12
      pointer.y += (pointer.ty - pointer.y) * 0.12
      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'
      const [c1, c2] = colors.current
      const rgba = (c: number[], a: number) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`
      const step = w < 700 ? 18 : 14
      const R = Math.min(220, w * 0.22)
      for (const s of seeds) {
        const a = s.alpha * (0.75 + b * 0.9)
        const g = ctx.createLinearGradient(0, 0, w, 0)
        g.addColorStop(0, rgba(c1, 0))
        g.addColorStop(0.25, rgba(c1, a))
        g.addColorStop(0.7, rgba(c2, a * 1.1))
        g.addColorStop(1, rgba(c2, 0))
        ctx.strokeStyle = g
        ctx.lineWidth = s.glow ? 5 + b * 6 : 1.1 + b * 0.6
        if (s.glow) ctx.globalAlpha = 0.28
        ctx.beginPath()
        for (let x = -40; x <= w + 40; x += step) {
          const u = x / w
          // all strands converge into one flowing ribbon that sweeps across the screen
          const spine = h * (0.58 - 0.22 * Math.sin(u * Math.PI * 1.15 + t * 0.18)) + Math.sin(u * 5 + t * 0.4) * h * 0.04
          const spread = (s.base - 0.5) * h * (0.55 + 0.35 * Math.sin(u * Math.PI)) * (0.65 + b * 0.5)
          let y = spine + spread + Math.sin(x * 0.006 + t * s.speed + s.phase) * s.amp * (1 + b) + Math.sin(x * 0.013 - t * s.speed * 1.6 + s.phase * 1.7) * s.amp * 0.4
          const dx = x - pointer.x
          const dy = y - pointer.y
          const d = Math.hypot(dx, dy)
          if (d < R) {
            const f = (1 - d / R) ** 2
            y += (dy >= 0 ? 1 : -1) * f * 70
          }
          if (x === -40) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.stroke()
        ctx.globalAlpha = 1
      }
      // a soft glow where the pointer combs the strands
      if (pointer.x > -999) {
        const rg = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, R)
        rg.addColorStop(0, rgba(c1, 0.12))
        rg.addColorStop(1, rgba(c1, 0))
        ctx.fillStyle = rg
        ctx.fillRect(pointer.x - R, pointer.y - R, R * 2, R * 2)
      }
      ctx.globalCompositeOperation = 'source-over'
    }

    const loop = (time: number) => {
      if (visible && !document.hidden) draw(time)
      raf = requestAnimationFrame(loop)
    }
    if (reduce) draw(8000)
    else raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
    }
  }, [breath, reduce])

  return <canvas ref={ref} className="loom-canvas" aria-hidden="true" />
}

/* ---------- hero ---------- */
export function HeroLoom(p: LoomProps) {
  const reduce = useReducedMotion()
  const breath = useRef(0)
  const [mood, setMood] = useState<Intention | null>(null)
  const words = p.heading.split(/\s+/)

  return (
    <section className="hero-x loom on-dark" aria-labelledby="hero-title" data-intent={mood ?? 'idle'}>
      <div className="hero-x-bg" aria-hidden="true">
        {p.video ? <HeroVideo src={p.video.src} poster={p.video.poster} pauseLabel={p.t.pause} playLabel={p.t.play} /> : null}
        <Loom mood={mood} breath={breath} reduce={reduce} />
        <FloatingField items={HERO_FLOAT} className="loom-float" />
        <div className="loom-vignette" />
      </div>

      <div className="container loom-grid">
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
            <Link className="btn btn-gold" href={p.primary.href}>
              {p.primary.label}
              <IconArrow />
            </Link>
            <Link className="btn btn-ghost" href={p.secondary.href}>
              {p.secondary.label}
            </Link>
          </motion.div>
        </div>

        <div className="loom-game">
          <TensionMap rituals={p.rituals} browseHref={p.browseHref} enquireHref={p.enquireHref} t={p.t} breath={breath} onMood={setMood} />
        </div>

        {p.principles.length ? (
          <ul className="hero-principles loom-principles">
            {p.principles.map((pr, i) => (
              <li key={i}>
                <strong>{pr.title}</strong>
                {pr.text}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  )
}
