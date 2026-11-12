'use client'

import { localMediaUrl } from '@/lib/media-url'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'motion/react'
import { useMemo, useState, useTransition, type PointerEvent } from 'react'
import { plural, tpl, type Dictionary } from '@/i18n/dictionaries'
import { formatMoney } from '@/lib/money'
import { IconArrow, IconClose, IconPlus } from './icons'
import { Media } from './Media'
import { procedureArtwork } from '@/lib/artwork'
import { TreatmentConstellation } from './TreatmentConstellation'
import { intensityOf } from '@/lib/intensity'
import type { Media as MediaDoc } from '@/payload-types'

export type ProcedureCard = {
  id: number
  slug: string
  title: string
  summary: string
  categorySlug: string | null
  categoryTitle: string | null
  options: { minutes: number; priceMinor: number; label?: string | null }[]
  priceOnRequest: boolean
  image?: MediaDoc | null
  experience: string[]
}

const DURATION_BUCKETS = [
  { key: '45', test: (m: number) => m <= 45 },
  { key: '75', test: (m: number) => m > 45 && m <= 75 },
  { key: 'long', test: (m: number) => m > 75 },
] as const

export function ProcedureExplorer({
  items,
  categories,
  locale,
  t,
  common,
}: {
  items: ProcedureCard[]
  categories: { slug: string; title: string }[]
  locale: string
  t: Dictionary['procedures']
  common: Dictionary['common']
}) {
  const params = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const [, startTransition] = useTransition()
  const reduce = useReducedMotion()
  const cat = params.get('category')
  const dur = params.get('duration')
  const [compare, setCompare] = useState<number[]>([])

  const setParam = (k: string, v: string | null) => {
    const next = new URLSearchParams(params.toString())
    if (v) next.set(k, v)
    else next.delete(k)
    startTransition(() => router.replace(`${pathname}${next.size ? `?${next}` : ''}`, { scroll: false }))
  }

  const filtered = useMemo(
    () =>
      items.filter((p) => {
        if (cat && p.categorySlug !== cat) return false
        if (dur) {
          const b = DURATION_BUCKETS.find((x) => x.key === dur)
          if (b && !p.options.some((o) => b.test(o.minutes))) return false
        }
        return true
      }),
    [items, cat, dur],
  )

  const durLabel = (k: string) => (k === '45' ? tpl(t.upTo, { n: 45 }) : k === '75' ? tpl(t.upTo, { n: 75 }) : tpl(t.over, { n: 75 }))
  const fmt = (m: number) => formatMoney(m, 'GEL', locale)
  const toggleCompare = (id: number) =>
    setCompare((c) => (c.includes(id) ? c.filter((x) => x !== id) : c.length >= 3 ? c : [...c, id]))
  const compared = items.filter((i) => compare.includes(i.id))

  const visibleIds = new Set(filtered.map((f) => f.id))
  const imageOf = (p: ProcedureCard) => localMediaUrl(p.image?.url) || procedureArtwork(p.categorySlug, p.slug)
  const fromLabel = (p: ProcedureCard) =>
    p.priceOnRequest || !p.options.length ? common.priceOnRequest : `${common.from} ${fmt(Math.min(...p.options.map((o) => o.priceMinor)))}`
  const tilt = (e: PointerEvent<HTMLElement>) => {
    if (reduce || e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--tx', String((e.clientX - r.left) / r.width - 0.5))
    e.currentTarget.style.setProperty('--ty', String((e.clientY - r.top) / r.height - 0.5))
  }
  const untilt = (e: PointerEvent<HTMLElement>) => {
    e.currentTarget.style.setProperty('--tx', '0')
    e.currentTarget.style.setProperty('--ty', '0')
  }

  return (
    <>
      <TreatmentConstellation
        items={items.map((p) => ({
          id: p.id,
          slug: p.slug,
          title: p.title,
          summary: p.summary,
          minutes: p.options.length ? p.options.map((o) => o.minutes) : [60],
          priceLabel: fromLabel(p),
          image: imageOf(p),
          intensity: intensityOf(p.experience),
          visible: visibleIds.has(p.id),
        }))}
        href={(slug) => `/${locale}/procedures/${slug}`}
        t={{ ...t.atlas, min: common.min }}
      />

      <h2 className="atlas-grid-title">{t.atlas.grid}</h2>
      <div className="filters" role="group" aria-label={t.category}>
        <div className="filter-row">
          <span>{t.category}</span>
          <button type="button" className="chip" aria-pressed={!cat} onClick={() => setParam('category', null)}>
            {t.all}
          </button>
          {categories.map((c) => (
            <button key={c.slug} type="button" className="chip" aria-pressed={cat === c.slug} onClick={() => setParam('category', cat === c.slug ? null : c.slug)}>
              {c.title}
            </button>
          ))}
        </div>
        <div className="filter-row">
          <span>{t.duration}</span>
          <button type="button" className="chip" aria-pressed={!dur} onClick={() => setParam('duration', null)}>
            {t.anyDuration}
          </button>
          {DURATION_BUCKETS.map((b) => (
            <button key={b.key} type="button" className="chip" aria-pressed={dur === b.key} onClick={() => setParam('duration', dur === b.key ? null : b.key)}>
              {durLabel(b.key)}
            </button>
          ))}
        </div>
      </div>

      <div className="results-meta">
        <span role="status" aria-live="polite">
          {plural(filtered.length, t.resultOne, t.results)}
        </span>
        {cat || dur ? (
          <button type="button" className="chip" onClick={() => startTransition(() => router.replace(pathname, { scroll: false }))}>
            {t.clear}
          </button>
        ) : null}
      </div>

      {filtered.length === 0 ? (
        <p className="empty" style={{ marginTop: 'var(--s-6)' }}>
          {t.none}
        </p>
      ) : (
        <LayoutGroup>
          <motion.ul className="tcards" layout={!reduce}>
            <AnimatePresence initial={false} mode="popLayout">
              {filtered.map((p, idx) => {
                const level = intensityOf(p.experience)
                return (
                  <motion.li
                    key={p.id}
                    className="tcard"
                    layout={reduce ? false : 'position'}
                    initial={reduce ? false : { opacity: 0, y: 28 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.45, delay: reduce ? 0 : Math.min(idx, 6) * 0.05, ease: [0.23, 1, 0.32, 1] }}
                    onPointerMove={tilt}
                    onPointerLeave={untilt}
                  >
                    <Link href={`/${locale}/procedures/${p.slug}`} className="tcard-art" tabIndex={-1} aria-hidden="true">
                      <Media media={p.image} sizes="(min-width: 1100px) 360px, (min-width: 700px) 45vw, 90vw" fallbackSrc={procedureArtwork(p.categorySlug, p.slug)} />
                      <span className="tcard-sheen" />
                      <span className="tcard-from tabular">{fromLabel(p)}</span>
                    </Link>
                    <div className="tcard-body">
                      <div className="tcard-top">
                        {p.categoryTitle ? <span className="proc-cat">{p.categoryTitle}</span> : <span />}
                        <span className="tcard-level" title={t.intensity}>
                          <span className="visually-hidden">{t.intensity}: </span>
                          {[0, 1, 2].map((d) => (
                            <i key={d} data-on={d <= level} />
                          ))}
                        </span>
                      </div>
                      <h3>
                        <Link href={`/${locale}/procedures/${p.slug}`}>{p.title}</Link>
                      </h3>
                      <p className="proc-summary">{p.summary}</p>
                      <ul className="tcard-times tabular" aria-label={t.options}>
                        {p.options.map((o, i) => (
                          <li key={i}>
                            <span>{o.label || `${o.minutes} ${common.min}`}</span>
                            <b>{p.priceOnRequest ? common.priceOnRequest : fmt(o.priceMinor)}</b>
                          </li>
                        ))}
                      </ul>
                      <div className="proc-actions">
                        <button
                          type="button"
                          className="chip"
                          aria-pressed={compare.includes(p.id)}
                          onClick={() => toggleCompare(p.id)}
                          disabled={!compare.includes(p.id) && compare.length >= 3}
                          title={compare.length >= 3 ? t.compareLimit : undefined}
                        >
                          <IconPlus /> {t.compare}
                          <span className="visually-hidden">{p.title}</span>
                        </button>
                        <Link className="route-arrow" href={`/${locale}/procedures/${p.slug}`} aria-label={`${common.readMore}: ${p.title}`}>
                          <IconArrow />
                        </Link>
                      </div>
                    </div>
                  </motion.li>
                )
              })}
            </AnimatePresence>
          </motion.ul>
        </LayoutGroup>
      )}

      <AnimatePresence>
        {compared.length > 0 ? (
          <motion.section
            className="compare-tray on-dark"
            aria-label={t.compareTitle}
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
            transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
            style={{ background: 'var(--navy)' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong>
                {t.compareTitle} ({compared.length}/3)
              </strong>
              <button type="button" className="chip" style={{ color: 'inherit' }} onClick={() => setCompare([])}>
                <IconClose /> {t.clear}
              </button>
            </div>
            <div className="compare-grid">
              {compared.map((p) => (
                <article key={p.id}>
                  <h4>{p.title}</h4>
                  <ul style={{ listStyle: 'none', padding: 0, margin: 0 }} className="tabular">
                    {p.options.map((o, i) => (
                      <li key={i}>
                        {o.minutes} {common.min} — {p.priceOnRequest ? common.priceOnRequest : fmt(o.priceMinor)}
                      </li>
                    ))}
                  </ul>
                  <button type="button" className="chip" style={{ marginTop: 8, color: 'inherit' }} onClick={() => toggleCompare(p.id)}>
                    {t.removeCompare}
                  </button>
                </article>
              ))}
            </div>
          </motion.section>
        ) : null}
      </AnimatePresence>
    </>
  )
}
