// Development-only PostgreSQL. Runs a real Postgres server from the
// `embedded-postgres` package with its data in ./.data/pg, on port 54329.
// Production must use a managed PostgreSQL via DATABASE_URL instead.
import EmbeddedPostgres from 'embedded-postgres'
import fs from 'node:fs'
import path from 'node:path'

if (process.env.NODE_ENV === 'production') {
  console.error('dev-db is development-only. Use a managed PostgreSQL in production.')
  process.exit(1)
}

const dataDir = path.resolve('.data/pg')
const fresh = !fs.existsSync(path.join(dataDir, 'PG_VERSION'))

const pg = new EmbeddedPostgres({
  databaseDir: dataDir,
  user: 'aura',
  password: 'aura',
  port: 54329,
  persistent: true,
  // Georgian text requires UTF-8 (Windows would otherwise default to WIN1252).
  initdbFlags: ['--encoding=UTF8', '--locale=C', '--lc-collate=C', '--lc-ctype=C'],
  onLog: () => {},
})

if (fresh) await pg.initialise()
await pg.start()

const dbs = ['aura', 'aura_test']
for (const name of dbs) {
  try {
    await pg.createDatabase(name)
  } catch {
    // already exists
  }
}

console.log('[dev-db] PostgreSQL ready on postgres://aura:aura@127.0.0.1:54329 (databases: aura, aura_test)')

const stop = async () => {
  await pg.stop()
  process.exit(0)
}
process.on('SIGINT', stop)
process.on('SIGTERM', stop)
setInterval(() => {}, 1 << 30)
