'use client'

import Image from 'next/image'
import { motion, useInView, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

type Photo = { src: string; w: number; h: number }

/** Photo mosaic with reveal-on-scroll and a keyboard-friendly lightbox. */
export function CentreGallery({ photos, alt }: { photos: Photo[]; alt: string }) {
  const reduce = useReducedMotion()
  const [open, setOpen] = useState<number | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const d = dialog.current
    if (!d) return
    if (open !== null && !d.open) d.showModal()
    if (open === null && d.open) d.close()
  }, [open])

  useEffect(() => {
    if (open === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') setOpen((i) => (i === null ? i : (i + 1) % photos.length))
      if (e.key === 'ArrowLeft') setOpen((i) => (i === null ? i : (i - 1 + photos.length) % photos.length))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, photos.length])

  return (
    <>
      <ul className="centre-gallery">
        {photos.map((p, i) => (
          <motion.li
            key={p.src}
            className={p.h > p.w ? 'is-tall' : 'is-wide'}
            initial={reduce ? false : { opacity: 0, y: 28, scale: 0.98 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, delay: (i % 3) * 0.08, ease: [0.23, 1, 0.32, 1] }}
          >
            <button type="button" onClick={() => setOpen(i)} aria-label={`${alt} ${i + 1}/${photos.length}`}>
              <Image src={p.src} alt="" fill sizes="(min-width: 900px) 33vw, 100vw" />
            </button>
          </motion.li>
        ))}
      </ul>
      <dialog ref={dialog} className="lightbox" onClose={() => setOpen(null)} onClick={(e) => e.target === e.currentTarget && setOpen(null)}>
        {open !== null ? (
          <figure>
            <Image src={photos[open]!.src} alt={`${alt} ${open + 1}/${photos.length}`} width={photos[open]!.w} height={photos[open]!.h} sizes="90vw" />
            <figcaption className="tabular">
              {open + 1} / {photos.length}
            </figcaption>
          </figure>
        ) : null}
        <button type="button" className="lightbox-close" onClick={() => setOpen(null)} aria-label="×">
          ×
        </button>
        <button type="button" className="lightbox-nav is-prev" onClick={() => setOpen((i) => (i === null ? i : (i - 1 + photos.length) % photos.length))} aria-label="‹">
          ‹
        </button>
        <button type="button" className="lightbox-nav is-next" onClick={() => setOpen((i) => (i === null ? i : (i + 1) % photos.length))} aria-label="›">
          ›
        </button>
      </dialog>
    </>
  )
}

function Film({ src, poster, i }: { src: string; poster: string; i: number }) {
  const ref = useRef<HTMLVideoElement>(null)
  const inView = useInView(ref, { amount: 0.5 })
  const reduce = useReducedMotion()
  useEffect(() => {
    const v = ref.current
    if (!v || reduce) return
    if (inView) v.play().catch(() => {})
    else v.pause()
  }, [inView, reduce])
  return (
    <motion.li
      initial={reduce ? false : { opacity: 0, y: 40, rotate: i === 1 ? 0 : i === 0 ? -2 : 2 }}
      whileInView={{ opacity: 1, y: 0, rotate: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.8, delay: i * 0.12, ease: [0.23, 1, 0.32, 1] }}
    >
      <video ref={ref} src={src} poster={poster} muted loop playsInline preload="none" controls={Boolean(reduce)} />
    </motion.li>
  )
}

/** Portrait films that play only while visible (muted; still poster with reduced motion). */
export function CentreFilms({ films }: { films: { src: string; poster: string }[] }) {
  return (
    <ul className="centre-films">
      {films.map((f, i) => (
        <Film key={f.src} {...f} i={i} />
      ))}
    </ul>
  )
}
