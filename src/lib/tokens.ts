import crypto from 'node:crypto'

/** High-entropy URL-safe token (256 bits). */
export function randomToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString('base64url')
}

/** Store only the hash of access tokens; compare in constant time. */
export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex')
}

export function safeEqualHex(a: string, b: string): boolean {
  const ab = Buffer.from(a, 'hex')
  const bb = Buffer.from(b, 'hex')
  return ab.length === bb.length && crypto.timingSafeEqual(ab, bb)
}

/** Human-friendly order reference: AP-YYMMDD-XXXXXX (not a secret, not sequential). */
export function orderReference(now = new Date()): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const bytes = crypto.randomBytes(6)
  let suffix = ''
  for (const b of bytes) suffix += alphabet[b % alphabet.length]
  const d = now.toISOString().slice(2, 10).replace(/-/g, '')
  return `AP-${d}-${suffix}`
}
