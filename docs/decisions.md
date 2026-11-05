# Decisions

Source precedence: owner instructions → PDF specification → technical defaults. A TBD in the PDF is never treated as approved.

## Owner decisions (from the build conversation, 5 Nov 2026)

| # | Decision |
|---|---|
| D-1 | **Build launch scope only.** Do not build future-phase or undecided items: no booking engine, no CRM integration, no membership/loyalty, no Herbaura e-commerce, no SMS, no bank transfer. |
| D-2 | **Order confirmation is a manual business step.** The bank verifies payment automatically and the order shows *Paid*, but it stays at *New / Awaiting Confirmation* until staff change it to *Awaiting Gift Card Preparation*. Only then is the customer emailed the confirmation. Staff are emailed "Paid — please confirm the order" when payment arrives. Confirmation is recorded (`confirmedBy`, `confirmedAt`) and audited. |

## Specification notes

- The supplied file is named *v1.2*, the cover says *Version 1.1* and the document table says *1.0*. Treated as one consolidated baseline; discrepancy recorded here, not resolved.
- The mock-up on PDF p.19 is visual direction only. Contact details, hours and the address in the mock-up were **not** used as business facts.
- The WhatsApp zip supplied as "sample websites" contained three unrelated news screenshots. Reference websites in the master prompt (Sam Raan, Bioli, Chenot, Lanserhof) were not audited live in this build — see reference-audit.md.

## Technical defaults (reversible)

| Area | Default | Why |
|---|---|---|
| Stack | Next.js 16 + Payload 3 + PostgreSQL, one TypeScript app | One codebase, CMS + admin + API, one migration authority |
| Bundler | webpack (`next dev --webpack`) | Turbopack crashed natively (0xC0000409) on the development machine |
| Locales | `/ka` default, `/en`, `/ru` hidden; `/` → `/ka` (308) | PDF §16; no automatic fallback between languages |
| Translation readiness | Per-language "translation approved" checkbox on each document | A page only appears in a language once that version is approved |
| Money | Integer tetri everywhere; deterministic formatter | No floating point; identical output in Node and browsers |
| Invoice numbers | `AP-YYYY-NNNNN`, gap-free counter inside the order transaction | Accountant must approve format (OD-09); `TEST-` prefix for sandbox orders |
| Payments | Adapter interface; Bank of Georgia adapter written to the public API docs; dev sandbox for local work | Provider choice is OD-07. Callbacks are verified, then **always** confirmed by a server-to-server receipt check |
| Surcharge | Supported but **off**; enabling requires a recorded approval reference | OD-08 |
| Jobs | Payload job queue in PostgreSQL; separate `pnpm worker` process in production | Durable retries; emails never block or lose an order |
| Private files | Invoices on a private disk path, streamed after auth/token check | Swap for a private S3 bucket with the same interface if hosting needs it |
| Fonts | Self-hosted OFL WOFF2 with unicode-range (Cormorant, Onest, Noto Serif/Sans Georgian) | Georgian + Cyrillic coverage; no build-time Google dependency |
| Imagery | No stock photography; authored "aura" artwork until Aura Plus supplies photos | Stock spa photos would misrepresent the venue (OD-02) |
| Roles | owner, editor, operations, analyst | Least privilege; only owners override payment status |
| Analytics | GA4 loads only after consent; no personal data in events | PDF §18–19 |
| Crawlers | Search crawlers + OAI-SearchBot allowed; GPTBot and other AI-training bots disallowed by default; all switchable in Site settings | PDF §17.2 |
| Retention (defaults pending legal) | Unconfirmed newsletter sign-ups 30 days; consent logs 13 months; sent email bodies 180 days; orders/invoices kept | OD-15 |

## Open decisions (from PDF §23) — still open

OD-01 sitemap/labels · OD-02 brand assets, photos, hero video, logo files · OD-03 founder title/association wording · OD-04 procedures, prices, programmes, specialist bios · OD-05 WhatsApp number, Instagram URL, official email · OD-06 Herbaura landing vs separate site (both supported by a setting) · OD-07 payment provider and merchant account · OD-08 surcharge · OD-09 invoice format/tax · OD-10 bank transfer (not built, per D-1) · OD-11 CRM/booking (future, not built) · OD-12 membership vs loyalty (not built) · OD-13 Russian timing/translation · OD-14 hours, address, map, parking · OD-15 privacy/cookie policies, lawful bases, retention · OD-16 hosting/maintenance.
