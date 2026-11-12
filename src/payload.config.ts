import { postgresAdapter } from '@payloadcms/db-postgres'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import {
  Articles,
  Faqs,
  JournalCategories,
  LegalPages,
  ProcedureCategories,
  Procedures,
  Programs,
  Specialists,
  Testimonials,
} from './collections/content'
import { Counters, GiftDenominations, Invoices, Orders, PaymentAttempts, PaymentEvents } from './collections/commerce'
import {
  AuditEvents,
  ConsentRecords,
  DataRequests,
  Enquiries,
  NewsletterSubscribers,
  NotificationAttempts,
  Redirects,
} from './collections/operations'
import { globals } from './globals'
import { tasks } from './jobs'
import { env } from './lib/env'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)
const e = env()

const email = e.SMTP_HOST
  ? nodemailerAdapter({
      defaultFromAddress: e.EMAIL_FROM.match(/<(.+)>/)?.[1] ?? e.EMAIL_FROM,
      defaultFromName: e.EMAIL_FROM.match(/^"?([^"<]+)"?\s*</)?.[1]?.trim() ?? 'Aura Plus',
      transportOptions: {
        host: e.SMTP_HOST,
        port: e.SMTP_PORT,
        secure: e.SMTP_PORT === 465,
        auth: e.SMTP_USER ? { user: e.SMTP_USER, pass: e.SMTP_PASS } : undefined,
      },
    })
  : undefined // Development: Payload logs emails to the console instead of sending.

export default buildConfig({
  serverURL: e.NEXT_PUBLIC_SITE_URL,
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: ' — Aura Plus admin', robots: 'noindex, nofollow' },
    components: {
      // Operations overview (owner / operations / analyst only)
      beforeDashboard: ['/components/admin/OpsDashboard#OpsDashboard'],
      graphics: {
        Logo: '/components/admin/Graphics#AdminLogo',
        Icon: '/components/admin/Graphics#AdminIcon',
      },
    },
  },
  collections: [
    // Content
    Procedures,
    ProcedureCategories,
    Programs,
    Specialists,
    Articles,
    JournalCategories,
    Faqs,
    Testimonials,
    LegalPages,
    Media,
    // Gift cards & operations
    GiftDenominations,
    Orders,
    Invoices,
    PaymentAttempts,
    PaymentEvents,
    Enquiries,
    NewsletterSubscribers,
    NotificationAttempts,
    // Privacy & SEO
    ConsentRecords,
    DataRequests,
    Redirects,
    // Admin
    Users,
    AuditEvents,
    Counters,
  ],
  globals,
  localization: {
    locales: [
      { code: 'ka', label: 'ქართული' },
      { code: 'en', label: 'English' },
      { code: 'ru', label: 'Русский' },
    ],
    defaultLocale: 'ka',
    // Never fall back to another language for public content (PDF §16).
    fallback: false,
  },
  editor: lexicalEditor(),
  secret: e.PAYLOAD_SECRET,
  csrf: [e.NEXT_PUBLIC_SITE_URL],
  cors: [e.NEXT_PUBLIC_SITE_URL],
  graphQL: { disable: true },
  upload: { limits: { fileSize: 25 * 1024 * 1024 } },
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: { connectionString: e.DATABASE_URL },
    // Development pushes schema automatically; staging/production run committed migrations only.
    push: e.APP_ENV === 'development',
    migrationDir: path.resolve(dirname, 'migrations'),
  }),
  email,
  sharp,
  jobs: {
    tasks,
    // In development the web server runs jobs. In production run `pnpm worker`
    // as a separate always-on process (see docs/runbooks/operations.md).
    autoRun: e.APP_ENV === 'development' ? [{ cron: '*/10 * * * * *', queue: 'default', limit: 20 }] : undefined,
    jobsCollectionOverrides: ({ defaultJobsCollection }) => ({
      ...defaultJobsCollection,
      admin: { ...defaultJobsCollection.admin, hidden: false, group: 'Administration' },
    }),
  },
  plugins: [
    seoPlugin({
      collections: ['procedures', 'programs', 'specialists', 'articles', 'legal-pages'],
      globals: ['home-page', 'about-page', 'corporate-page', 'herbaura-page'],
      uploadsCollection: 'media',
      tabbedUI: false,
      generateTitle: ({ doc }) => `${(doc as { title?: string; name?: string })?.title ?? (doc as { name?: string })?.name ?? 'Aura Plus'} | Aura Plus`,
      generateDescription: ({ doc }) => (doc as { summary?: string; excerpt?: string })?.summary ?? (doc as { excerpt?: string })?.excerpt ?? '',
    }),
  ],
})
