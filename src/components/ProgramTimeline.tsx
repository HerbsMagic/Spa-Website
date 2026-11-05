'use client'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useRef } from 'react'

gsap.registerPlugin(useGSAP, ScrollTrigger)

export type TimelineDay = { day: number; title: string; description?: string | null; procedures: { title: string; href: string }[] }

/**
 * GSAP owns exactly one thing here: the gold path's scaleY, scrubbed to scroll on
 * desktop with motion allowed. Everywhere else the full timeline is already
 * visible as normal HTML; nothing is hidden waiting for JavaScript.
 */
export function ProgramTimeline({ days, dayLabel }: { days: TimelineDay[]; dayLabel: string }) {
  const scope = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
        const fill = scope.current?.querySelector<HTMLElement>('.timeline-path span')
        if (!fill) return
        gsap.fromTo(
          fill,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: { trigger: scope.current, start: 'top 70%', end: 'bottom 60%', scrub: 0.6 },
          },
        )
        const dots = gsap.utils.toArray<HTMLElement>('.timeline-dot', scope.current)
        dots.forEach((dot) => {
          gsap.fromTo(
            dot,
            { backgroundColor: '#FAF7F1', color: '#172A3A' },
            {
              backgroundColor: '#0F3B2E',
              color: '#FAF7F1',
              duration: 0.25,
              scrollTrigger: { trigger: dot, start: 'top 65%', toggleActions: 'play none none reverse' },
            },
          )
        })
      })
      return () => mm.revert()
    },
    { scope },
  )

  return (
    <div className="timeline-wrap" ref={scope}>
      <div className="timeline-path" aria-hidden="true">
        <span />
      </div>
      <ol className="timeline">
      {days.map((d) => (
        <li key={d.day} className="timeline-day">
          <span className="timeline-dot tabular" aria-hidden="true">
            {d.day}
          </span>
          <div className="day-label">
            {dayLabel} {d.day}
          </div>
          <h3>{d.title}</h3>
          {d.description ? <p style={{ color: 'var(--text-2)', marginTop: 8, maxWidth: '60ch' }}>{d.description}</p> : null}
          {d.procedures.length ? (
            <ul className="tag-list" style={{ marginTop: 8 }}>
              {d.procedures.map((p) => (
                <li key={p.href}>
                  <a className="chip" href={p.href}>
                    {p.title}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </li>
      ))}
      </ol>
    </div>
  )
}
