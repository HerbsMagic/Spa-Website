# Launch readiness

## Verified locally (5 Nov 2026, Windows 11, Node 24.22, Chromium via Playwright)

- Production build (`next build`) succeeds; strict TypeScript passes.
- Unit tests: 19 passed. Integration tests on real PostgreSQL: 15 passed. Covered: idempotent orders, gap-free invoice numbers under 8 concurrent orders, provider confirmation applied once, amount mismatch refused, duplicate and forged callbacks, role limits, owner-only payment override with reason, append-only audit log, a paid order waiting for staff confirmation, the confirmation email, invoice PDF generation.
- End-to-end browser tests on the production build: 20 passed. Covered: full sandbox purchase and invoice download, abandoned and declined payments stay pending, enquiry and corporate forms, no third-party requests before consent, Russian hidden, language switching, canonical/JSON-LD, legacy redirects, axe (zero serious/critical issues) on 7 key pages.
- Visual check at 390px and 1440px in Georgian and English: no horizontal overflow, no console or hydration errors.

## Not verified yet

- Real Bank of Georgia sandbox (needs merchant credentials). Only the development sandbox has been exercised.
- Real email delivery (needs SMTP). Emails were captured in the console.
- Lighthouse/Core Web Vitals, Firefox/WebKit, real iOS/Android devices, screen-reader passes.
- Staging or production deployment, backup restore drill.
- Human review of the Georgian interface text (drafted during development).

## Needed from Aura Plus before launch

1. Logo files, brand photography, optional hero video (OD-02).
2. Real procedures, prices, programmes, specialist bios and approved credentials (OD-04). Then delete the sample (`isDemo`) records.
3. WhatsApp number and message, Instagram URL, official email (OD-05). Address, hours, map embed, parking information (OD-14).
4. Founder title and association wording (OD-03).
5. Gift card values, invoice legal details and an accountant-approved invoice format (OD-09).
6. Payment provider merchant account and credentials, plus a decision on which methods to offer (OD-07). Decide whether a surcharge is permitted (OD-08).
7. Privacy policy, cookie policy, gift card terms and accessibility statement approved by a legal adviser, including retention periods and age policy (OD-15).
8. Hosting choice, domain/DNS access, SMTP provider, GA4 ID, Search Console access (OD-16).
9. A list of current auraplus.ge URLs to map as 301 redirects.

## Go-live steps (summary — see runbooks/operations.md)

Set `APP_ENV=production` and real secrets → `pnpm build` → `pnpm migrate` → `pnpm start` + `pnpm worker` (both always on) → create the owner account → fill Site settings, Notification settings, Gift cards & payments → publish approved content → check `/health` → submit sitemap in Search Console.
