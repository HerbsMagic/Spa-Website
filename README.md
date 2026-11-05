# Aura Plus — website, CMS and operations backend

Public website for Aura Plus Health & Wellness Centre (Tbilisi) with a Payload CMS
admin for content, gift card orders, invoices, enquiries and privacy operations.

- **Stack:** Next.js 16 (App Router, webpack) · Payload CMS 3.93 · PostgreSQL (UTF-8) · TypeScript strict
- **Languages:** Georgian (default, `/ka`) and English (`/en`) live; Russian configured but hidden until activated in *Site settings → Languages*
- **Runtime:** Node 24.22 LTS (`.node-version`), pnpm 10

## Local setup

```bash
fnm use                    # Node 24.22.2 (or nvm use)
pnpm install
cp .env.example .env       # then set PAYLOAD_SECRET, APP_ENV=development, PAYMENT_PROVIDER=dev-sandbox,
                           # DATABASE_URL=postgres://aura:aura@127.0.0.1:54329/aura
pnpm db                    # terminal 1: project-local PostgreSQL (UTF-8) on port 54329, data in .data/pg
pnpm seed:dev              # once: sample content (all flagged isDemo) + dev staff accounts (password printed)
pnpm dev                   # terminal 2: http://localhost:3000/ka  ·  admin: http://localhost:3000/admin
```

In development the web server also runs background jobs (invoice PDFs, emails).
Emails are printed to the console until `SMTP_HOST` is set.

## Scripts

| Command | Purpose |
|---|---|
| `pnpm dev` / `pnpm build` / `pnpm start` | Next.js (webpack; Turbopack crashes on this Windows setup) |
| `pnpm worker` | **Required in production:** runs the job queue (invoices, email retries, payment reconciliation, retention) |
| `pnpm db` | Development-only embedded PostgreSQL |
| `pnpm seed:dev` | Development fixtures (refuses to run in staging/production) |
| `pnpm migrate:create` / `pnpm migrate` | Create / apply database migrations (staging and production never auto-push schema) |
| `pnpm test:unit` / `pnpm test:int` | Vitest: business rules / real-PostgreSQL integration tests (`aura_test` database) |
| `pnpm test:e2e` | Playwright against a running server: `E2E_BASE_URL=http://localhost:3000 pnpm test:e2e` (run `pnpm worker` too) |
| `pnpm typecheck` | Strict TypeScript |

## Where things are

- `src/collections`, `src/globals` — CMS data model, access control, status rules and audit hooks
- `src/server` — orders, invoices (PDF), payments (Bank of Georgia adapter + dev sandbox), email outbox
- `src/jobs` — background tasks
- `src/app/(frontend)/[locale]` — public pages · `src/components` — UI · `src/app/(frontend)/styles.css` — design system
- `docs/` — decisions, requirements matrix, architecture, launch readiness, runbooks, design notes

Start with **docs/launch-readiness.md** for what is done and what still needs the business, bank or legal adviser.
