import { headers } from 'next/headers'

// Per-process sliding window. Adequate for a single app instance; for several
// instances put the same interface in front of a shared store (docs/architecture.md).
const g = globalThis as unknown as { __auraRate?: Map<string, number[]> }
const hits: Map<string, number[]> = (g.__auraRate ??= new Map<string, number[]>())

export async function clientIp(): Promise<string> {
  const h = await headers()
  return (h.get('x-forwarded-for')?.split(',')[0] ?? h.get('x-real-ip') ?? 'local').trim()
}

export async function rateLimit(bucket: string, limit: number, windowMs: number): Promise<boolean> {
  const key = `${bucket}:${await clientIp()}`
  const now = Date.now()
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs)
  if (list.length >= limit) {
    hits.set(key, list)
    return false
  }
  list.push(now)
  hits.set(key, list)
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(k)
  }
  return true
}
