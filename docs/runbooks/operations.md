# Operations runbook

## Processes (all always on)

| Process | Command | If it stops |
|---|---|---|
| Web | `pnpm start` | Site down; `/health` returns an error |
| Worker | `pnpm worker` | Orders are still saved, but invoices, emails and reconciliation queue up until it restarts. Nothing is lost. |
| PostgreSQL (managed, UTF-8, daily backups + PITR) | — | Site down |

## Hosting on Vercel

1. Add a hosted PostgreSQL database and run `pnpm migrate` against it before the first visit and after each schema change.
2. Create two Blob stores. Put the public store's token in `BLOB_READ_WRITE_TOKEN` (media) and the private store's token in `PRIVATE_BLOB_READ_WRITE_TOKEN` (invoices).
3. Set `DATABASE_URL`, `PAYLOAD_SECRET`, `NEXT_PUBLIC_SITE_URL`, `APP_ENV`, `CRON_SECRET`, the `SMTP_*` values and, for card payments, `PAYMENT_PROVIDER` and `BOG_*`. Redeploy.

There is no worker process. Jobs run right after the request that queues them, and `vercel.json` runs the queue once a day (04:00 UTC) for retries, payment reconciliation and retention. Once a day is the most the Hobby plan allows; on Pro, change the schedule to `*/10 * * * *` so reconciliation and retries happen every 10 minutes.

## Daily staff tasks

- **Operations → Gift card orders:** filter *Paid* + *New / Awaiting Confirmation*. Check each order, then change its gift card status to *Awaiting Gift Card Preparation* and save. That confirms the order and emails the customer. Prepare and deliver the card outside the website, then set *Completed*.
- **Operations → Email notifications:** anything *failed* or *dead* needs a look. Fix the cause (for example a wrong address), tick *Resend* and save.
- **Operations → Enquiries:** work through new enquiries, assign them and update their status.
- **Privacy → Data rights requests:** confirm the person's identity before disclosing or deleting anything. Respond by the due date.

## Payment problems

- *Paid at the bank but pending here:* open the order and wait for reconciliation (it runs every 10 minutes). An owner can set it to Paid with a reason and an evidence reference (for example the bank statement line); this is audited.
- *Refund:* issue it in the provider's portal. A full refund reported by the provider marks the order *Refunded*. Fulfilment is never changed automatically, so staff decide what happens to a card already prepared.
- *"Payment mismatch" alert email:* the provider's amount, currency or reference didn't match, so nothing was applied. Investigate with the bank.

## Deploy / release

1. Back up the database.
2. `pnpm install --frozen-lockfile && pnpm build`
3. `pnpm migrate`. Staging and production never auto-push the schema. Create migrations in development with `pnpm migrate:create`.
4. Restart the web and worker processes, then check `/health` (it needs to report `ok` and a UTF-8 database).

Rollback: redeploy the previous build. Restore the database backup only if a migration was destructive.

## Backups

- Database: daily automated backups plus point-in-time recovery. Do a test restore into an isolated database every quarter.
- Private invoice storage (`PRIVATE_STORAGE_DIR`): daily backup, kept for the accounting retention period.

## Secrets

`PAYLOAD_SECRET`, `DATABASE_URL`, `SMTP_*`, `BOG_*` live only in the host's secret store, never in the CMS or the repository. To rotate `PAYLOAD_SECRET`, change it and restart; all staff sessions are signed out.

## Incidents

Suspected data breach: limit access, preserve the logs and audit events, and inform the Aura Plus owner and legal adviser at once. Regulator notification deadlines may apply.
