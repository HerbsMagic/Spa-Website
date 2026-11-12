'use client'

import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from 'react'

/* Hand-drawn SVG botanicals used as floating "ingredients" (like the flying
   beans and ice in product sites) and as pieces of the blend game. */

export type BotanicalKind = 'stone' | 'eucalyptus' | 'lavender' | 'rose' | 'drop' | 'citrus' | 'cedar'

export function Botanical({ kind, size = 64, className }: { kind: BotanicalKind; size?: number; className?: string }) {
  const id = useId().replace(/:/g, '')
  const g = (n: string) => `${id}-${n}`
  let body: ReactNode
  switch (kind) {
    case 'stone':
      body = (
        <>
          <defs>
            <radialGradient id={g('s')} cx="35%" cy="30%" r="75%">
              <stop offset="0%" stopColor="#8b939a" />
              <stop offset="55%" stopColor="#3d454c" />
              <stop offset="100%" stopColor="#1b2126" />
            </radialGradient>
          </defs>
          <ellipse cx="50" cy="54" rx="40" ry="28" fill={`url(#${g('s')})`} />
          <ellipse cx="38" cy="42" rx="14" ry="6" fill="#fff" opacity="0.22" transform="rotate(-12 38 42)" />
          <ellipse cx="50" cy="80" rx="30" ry="4" fill="#000" opacity="0.18" />
        </>
      )
      break
    case 'eucalyptus':
      body = (
        <>
          <defs>
            <linearGradient id={g('e')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#b7d3c2" />
              <stop offset="100%" stopColor="#4f8a6e" />
            </linearGradient>
          </defs>
          <path d="M50 94 C48 70 52 40 50 6" stroke="#6f8f6a" strokeWidth="2" fill="none" />
          {[
            [36, 22, -30],
            [64, 34, 30],
            [34, 50, -25],
            [66, 64, 28],
            [38, 78, -20],
          ].map(([cx, cy, r], i) => (
            <ellipse key={i} cx={cx} cy={cy} rx="15" ry="10" fill={`url(#${g('e')})`} transform={`rotate(${r} ${cx} ${cy})`} opacity={0.95} />
          ))}
        </>
      )
      break
    case 'lavender':
      body = (
        <>
          <path d="M50 96 C50 70 49 45 51 18" stroke="#7d8f62" strokeWidth="2.5" fill="none" />
          {Array.from({ length: 8 }, (_, i) => (
            <g key={i}>
              <ellipse cx={45} cy={16 + i * 7} rx="5" ry="7" fill={i % 2 ? '#9b86d9' : '#b6a3ec'} transform={`rotate(-25 45 ${16 + i * 7})`} />
              <ellipse cx={56} cy={19 + i * 7} rx="5" ry="7" fill={i % 2 ? '#b6a3ec' : '#8a74cf'} transform={`rotate(25 56 ${19 + i * 7})`} />
            </g>
          ))}
        </>
      )
      break
    case 'rose':
      body = (
        <>
          <defs>
            <radialGradient id={g('r')} cx="40%" cy="30%" r="80%">
              <stop offset="0%" stopColor="#ffd9cf" />
              <stop offset="60%" stopColor="#e48f86" />
              <stop offset="100%" stopColor="#a94f53" />
            </radialGradient>
          </defs>
          <path d="M50 88 C20 78 10 48 26 26 C36 12 52 16 56 30 C62 14 84 16 86 36 C90 60 72 82 50 88 Z" fill={`url(#${g('r')})`} />
          <path d="M50 86 C48 64 50 44 56 30" stroke="#fff" strokeOpacity="0.35" strokeWidth="1.5" fill="none" />
        </>
      )
      break
    case 'drop':
      body = (
        <>
          <defs>
            <linearGradient id={g('d')} x1="0" y1="0" x2="0.6" y2="1">
              <stop offset="0%" stopColor="#fbe3a6" />
              <stop offset="55%" stopColor="#d9a647" />
              <stop offset="100%" stopColor="#8f6420" />
            </linearGradient>
          </defs>
          <path d="M50 6 C66 34 80 50 80 66 A30 30 0 0 1 20 66 C20 50 34 34 50 6 Z" fill={`url(#${g('d')})`} />
          <ellipse cx="38" cy="62" rx="6" ry="11" fill="#fff" opacity="0.45" transform="rotate(20 38 62)" />
        </>
      )
      break
    case 'citrus':
      body = (
        <>
          <circle cx="50" cy="50" r="42" fill="#f2a446" />
          <circle cx="50" cy="50" r="36" fill="#ffd58a" />
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2
            return <line key={i} x1="50" y1="50" x2={50 + Math.cos(a) * 34} y2={50 + Math.sin(a) * 34} stroke="#f7b85a" strokeWidth="2.5" />
          })}
          <circle cx="50" cy="50" r="5" fill="#fff3d6" />
        </>
      )
      break
    case 'cedar':
      body = (
        <>
          <path d="M50 96 L50 8" stroke="#6b5233" strokeWidth="3" />
          {Array.from({ length: 9 }, (_, i) => {
            const y = 14 + i * 9
            const w = 10 + i * 2.6
            return (
              <g key={i} stroke={i % 2 ? '#2f6b4f' : '#3f805e'} strokeWidth="3.4" strokeLinecap="round">
                <line x1="50" y1={y + 6} x2={50 - w} y2={y} />
                <line x1="50" y1={y + 6} x2={50 + w} y2={y} />
              </g>
            )
          })}
        </>
      )
      break
  }
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      {body}
    </svg>
  )
}

/* A field of floating botanicals with depth: far items are small and blurred,
   near ones large and sharp. The pointer shifts layers by depth (parallax). */
export type FloatItem = { kind: BotanicalKind; x: number; y: number; depth: number; rot?: number; size?: number }

export function FloatingField({ items, className = '', active = true }: { items: FloatItem[]; className?: string; active?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    let tx = 0
    let ty = 0
    let x = 0
    let y = 0
    const onMove = (e: PointerEvent) => {
      tx = e.clientX / window.innerWidth - 0.5
      ty = e.clientY / window.innerHeight - 0.5
    }
    const tick = () => {
      x += (tx - x) * 0.06
      y += (ty - y) * 0.06
      el.style.setProperty('--px', x.toFixed(4))
      el.style.setProperty('--py', y.toFixed(4))
      raf = requestAnimationFrame(tick)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])
  return (
    <div ref={ref} className={`float-field${active ? ' is-active' : ''} ${className}`} aria-hidden="true">
      {items.map((it, i) => (
        <span
          key={i}
          className="float-item"
          style={
            {
              left: `${it.x}%`,
              top: `${it.y}%`,
              '--d': it.depth,
              '--r': `${it.rot ?? 0}deg`,
              '--delay': `${-(i * 1.7) % 9}s`,
              '--dur': `${7 + (i % 4) * 1.6}s`,
            } as CSSProperties
          }
        >
          <span className="float-inner">
            <Botanical kind={it.kind} size={Math.round((it.size ?? 70) * (0.45 + it.depth * 0.75))} />
          </span>
        </span>
      ))}
    </div>
  )
}
