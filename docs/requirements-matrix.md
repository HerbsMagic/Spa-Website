# Requirements traceability

Status key: **Done** = implemented and exercised by tests or browser checks · **Done (config)** = built; needs owner data/approval to go live · **Blocked** = needs an external party · **Not built** = future/undecided scope (owner decision D-1).

| ID | Requirement | Status | Where | Evidence |
|---|---|---|---|---|
| PR-01/02 | Keep auraplus.ge, HTTPS canonical | Done (config) | `NEXT_PUBLIC_SITE_URL`, HSTS in `next.config.ts`, canonicals in `lib/seo.ts` | e2e canonical test; DNS/TLS at deployment |
| PR-03 | Owner controls code, data, accounts | Done (config) | Repo + PostgreSQL + exports in admin | Handover |
| PR-04 | Documented stack/hosting/handover | Done | README, docs/architecture.md, docs/runbooks | — |
| NAV-01 | Home with hero and key routes | Done | `[locale]/page.tsx` | screenshots, axe |
| NAV-02 / ABOUT-01..04 | About, founder, association, quality | Done (config) | `about-page` global, `[locale]/about` | Association text shows only when "approved" is ticked |
| NAV-03 / SERV-01..04 | Procedures, price list, detail pages, CMS prices, enquiry CTA | Done | `procedures` collection, explorer, detail page | e2e enquiry test |
| NAV-04 / PROG-01..03 | Programs, configurable days, CTA | Done | `programs` collection; 3/5/7-day fixtures | screenshots |
| PROG-04 | Online booking with slots | Not built | — | Future scope |
| NAV-05 / §7 | Specialists with approved credentials | Done | `specialists`; credentials hidden until "approved" | — |
| NAV-06 / §8.1 | Gift values, self/gift, conditional recipient fields | Done | `GiftCardForm`, `gift-denominations` | e2e toggle test |
| §8.2 | Order reference, invoice PDF, stored with order | Done | `server/orders.ts`, `server/invoice/pdf.ts`, `issueInvoice` job | int tests (concurrency, PDF), e2e download |
| §8.3 | Gateway architecture, methods configurable, verified confirmations, manual override with audit, surcharge disclosure, no card data | Done (config) / Blocked (merchant) | `server/payments/*`, `gift-card-settings`, payment callback route | int tests: mismatch, dedupe, forged callback, override rules |
| §8.4 | Business + customer emails with invoice, failure logging, resend | Done | `server/email/*`, `notifications` collection, `sendEmail` job | worker log, int test |
| §8.5 | Separate payment/fulfilment statuses, search, audit, never paid on submit | Done | `orders` collection + `lib/order-state.ts` | unit + int tests |
| D-2 | Manual staff confirmation after payment | Done | `orders` hooks, order page | int test "waits for manual staff confirmation", e2e |
| §8.6 | No voucher generation/codes/balance lookup | Done (excluded) | Preview labelled illustrative | — |
| NAV-07 / §9 | Herbaura item, landing or external link | Done (config) | `herbaura-page`, Site settings → Modules | — |
| NAV-08 / §12.1 | Wellness Journal with drafts, schedule, categories, authors, reviewers, SEO | Done | `articles` (drafts + scheduled publish) | — |
| NAV-09 / §13 | Aura for Business Customers + proposal form, saved + notified + statuses | Done | `[locale]/business`, `enquiries` | e2e corporate test |
| NAV-10 | Online Booking entry point, coming soon | Done | `[locale]/booking` | — |
| NAV-11 / §11 | Contact, map (consent-gated), directions, clickable phone/email, hours, parking | Done (config) | `[locale]/contact`, Site settings | Needs OD-05/OD-14 data |
| NAV-12 / §12.2 | FAQ, searchable, on relevant pages | Done | `faqs`, `[locale]/faq` | — |
| NAV-13 | Moderated testimonials with permission evidence | Done | `testimonials` (cannot publish without approval + permission) | — |
| HOME-01..04 | Hero motion, responsive, performance, CTAs | Done | Aura draw-in, optional video with pause/reduced-motion/save-data | screenshots |
| HDR-01..06 | WhatsApp/Instagram/email top-left, no Facebook, floating WhatsApp with page context | Done (config) | `Header.tsx`, `FloatingWhatsapp` | Hidden until numbers/URLs are entered |
| §14 | Booking module | Not built | — | Future scope |
| §15 | Membership/loyalty | Not built | — | Undecided |
| §16 | ka/en live, ru hidden, per-language content/SEO, hreflang, no fake translations | Done | `lib/locales.ts`, translation-ready flags, sitemap | e2e: /ru 404, hreflang |
| §17.1 | Technical SEO, sitemap, robots, schema, redirects | Done | `sitemap.ts`, `robots.ts`, JSON-LD, `redirects` + legacy handler | e2e |
| §17.2 | AI crawler policy (OAI-SearchBot vs GPTBot) | Done (config) | Site settings → Search | — |
| §17.4 | No doorway domains | Done (policy) | — | — |
| §18.1 | Privacy notices at collection, separate unticked marketing consent | Done (config) | Forms, newsletter double opt-in | Legal text OD-15 |
| §18.2 | Cookie preference centre, nothing non-essential before consent, withdrawal | Done | `Consent.tsx`, `consent-records` | e2e: zero third-party requests |
| §18.3 | Data-rights requests, retention | Done (config) | `[locale]/privacy-request`, `data-requests`, `retention` job | — |
| §18.4 | HTTPS, roles, lockout, least privilege, no card data, audit | Done | access/roles.ts, auth settings, audit-events | int tests |
| §19 | GA4 + GSC, events, no personal data, newsletter | Done (config) | `analytics-client.ts` | Needs GA4 ID / GSC token |
| NFR-01 | Responsive | Done | — | 390px/1440px screenshots, zero overflow |
| NFR-02 | WCAG 2.2 AA target | Partial | — | axe: zero serious/critical on 7 pages; manual screen-reader audit not yet done |
| NFR-03 | Performance | Partial | Self-hosted subset fonts, no stock images, motion libs client-only | Lighthouse not yet measured |
| NFR-04/05 | Security, logging, backups | Done (config) | headers/CSP, `/health`, runbooks | Monitoring at hosting |
| NFR-07 | 301 migration map | Done (config) | `redirects` collection | Needs inventory of current auraplus.ge URLs |
| NFR-09 | Staging | Done (config) | `APP_ENV=staging` forces noindex and forbids sandbox | — |
| NFR-10 | Data export | Done | Payload admin list export / REST API for staff | — |
| §21 | CMS roles and management | Done | Payload admin | — |
