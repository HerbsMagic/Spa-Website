import Link from 'next/link'
import type { Dictionary } from '@/i18n/dictionaries'
import { tpl } from '@/i18n/dictionaries'
import type { Media as MediaDoc, Procedure, Specialist } from '@/payload-types'
import { Media } from './Media'
import { TreatmentIcon } from './TreatmentIcon'

/*
 * Specialist profile card (designer brief §2 + reference image): portrait left,
 * summary right, round treatment icons, signature space, "View Full Profile →".
 * The founder card shows only the verified lines in `cardLines`.
 */

export const initialsOf = (name: string) =>
  name
    .replace(/\(.*?\)/g, '')
    .split(/\s+/)
    .filter((w) => /^\p{L}/u.test(w))
    .map((w) => w[0])
    .slice(0, 2)
    .join('')

export function treatmentsOf(s: Specialist): Procedure[] {
  return ((s.treatments ?? []) as (number | Procedure)[]).filter((x): x is Procedure => typeof x === 'object' && x !== null && (x as Procedure)._status !== 'draft')
}

export function SignatureMark({ s }: { s: Specialist }) {
  const sig = typeof s.signature === 'object' && s.signature ? (s.signature as MediaDoc) : null
  return (
    <div className="sig">
      {sig?.url ? <img src={sig.url} alt="" className="sig-img" /> : <span className="sig-script" aria-hidden="true">{s.name}</span>}
      <span className="sig-name">{s.name}</span>
    </div>
  )
}

export function TreatmentIcons({ items, locale, size = 52 }: { items: Procedure[]; locale: string; size?: number }) {
  if (!items.length) return null
  return (
    <ul className="t-icons">
      {items.map((p) => (
        <li key={p.id}>
          <Link href={`/${locale}/procedures/${p.slug}`}>
            <TreatmentIcon kind={p.icon} size={size} />
            <span>{p.title}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

export function SpecialistCard({ s, locale, t, priority = false }: { s: Specialist; locale: string; t: Dictionary['specialists']; priority?: boolean }) {
  const photo = typeof s.photo === 'object' && s.photo ? (s.photo as MediaDoc) : null
  const lines = (s.cardLines ?? []).map((l) => l.text).filter(Boolean)
  const treatments = treatmentsOf(s)
  const href = `/${locale}/specialists/${s.slug}`
  return (
    <article className={`spec-card${s.isFounder ? ' is-founder' : ''}`}>
      <Link href={href} className="spec-photo" tabIndex={-1} aria-hidden="true">
        {photo ? (
          <Media media={photo} sizes="(min-width: 900px) 34vw, 100vw" priority={priority} />
        ) : (
          <span className="spec-initials">{initialsOf(s.name)}</span>
        )}
      </Link>
      <div className="spec-body">
        {s.isFounder ? <p className="spec-kicker">{t.founder}</p> : null}
        <h2 className="spec-name">
          <Link href={href}>{s.name}</Link>
        </h2>
        {lines.length ? (
          <>
            <p className="spec-role">{lines.slice(0, 2).join(' • ')}</p>
            <ul className="spec-facts">
              {lines.slice(2).map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          </>
        ) : (
          <>
            <p className="spec-role">{s.role}</p>
            <p className="spec-years">
              {[s.yearsAtAura ? tpl(t.yearsAt, { n: s.yearsAtAura }) : null, s.experienceYears ? tpl(t.yearsPro, { n: s.experienceYears }) : null].filter(Boolean).join(' • ')}
            </p>
            {s.highlights ? <p className="spec-highlights">{s.highlights}</p> : null}
          </>
        )}
        {treatments.length ? (
          <div className="spec-treat">
            <p className="spec-label">{t.treatments}</p>
            <TreatmentIcons items={treatments} locale={locale} size={46} />
          </div>
        ) : null}
        <div className="spec-foot">
          <SignatureMark s={s} />
          <Link className="spec-more" href={href}>
            {t.viewProfile} <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </article>
  )
}
