import type { Payload } from 'payload'

/**
 * Vercel has no always-on `pnpm worker`, so run the queue once the response has
 * been sent (and the request's transaction committed). The daily cron in
 * vercel.json picks up anything left over, including retries. No-op elsewhere.
 */
export async function runJobsSoon(payload: Payload) {
  if (!process.env.VERCEL) return
  const { after } = await import('next/server')
  try {
    after(async () => {
      try {
        // sequential: an invoice PDF must exist before the email that attaches it
        await payload.jobs.run({ queue: 'default', limit: 20, sequential: true })
      } catch (err) {
        payload.logger.error({ msg: 'background job run failed', err })
      }
    })
  } catch {
    // Called outside a request (CLI script): the cron will run the job.
  }
}
