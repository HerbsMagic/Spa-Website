# Architecture

```
Browser ──HTTPS──▶ Next.js app (public pages, server actions, /admin, /api)
                     │   Payload CMS (same process): auth, access control, hooks
                     ├──▶ PostgreSQL (content, orders, invoices, jobs, audit)  — UTF-8 required
                     ├──▶ Private disk (invoice PDFs)                           — never served statically
                     └──▶ Public media (/api/media)                             — optimised images
Worker process (pnpm worker) ──▶ same PostgreSQL job queue
   issueInvoice → sendEmail (retries, failure alerts) · reconcilePayments (10 min) · retention (daily)
Payment provider ◀── hosted checkout redirect;  ──▶ POST /payments/callback/{provider}
SMTP provider ◀── sendEmail
```

## Gift card order flow

1. **Submit (server action).** Validate the form. If the idempotency key was seen before, return the existing order. Checkout is refused unless a provider, payment methods and a business email recipient are all configured.
2. **One database transaction:** allocate the invoice number (row-locked counter), save the order (amounts frozen), save the invoice snapshot, queue `issueInvoice`.
3. **Redirect to the provider's hosted page.** If creating the checkout fails, the order still exists and the customer can retry from the order page.
4. **Callback.** Verify the signature on the raw body, store the event (deduplicated), then fetch the authoritative status from the provider. Check reference, currency and amount, then apply a compare-and-set update: `pending → paid`, once only. Staff get a "Paid — please confirm" email.
5. **Manual confirmation (owner decision D-2).** Staff change the gift card status to *Awaiting Gift Card Preparation*. That records who confirmed and when, writes an audit entry and emails the customer. Then *Completed* once the card is delivered.
6. **Safety net.** If the browser comes back before the callback, the order page asks the provider directly. Reconciliation rechecks unresolved attempts every 10 minutes. A browser redirect alone never marks an order paid.

## Trust boundaries

- Anonymous visitors: published, translation-approved content only (enforced by Payload access control, not the UI).
- Customers: their order only, through a 256-bit token whose hash is stored. Tokens expire after 120 days. Order references are not secrets and do not grant access.
- Staff: role-based (owner / editor / operations / analyst). Payment override is owner-only and needs a reason and an evidence reference. The audit log can't be edited by anyone.
- Provider: callbacks are untrusted until confirmed server-to-server.

## Known limits

- The rate limiter is per process. If you run more than one app instance, move it to a shared store.
- The development payment sandbox keeps its state in memory and only works with a single local server.
