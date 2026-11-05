'use client'

import { motion, useReducedMotion } from 'motion/react'
import { useMemo } from 'react'

/**
 * The Aura Plus signature: concentric, slightly organic contour rings that echo
 * the circular logo. They draw in once (one authored moment) and then stay still.
 * Purely decorative: aria-hidden, no information lives here.
 */
function ring(cx: number, cy: number, r: number, amp: number, phase: number, lobes: number, points = 140) {
  let d = ''
  for (let i = 0; i <= points; i++) {
    const t = (i / points) * Math.PI * 2
    const wobble = Math.sin(t * lobes + phase) * amp + Math.sin(t * (lobes + 2) - phase * 1.7) * amp * 0.45
    const rr = r + wobble
    const x = cx + Math.cos(t) * rr
    const y = cy + Math.sin(t) * rr * 0.96
    d += `${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`
  }
  return d + 'Z'
}

export function Aura({
  className = '',
  rings = 7,
  size = 600,
  animate = true,
  strokeOpacity = 0.55,
}: {
  className?: string
  rings?: number
  size?: number
  animate?: boolean
  strokeOpacity?: number
}) {
  const reduce = useReducedMotion()
  const paths = useMemo(() => {
    const c = size / 2
    return Array.from({ length: rings }, (_, i) => {
      const r = c * (0.32 + (i / Math.max(1, rings - 1)) * 0.62)
      return ring(c, c, r, 3 + i * 1.6, i * 0.9, 3 + (i % 3), 160)
    })
  }, [rings, size])

  // initial must be identical on server and client (no hydration mismatch);
  // reduced motion is honoured by making the transition instant instead.
  const play = animate && !reduce
  return (
    <svg className={`aura ${className}`} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" focusable="false">
      {paths.map((d, i) => (
        <motion.path
          key={i}
          d={d}
          strokeWidth={i === Math.floor(rings / 2) ? 1.4 : 0.9}
          initial={animate ? { pathLength: 0, opacity: 0 } : false}
          animate={{ pathLength: 1, opacity: strokeOpacity - i * 0.035 }}
          transition={
            play
              ? {
                  pathLength: { duration: 1.6, delay: 0.15 + i * 0.09, ease: [0.23, 1, 0.32, 1] },
                  opacity: { duration: 0.6, delay: 0.15 + i * 0.09 },
                }
              : { duration: 0 }
          }
        />
      ))}
    </svg>
  )
}

/** Static version for server components (no JS, same geometry). */
export function AuraStatic({ className = '', rings = 6, size = 600, strokeOpacity = 0.4 }: { className?: string; rings?: number; size?: number; strokeOpacity?: number }) {
  const c = size / 2
  return (
    <svg className={`aura ${className}`} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" focusable="false">
      {Array.from({ length: rings }, (_, i) => {
        const r = c * (0.32 + (i / Math.max(1, rings - 1)) * 0.62)
        return <path key={i} d={ring(c, c, r, 3 + i * 1.6, i * 0.9, 3 + (i % 3), 140)} strokeWidth={0.9} opacity={strokeOpacity - i * 0.03} />
      })}
    </svg>
  )
}
