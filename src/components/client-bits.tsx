'use client'

import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react'
import { usePathname } from 'next/navigation'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useConsent } from './Consent'
import { IconBookmark, IconPause, IconPlay, IconPlus, IconWhatsapp } from './icons'
import { track } from '@/lib/analytics-client'
import { waLink } from './Header'

/**
 * Hero media: the poster image is always rendered by the server. A muted loop
 * is added only when motion is allowed, the connection is not in data-saving
 * mode and the viewport is wide enough. Visitors can pause it at any time.
 */
export function HeroVideo({ src, poster, pauseLabel, playLabel }: { src: string; poster?: string | null; pauseLabel: string; playLabel: string }) {
  const reduce = useReducedMotion()
  const [enabled, setEnabled] = useState(false)
  const [playing, setPlaying] = useState(true)
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection
    const slow = conn?.saveData || /2g/.test(conn?.effectiveType ?? '')
    setEnabled(!reduce && !slow && window.matchMedia('(min-width: 720px)').matches)
  }, [reduce])
  useEffect(() => {
    const v = ref.current
    if (!v) return
    const io = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) v.pause()
      else if (playing) void v.play().catch(() => {})
    })
    io.observe(v)
    return () => io.disconnect()
  }, [enabled, playing])
  if (!enabled) return null
  return (
    <>
      <video ref={ref} src={src} poster={poster ?? undefined} muted loop playsInline autoPlay preload="none" aria-hidden="true" style={{ position: 'absolute', inset: 0 }} />
      <button
        type="button"
        className="motion-toggle"
        aria-pressed={!playing}
        onClick={() => {
          const v = ref.current
          if (!v) return
          if (playing) v.pause()
          else void v.play()
          setPlaying(!playing)
        }}
      >
        {playing ? <IconPause /> : <IconPlay />}
        <span className="visually-hidden">{playing ? pauseLabel : playLabel}</span>
      </button>
    </>
  )
}

export function MapEmbed({ src, title, consentText, showLabel, directionsHref, directionsLabel }: { src: string; title: string; consentText: string; showLabel: string; directionsHref?: string | null; directionsLabel: string }) {
  const { consent, grant } = useConsent()
  if (consent?.externalMedia) {
    return (
      <div className="map-frame">
        <iframe src={src} title={title} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
      </div>
    )
  }
  return (
    <div className="map-frame">
      <div className="map-placeholder">
        <p>{consentText}</p>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-sm" onClick={() => grant({ externalMedia: true })}>
            {showLabel}
          </button>
          {directionsHref ? (
            <a className="btn btn-ghost btn-sm" href={directionsHref} target="_blank" rel="noopener">
              {directionsLabel}
            </a>
          ) : null}
        </div>
      </div>
    </div>
  )
}

export function FloatingWhatsapp({ number, message, label }: { number: string; message: string; label: string }) {
  const path = usePathname() || '/'
  return (
    <a className="wa-float" href={waLink(number, message, path)} target="_blank" rel="noopener" aria-label={label} onClick={() => track('contact_click', { channel: 'whatsapp', placement: 'floating' })}>
      <IconWhatsapp width={26} height={26} />
    </a>
  )
}

export function ReadingProgress({ label }: { label: string }) {
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 })
  if (reduce) return null
  return <motion.div className="reading-progress" style={{ scaleX }} role="presentation" aria-label={label} />
}

const BM_KEY = 'aura-bookmarks'
export function BookmarkButton({ id, title, href, saveLabel, savedLabel }: { id: string; title: string; href: string; saveLabel: string; savedLabel: string }) {
  const [saved, setSaved] = useState(false)
  useEffect(() => {
    try {
      const list = JSON.parse(localStorage.getItem(BM_KEY) ?? '[]') as { id: string }[]
      setSaved(list.some((b) => b.id === id))
    } catch {}
  }, [id])
  const toggle = () => {
    try {
      const list = JSON.parse(localStorage.getItem(BM_KEY) ?? '[]') as { id: string; title: string; href: string }[]
      const next = saved ? list.filter((b) => b.id !== id) : [{ id, title, href }, ...list].slice(0, 30)
      localStorage.setItem(BM_KEY, JSON.stringify(next))
      setSaved(!saved)
    } catch {}
  }
  return (
    <button type="button" className="chip" aria-pressed={saved} onClick={toggle}>
      <IconBookmark filled={saved} /> {saved ? savedLabel : saveLabel}
    </button>
  )
}

export function SavedArticles({ label }: { label: string }) {
  const [list, setList] = useState<{ id: string; title: string; href: string }[]>([])
  useEffect(() => {
    try {
      setList(JSON.parse(localStorage.getItem(BM_KEY) ?? '[]'))
    } catch {}
  }, [])
  if (!list.length) return null
  return (
    <aside className="panel" style={{ marginBottom: 'var(--s-6)' }}>
      <h2 style={{ fontSize: 'var(--step-1)' }}>{label}</h2>
      <ul className="tag-list">
        {list.map((b) => (
          <li key={b.id}>
            <a className="chip" href={b.href}>
              {b.title}
            </a>
          </li>
        ))}
      </ul>
    </aside>
  )
}

export function FaqSearch({ items, placeholder, emptyLabel }: { items: { id: string | number; question: string; answer: ReactNode; text: string }[]; placeholder: string; emptyLabel: string }) {
  const [q, setQ] = useState('')
  const shown = useMemo(() => {
    const s = q.trim().toLowerCase()
    return s ? items.filter((i) => i.text.toLowerCase().includes(s)) : items
  }, [q, items])
  return (
    <>
      <label className="field" style={{ marginBottom: 'var(--s-6)', maxWidth: 520 }}>
        <span className="visually-hidden">{placeholder}</span>
        <input className="input" type="search" placeholder={placeholder} value={q} onChange={(e) => setQ(e.target.value)} />
      </label>
      <p className="visually-hidden" role="status" aria-live="polite">
        {shown.length}
      </p>
      {shown.length ? (
        <div className="faq-list">
          {shown.map((i) => (
            <details className="faq-item" key={i.id}>
              <summary>
                <span>{i.question}</span>
                <span className="plus" aria-hidden="true">
                  <IconPlus />
                </span>
              </summary>
              <div className="faq-answer">{i.answer}</div>
            </details>
          ))}
        </div>
      ) : (
        <p className="empty">{emptyLabel}</p>
      )}
    </>
  )
}

export function TrackView({ event, params, once }: { event: string; params: Record<string, string | number>; once: string }) {
  useEffect(() => {
    track(event, params, once)
  }, [event, params, once])
  return null
}

export function CopyButton({ value, label, done }: { value: string; label: string; done: string }) {
  const [ok, setOk] = useState(false)
  return (
    <button
      type="button"
      className="copy-btn"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value)
          setOk(true)
          setTimeout(() => setOk(false), 1600)
        } catch {
          /* clipboard unavailable: value stays visible to copy by hand */
        }
      }}
    >
      {ok ? done : label}
    </button>
  )
}
