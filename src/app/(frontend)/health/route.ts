import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { rawQuery, sql } from '@/server/db'

export const dynamic = 'force-dynamic'

/** Liveness + readiness (database reachable, job backlog). No secrets or personal data. */
export async function GET() {
  const started = Date.now()
  try {
    const payload = await getPayload({ config: configPromise })
    const enc = await rawQuery<{ server_encoding: string }>(payload, sql`show server_encoding`)
    if (enc[0]?.server_encoding !== 'UTF8') {
      // Georgian content cannot be stored safely on a non-UTF8 database.
      return Response.json({ status: 'error', db: 'wrong_encoding' }, { status: 503, headers: { 'Cache-Control': 'no-store' } })
    }
    const failedEmails = await payload.count({ collection: 'notifications', where: { status: { equals: 'dead' } }, overrideAccess: true })
    const queued = await payload.count({ collection: 'payload-jobs', where: { completedAt: { exists: false } }, overrideAccess: true })
    return Response.json(
      { status: 'ok', db: 'ok', pendingJobs: queued.totalDocs, deadEmails: failedEmails.totalDocs, ms: Date.now() - started },
      { headers: { 'Cache-Control': 'no-store' } },
    )
  } catch {
    return Response.json({ status: 'error', db: 'unreachable' }, { status: 503, headers: { 'Cache-Control': 'no-store' } })
  }
}
