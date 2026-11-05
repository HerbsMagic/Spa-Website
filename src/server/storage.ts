import crypto from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import { env } from '@/lib/env'

// Private document storage (invoices). Files are never served statically:
// they are streamed only after an authorisation check. In production mount
// PRIVATE_STORAGE_DIR on a persistent, backed-up volume (or swap this module
// for an S3-compatible private bucket with the same interface).

const root = () => path.resolve(env().PRIVATE_STORAGE_DIR)

function resolveInside(relative: string): string {
  const full = path.resolve(root(), relative)
  if (!full.startsWith(root() + path.sep)) throw new Error('Invalid private storage path')
  return full
}

export async function putPrivate(relative: string, data: Buffer): Promise<{ path: string; sha256: string }> {
  const full = resolveInside(relative)
  await fs.mkdir(path.dirname(full), { recursive: true })
  // wx: never overwrite an issued document
  await fs.writeFile(full, data, { flag: 'wx', mode: 0o600 })
  return { path: relative, sha256: crypto.createHash('sha256').update(data).digest('hex') }
}

export async function getPrivate(relative: string): Promise<Buffer> {
  return fs.readFile(resolveInside(relative))
}

export async function existsPrivate(relative: string): Promise<boolean> {
  try {
    await fs.access(resolveInside(relative))
    return true
  } catch {
    return false
  }
}
