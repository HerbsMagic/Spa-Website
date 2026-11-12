import Link from 'next/link'
import { RichText as LexicalRichText } from '@payloadcms/richtext-lexical/react'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import type { Article, Faq, Media as MediaDoc, Program, Specialist, Testimonial } from '@/payload-types'
import { plural, type Dictionary } from '@/i18n/dictionaries'
import { formatMoney } from '@/lib/money'
import { Media } from './Media'
import { articleArtwork, programArtwork } from '@/lib/artwork'
import { IconArrow, IconPlus } from './icons'

export function RichText({ data, className = 'prose' }: { data?: unknown; className?: string }) {
  if (!data || typeof data !== 'object' || !('root' in (data as object))) return null
  return <LexicalRichText data={data as SerializedEditorState} className={className} />
}

/** Plain text of a Lexical document (for FAQ search and JSON-LD answers). */
export function richTextToPlain(data: unknown): string {
  const out: string[] = []
  const walk = (n: unknown) => {
    if (!n || typeof n !== 'object') return
    const node = n as { text?: string; children?: unknown[] }
    if (typeof node.text === 'string') out.push(node.text)
    node.children?.forEach(walk)
    if ((node as { type?: string }).type === 'paragraph') out.push(' ')
  }
  walk((data as { root?: unknown })?.root)
  return out.join('').replace(/\s+/g, ' ').trim()
}

export function JsonLd({ data }: { data: unknown }) {
  // JSON.stringify output with "<" escaped cannot break out of the script element.
  const json = JSON.stringify(data).replace(/</g, '\\u003c')
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
}

export function Breadcrumbs({ items, label, base }: { items: { name: string; href?: string }[]; label: string; base: string }) {
  return (
    <>
      <nav className="crumbs" aria-label={label}>
        <ol>
          {items.map((i, idx) => (
            <li key={idx}>{i.href && idx < items.length - 1 ? <Link href={i.href}>{i.name}</Link> : <span aria-current="page">{i.name}</span>}</li>
          ))}
        </ol>
      </nav>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: items.map((i, idx) => ({ '@type': 'ListItem', position: idx + 1, name: i.name, item: i.href ? `${base}${i.href}` : undefined })),
        }}
      />
    </>
  )
}

export function FaqList({ faqs, withSchema = false }: { faqs: Faq[]; withSchema?: boolean }) {
  if (!faqs.length) return null
  return (
    <>
      <div className="faq-list">
        {faqs.map((f) => (
          <details className="faq-item" key={f.id}>
            <summary>
              <span>{f.question}</span>
              <span className="plus" aria-hidden="true">
                <IconPlus />
              </span>
            </summary>
            <div className="faq-answer">
              <RichText data={f.answer} className="" />
            </div>
          </details>
        ))}
      </div>
      {withSchema ? (
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: richTextToPlain(f.answer) } })),
          }}
        />
      ) : null}
    </>
  )
}

export function QuoteList({ items }: { items: Testimonial[] }) {
  if (!items.length) return null
  return (
    <div className="quotes">
      {items.map((q) => (
        <figure className="quote" key={q.id}>
          <blockquote>{q.quote}</blockquote>
          <figcaption>
            {q.displayName}
            {q.context ? ` — ${q.context}` : ''}
          </figcaption>
        </figure>
      ))}
    </div>
  )
}

export function PersonCard({ p, locale, t }: { p: Specialist; locale: string; t: Dictionary['specialists'] }) {
  const photo = typeof p.photo === 'object' ? p.photo : null
  const initials = p.name
    .replace(/\(.*?\)/g, '')
    .split(/\s+/)
    .filter((w) => /^\p{L}/u.test(w))
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
  return (
    <article className="person">
      <Link href={`/${locale}/specialists/${p.slug}`}>
        <div className="person-photo">
          {photo ? (
            <Media media={photo} sizes="(min-width: 900px) 25vw, 50vw" />
          ) : (
            <>
              <Media media={null} fallback="navy" />
              <span className="person-initials" aria-hidden="true">
                {initials}
              </span>
            </>
          )}
        </div>
        <h3>{p.name}</h3>
        <p>
          {p.isFounder ? `${t.founder} · ` : ''}
          {p.role}
        </p>
      </Link>
    </article>
  )
}

export function ProgramCard({ p, locale, common, priceFromLabel }: { p: Program; locale: string; common: Dictionary['common']; priceFromLabel: string }) {
  return (
    <Link className="program-card" href={`/${locale}/programs/${p.slug}`}>
      <div className="media">
        <Media media={p.heroImage as MediaDoc} sizes="(min-width: 900px) 50vw, 100vw" fallbackSrc={programArtwork(p.slug)} />
      </div>
      <span className="days">
        {plural(p.durationDays, common.dayOne, common.days)}
        {p.priceFromMinor ? ` · ${priceFromLabel} ${formatMoney(p.priceFromMinor, 'GEL', locale)}` : ''}
      </span>
      <h3>{p.title}</h3>
      {p.positioning ? <p>{p.positioning}</p> : null}
    </Link>
  )
}

export function ArticleCard({ a, locale, lead = false }: { a: Article; locale: string; lead?: boolean }) {
  const date = a.publishedAt ? new Intl.DateTimeFormat(locale === 'ka' ? 'ka-GE' : 'en-GB', { dateStyle: 'medium', timeZone: 'Asia/Tbilisi' }).format(new Date(a.publishedAt)) : null
  const cat = typeof a.category === 'object' && a.category ? a.category.title : null
  return (
    <article className={`article-card ${lead ? 'lead-article' : ''}`}>
      <Link href={`/${locale}/journal/${a.slug}`}>
        <div className="media">
          <Media media={a.heroImage as MediaDoc} sizes={lead ? '(min-width: 820px) 66vw, 100vw' : '(min-width: 820px) 33vw, 100vw'} fallbackSrc={articleArtwork(a.slug)} />
        </div>
        <div className="meta">{[cat, date].filter(Boolean).join(' · ')}</div>
        <h3 style={lead ? { fontSize: 'var(--step-3)' } : undefined}>{a.title}</h3>
        <p>{a.excerpt}</p>
      </Link>
    </article>
  )
}

export function SectionLink({ href, label }: { href: string; label: string }) {
  return (
    <Link className="link-arrow" href={href}>
      {label}
      <IconArrow />
    </Link>
  )
}
