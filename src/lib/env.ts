import { z } from 'zod'

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  APP_ENV: z.enum(['development', 'test', 'staging', 'production']).default('development'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  PAYLOAD_SECRET: z.string().min(32, 'PAYLOAD_SECRET must be at least 32 characters'),
  NEXT_PUBLIC_SITE_URL: z.string().url().default('http://localhost:3000'),
  SMTP_HOST: z.string().optional().default(''),
  SMTP_PORT: z.coerce.number().int().default(587),
  SMTP_USER: z.string().optional().default(''),
  SMTP_PASS: z.string().optional().default(''),
  EMAIL_FROM: z.string().default('Aura Plus <no-reply@auraplus.ge>'),
  PAYMENT_PROVIDER: z.enum(['bog', 'dev-sandbox', 'none']).default('none'),
  BOG_CLIENT_ID: z.string().optional().default(''),
  BOG_CLIENT_SECRET: z.string().optional().default(''),
  BOG_CALLBACK_PUBLIC_KEY: z.string().optional().default(''),
  PRIVATE_STORAGE_DIR: z.string().default('.private-storage'),
  SETUP_BOOTSTRAP_SECRET: z.string().optional().default(''),
  // Serverless hosting (Vercel). All optional: unset means local disk and `pnpm worker`.
  BLOB_READ_WRITE_TOKEN: z.string().optional().default(''), // public store: CMS media
  PRIVATE_BLOB_READ_WRITE_TOKEN: z.string().optional().default(''), // private store: invoices
  CRON_SECRET: z.string().optional().default(''),
})

export type Env = z.infer<typeof schema>

let cached: Env | null = null

export function env(): Env {
  if (cached) return cached
  const parsed = schema.safeParse(process.env)
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')
    throw new Error(`Invalid environment configuration: ${issues}`)
  }
  const e = parsed.data
  if (e.APP_ENV === 'production') {
    // Hard production guards: no development adapters, no console email.
    if (e.PAYMENT_PROVIDER === 'dev-sandbox') throw new Error('dev-sandbox payment adapter is forbidden in production')
    if (!e.SMTP_HOST) throw new Error('SMTP_HOST is required in production')
    if (!e.NEXT_PUBLIC_SITE_URL.startsWith('https://')) throw new Error('NEXT_PUBLIC_SITE_URL must be https in production')
  }
  cached = e
  return e
}

export const isProduction = () => env().APP_ENV === 'production'
export const isIndexable = () => env().APP_ENV === 'production'
export const siteUrl = () => env().NEXT_PUBLIC_SITE_URL.replace(/\/$/, '')

