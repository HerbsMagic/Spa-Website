import { sql } from '@payloadcms/db-postgres'

type SQL = ReturnType<typeof sql>
import type { Payload } from 'payload'

type Rows<T> = { rows: T[] }

/** Run raw SQL on the current Payload transaction (if any) or the pool. */
export async function rawQuery<T = Record<string, unknown>>(payload: Payload, query: SQL, transactionID?: string | number | Promise<string | number>) {
  const db = payload.db as unknown as {
    drizzle: { execute: (q: SQL) => Promise<Rows<T>> }
    sessions: Record<string, { db: { execute: (q: SQL) => Promise<Rows<T>> } }>
  }
  const id = transactionID ? String(await transactionID) : undefined
  const executor = (id && db.sessions[id]?.db) || db.drizzle
  const res = await executor.execute(query)
  return res.rows
}

/**
 * Gap-free counter inside the caller's transaction. The UPSERT takes a row lock,
 * so concurrent orders serialise on the counter and can never share a number.
 * If the surrounding transaction rolls back, the increment rolls back too.
 */
export async function nextCounter(payload: Payload, key: string, transactionID: string | number): Promise<number> {
  const rows = await rawQuery<{ value: number }>(
    payload,
    sql`INSERT INTO counters (key, value, updated_at, created_at) VALUES (${key}, 1, now(), now())
        ON CONFLICT (key) DO UPDATE SET value = counters.value + 1, updated_at = now()
        RETURNING value`,
    transactionID,
  )
  return Number(rows[0]!.value)
}

export { sql }
