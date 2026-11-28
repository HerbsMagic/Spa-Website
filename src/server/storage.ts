import { BlobNotFoundError, get, head, put } from '@vercel/blob'
import crypto from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import { env } from '@/lib/env'

// Private document storage (invoices). Files are never served statically:
// they are streamed only after an authorisation check. In production mount
// PRIVATE_STORAGE_DIR on a persistent, backed-up volume. On serverless hosting,
// set PRIVATE_BLOB_READ_WRITE_TOKEN to use a private Vercel Blob store instead.

const root = () => path.resolve(env().PRIVATE_STORAGE_DIR)

function resolveInside(relative: string): string {
  const full = path.resolve(root(), relative)
  if (!full.startsWith(root() + path.sep)) throw new Error('Invalid private storage path')
  return full
}

const blobToken = () => env().PRIVATE_BLOB_READ_WRITE_TOKEN

export async function putPrivate(relative: string, data: Buffer): Promise<{ path: string; sha256: string }> {
  const full = resolveInside(relative)
  const token = blobToken()
  if (token) {
    // allowOverwrite false: never overwrite an issued document
    await put(relative, data, { access: 'private', token, addRandomSuffix: false, allowOverwrite: false, contentType: 'application/pdf' })
  } else {
    // A serverless disk is discarded between requests; fail loudly instead of losing invoices.
    if (process.env.VERCEL) throw new Error('PRIVATE_BLOB_READ_WRITE_TOKEN is required on Vercel')
    await fs.mkdir(path.dirname(full), { recursive: true })
    // wx: never overwrite an issued document
    await fs.writeFile(full, data, { flag: 'wx', mode: 0o600 })
  }
  return { path: relative, sha256: crypto.createHash('sha256').update(data).digest('hex') }
}

export async function getPrivate(relative: string): Promise<Buffer> {
  const full = resolveInside(relative)
  const token = blobToken()
  if (!token) return fs.readFile(full)
  const res = await get(relative, { access: 'private', token, useCache: false })
  if (!res || res.statusCode !== 200) throw new Error(`Private document not found: ${relative}`)
  return Buffer.from(await new Response(res.stream).arrayBuffer())
}

export async function existsPrivate(relative: string): Promise<boolean> {
  const full = resolveInside(relative)
  const token = blobToken()
  if (token) {
    try {
      await head(relative, { token })
      return true
    } catch (err) {
      if (err instanceof BlobNotFoundError) return false
      throw err
    }
  }
  try {
    await fs.access(full)
    return true
  } catch {
    return false
  }
}
