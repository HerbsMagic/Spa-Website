'use client'
import { Brand } from './Brand'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useId, useRef, useState } from 'react'
import { IconChevron, IconClose, IconGift, IconInstagram, IconMail, IconMenu, IconWhatsapp } from './icons'
import { LOCALE_LABEL, LOCALE_SHORT, switchLocalePath, type Locale } from '@/lib/locales'
import { track } from '@/lib/analytics-client'
import type { Dictionary } from '@/i18n/dictionaries'

export type HeaderProps = {
  locale: Locale
  activeLocales: Locale[]
  t: Dictionary['nav']
  hoursLabel?: string | null
  addressLabel?: string | null
  whatsappBase?: { number: string; message: string } | null
  instagram?: string | null
  email?: string | null
  logoUrl?: string | null
  businessName: string
}

type NavItem = { href: string; label: string; short?: string }
type NavGroup = { label: string; items: NavItem[] }

export function waLink(number: string, message: string, path: string) {
  const text = `${message} https://www.auraplus.ge${path}`
  return `https://wa.me/${number.replace(/\D/g, '')}?text=${encodeURIComponent(text.trim())}`
}

export function Header(p: HeaderProps) {
  const pathname = usePathname() || `/${p.locale}`
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const L = (s: string) => `/${p.locale}${s}`

  // Client brief: Home | Our Services | About | Our Specialists | The Centre | Contact
  const groups: (NavGroup | NavItem)[] = [
    { href: L(''), label: p.t.home },
    {
      label: p.t.services,
      items: [
        { href: L('/procedures'), label: p.t.procedures },
        { href: L('/booking'), label: p.t.booking },
        { href: L('/gift-cards'), label: p.t.giftCards },
        { href: L('/find-your-aura'), label: p.t.finder },
        { href: L('/business'), label: p.t.business },
      ],
    },
    {
      label: p.t.about,
      items: [
        { href: L('/about'), label: p.t.aboutUs },
        { href: L('/testimonials'), label: p.t.testimonials },
        { href: L('/journal'), label: p.t.journal },
        { href: L('/herbaura'), label: p.t.herbaura },
        { href: L('/faq'), label: p.t.faq },
      ],
    },
    { href: L('/specialists'), label: p.t.ourSpecialists },
    { href: L('/the-centre'), label: p.t.centre },
    { href: L('/contact'), label: p.t.contact, short: p.t.short.contact },
  ]

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => setOpen(false), [pathname])

  const wa = p.whatsappBase ? waLink(p.whatsappBase.number, p.whatsappBase.message, pathname) : null

  return (
    <>
      <div className="utility">
        <div className="container">
          <ul className="utility-channels" aria-label={p.t.social}>
            {wa ? (
              <li>
                <a href={wa} target="_blank" rel="noopener" aria-label="WhatsApp" onClick={() => track('contact_click', { channel: 'whatsapp', placement: 'header' })}>
                  <IconWhatsapp />
                </a>
              </li>
            ) : null}
            {p.instagram ? (
              <li>
                <a href={p.instagram} target="_blank" rel="noopener" aria-label="Instagram" onClick={() => track('contact_click', { channel: 'instagram', placement: 'header' })}>
                  <IconInstagram />
                </a>
              </li>
            ) : null}
            {p.email ? (
              <li>
                <a href={`mailto:${p.email}`} aria-label={p.email} onClick={() => track('contact_click', { channel: 'email', placement: 'header' })}>
                  <IconMail />
                </a>
              </li>
            ) : null}
          </ul>
          <div className="utility-meta">
            {p.hoursLabel ? <span className="hours">{p.hoursLabel}</span> : null}
            {p.activeLocales.length > 1 ? (
              <ul className="lang-switch" aria-label={p.t.language}>
                {p.activeLocales.map((l) => (
                  <li key={l}>
                    <a href={switchLocalePath(pathname, l)} hrefLang={l} lang={l} aria-current={l === p.locale ? 'true' : undefined}>
                      {LOCALE_SHORT[l]}
                      <span className="visually-hidden"> ({LOCALE_LABEL[l]})</span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      </div>

      <header className="site-header" data-scrolled={scrolled}>
        <div className="container">
          <Link href={L('')} className="wordmark">
            {p.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.logoUrl} alt={p.businessName} width={160} height={52} />
            ) : (
              <Brand />
            )}
          </Link>

          <nav className="main-nav" aria-label="Main">
            <ul>
              {groups.map((g) =>
                'items' in g ? <NavDisclosure key={g.label} group={g} pathname={pathname} /> : (
                  <li key={g.href}>
                    <Link className="nav-link" href={g.href} aria-current={(g.href === L('') ? pathname === g.href : pathname.startsWith(g.href)) ? 'page' : undefined} title={g.short && g.short !== g.label ? g.label : undefined}>
                      {g.short ?? g.label}
                    </Link>
                  </li>
                ),
              )}
            </ul>
          </nav>

          <div className="header-actions">
            <Link className="btn btn-ghost btn-sm btn-book" href={L('/booking')}>
              {p.t.booking}
            </Link>
            <Link className="btn btn-gold btn-sm" href={L('/gift-cards')}>
              <IconGift />
              <span>{p.t.giftCards}</span>
            </Link>
            <button className="menu-toggle" type="button" aria-expanded={open} aria-controls="mobile-drawer" onClick={() => setOpen(true)}>
              <IconMenu />
              <span className="visually-hidden">{p.t.menu}</span>
            </button>
          </div>
        </div>
      </header>

      {open ? <Drawer groups={groups} t={p.t} onClose={() => setOpen(false)} L={L} /> : null}
    </>
  )
}

function NavDisclosure({ group, pathname }: { group: NavGroup; pathname: string }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const ref = useRef<HTMLLIElement>(null)
  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    if (!open) return
    const onDoc = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        ;(ref.current?.querySelector('button') as HTMLButtonElement | null)?.focus()
      }
    }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])
  const active = group.items.some((i) => pathname.startsWith(i.href))
  return (
    <li
      className="nav-group"
      ref={ref}
      onBlur={(e) => {
        if (!ref.current?.contains(e.relatedTarget as Node)) setOpen(false)
      }}
    >
      <button className="nav-trigger" type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((v) => !v)} data-active={active}>
        {group.label}
        <IconChevron />
      </button>
      {open ? (
        <ul className="nav-panel" id={id}>
          {group.items.map((i) => (
            <li key={i.href}>
              <Link href={i.href} aria-current={pathname.startsWith(i.href) ? 'page' : undefined}>
                {i.label}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  )
}

function Drawer({ groups, t, onClose, L }: { groups: (NavGroup | NavItem)[]; t: Dictionary['nav']; onClose: () => void; L: (s: string) => string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    const el = ref.current
    el?.querySelector<HTMLElement>('button')?.focus()
    document.documentElement.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'Tab' && el) {
        const f = el.querySelectorAll<HTMLElement>('a[href], button')
        const first = f[0]
        const last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last?.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first?.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = ''
      prev?.focus()
    }
  }, [onClose])
  const singles = groups.filter((g): g is NavItem => !('items' in g))
  return (
    <>
      <div className="drawer-backdrop" onClick={onClose} />
      <div className="drawer" id="mobile-drawer" role="dialog" aria-modal="true" aria-label={t.menu} ref={ref}>
        <div className="drawer-head">
          <span className="wordmark-name">AURA PLUS</span>
          <button className="menu-toggle" type="button" onClick={onClose}>
            <IconClose />
            <span className="visually-hidden">{t.close}</span>
          </button>
        </div>
        <nav aria-label="Main">
          {groups
            .filter((g): g is NavGroup => 'items' in g)
            .map((g) => (
              <div className="drawer-section" key={g.label}>
                <h2>{g.label}</h2>
                <ul>
                  {g.items.map((i) => (
                    <li key={i.href}>
                      <Link href={i.href}>{i.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          <div className="drawer-section">
            <ul>
              {singles.map((i) => (
                <li key={i.href}>
                  <Link href={i.href}>{i.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>
        <div className="drawer-ctas">
          <Link className="btn btn-gold" href={L('/gift-cards')}>
            {t.giftCards}
          </Link>
          <Link className="btn btn-ghost" href={L('/booking')}>
            {t.booking}
          </Link>
        </div>
      </div>
    </>
  )
}
