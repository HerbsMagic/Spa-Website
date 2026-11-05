# Progress log

## 5 Nov 2026 — first build

**Done:**
- Full launch-scope website (Georgian and English) and the Payload admin.
- Gift card ordering, with invoice PDFs, emails, the payment adapter (Bank of Georgia plus a development sandbox) and the manual staff confirmation step.
- Enquiries, the corporate form, newsletter double opt-in, data-rights requests and the cookie preference centre.
- SEO: sitemap, robots, structured data, hreflang and redirects.
- Tests: unit, integration and end-to-end, all passing.
- Docs.

## 5 Nov 2026 — landing page v2

**Done:**
- Interactive landing page:
  - WebGL aura shader hero
  - three-breath game
  - "Discover your aura" orb game
  - tilt gift card
  - programme rail
  - pointer spotlight
  - scroll-linked headings
- Georgian and English, desktop and mobile:
  - zero horizontal overflow
  - zero console errors
  - axe clean
- Tests: 23 browser tests (3 new game tests), 19 unit and 15 integration tests, all passing.

**Next executable steps:**
1. Load real content once Aura Plus supplies it. Delete the `isDemo` records, or reset the dev database and skip `seed:dev`.
2. The initial migration exists (`src/migrations`). After any schema change, run `pnpm migrate:create <name>` and commit it; staging and production apply migrations with `pnpm migrate`.
3. Get Bank of Georgia sandbox credentials and run the payment contract tests against them.
4. Set up the staging host with the app, worker, managed PostgreSQL and SMTP, then run Lighthouse and cross-browser checks there.
5. Do a live competitor/reference audit (docs/reference-audit.md).
6. Get a native-speaker review of the Georgian interface text in `src/i18n/dictionaries.ts`.

**Development environment notes:**
- Turbopack crashes on this machine, so the scripts use webpack.
- Next.js allows only one dev server per build folder. `NEXT_DIST_DIR` selects another folder if needed.
