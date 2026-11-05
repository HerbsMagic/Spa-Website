export const CANONICAL_ORIGIN = 'https://www.auraplus.ge'

/** wa.me link with an encoded introductory message that always names the website (HDR-01). */
export function whatsappHref(number: string | null | undefined, message: string, pagePath?: string): string | null {
  const digits = (number ?? '').replace(/[^\d]/g, '')
  if (digits.length < 8) return null
  const page = pagePath ? `${CANONICAL_ORIGIN}${pagePath}` : `${CANONICAL_ORIGIN}/`
  const text = message.includes(CANONICAL_ORIGIN) ? `${message}\n${page}` : `${message} ${page}`
  return `https://wa.me/${digits}?text=${encodeURIComponent(text.trim())}`
}

export function telHref(phone: string | null | undefined): string | null {
  const p = (phone ?? '').replace(/[^\d+]/g, '')
  return p.length >= 6 ? `tel:${p}` : null
}

export function mailHref(email: string | null | undefined): string | null {
  return email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? `mailto:${email}` : null
}

export function safeExternalUrl(url: string | null | undefined): string | null {
  if (!url) return null
  try {
    const u = new URL(url)
    return u.protocol === 'https:' ? u.toString() : null
  } catch {
    return null
  }
}
