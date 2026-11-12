# Client hand-over, November 2026: what was built and what is still open

Source: the two WeTransfer packs (website content, 11 Nov; order/invoice spec, bios, policies, 11 Nov).

## Loading the content

`REPLACE_DEMO=1 pnpm import:client` loads the content into the CMS. Running it again updates records in place. Without the variable it does not delete the old samples. The data lives in `scripts/data/client-content.ts`, with images in `content/client/` and the Centre photos and films in `public/centre/`.

The script loads:
- the 2026 price list: 5 categories and 33 treatments, in EN and KA;
- 7 specialists, with photos, bios and their confirmed treatments;
- the cookie policy, and the booking, cancellation, refund and gift card policy;
- contact details, bank details and the gift card designs.

Production: run `pnpm migrate` first. The migration `20261112_035039_client_handover` adds the new fields and backfills the order status of existing orders.

## What is implemented

| Area | Behaviour |
|---|---|
| Navigation | Home, Our Services, About, Our Specialists, The Centre, Contact |
| Specialists | Founder first. Each card has a portrait, summary, round treatment icons, a signature space and "View Full Profile →". Profiles show the full bio and booking buttons. Only manual therapists get "Book a Consultation". |
| Booking | Specialist → Service → Date → free Time → Checkout → Confirmation. Choices live in the URL, so the browser Back button keeps them. Slots come from working hours, held appointments, lead time and closed dates (Settings → Online booking). |
| Checkout | Individual or company billing. Payment methods in this order: Bank transfer, Visa, Mastercard, American Express, then PayPal greyed out. "Additional fees may apply" is shown on AMEX. The AMEX 3% fee stays off until approved. |
| Statuses | Payment, order and fulfilment statuses are separate. Payment verification never confirms an order on its own. |
| Admin "Order actions" | Mark bank transfer verified (with the bank reference), Confirm, Request clarification, Reject, Complete, Cancel. Each is recorded in the audit log and emails the customer in their language. |
| Invoices | The client's design, up to 5 lines, EN/KA. Issued after payment is verified. Setting: Payments → "When is the PDF invoice issued?". |
| Emails | The bank-transfer acknowledgement uses the spec's exact EN/KA text. There are also emails for payment received or failed, bank verified, confirmed, clarification, rejected and cancelled, plus staff alerts. |
| Cookies | Audit and test results are in `docs/cookie-audit-2026-11.md`. The inventory table is published under the Cookie Policy. |

## Decisions still needed from Aura Plus

1. **Manual therapists:** which specialists get "Book a Consultation"? Currently only Alexander Gugushvili (Doctor of Manual Therapy).
2. **Rusudan's icons:** should Reflexotherapy appear as a treatment icon? Currently only Vacuum massage does, per the brief.
3. **"Additional fees may apply":** AMEX only, or bank transfer too? Currently AMEX only.
4. **Specialist treatments:** confirm the treatments matched to each specialist from their bios (Specialists → "Confirmed treatments").
5. **Working hours:** for the centre and each specialist. Online booking falls back to Site settings opening hours (10:00–20:00 if empty).
6. **Price-list differences:**
   - Back massage is 45 min in the EN list and 60 min in the GEO list.
   - Several GEO prices sit one row out of line.
   - Some GEO names differ in meaning from EN (paediatric, lymphatic sculpt).
7. **Contact and bank details:**
   - The IBAN in the invoice samples is missing a digit. The site uses `GE81BG0000000613646960` from "Other Info".
   - The invoice samples show phone +995 595 08 55 22. The site uses +995 557 167 943.
8. **Booking policy:** no effective date ("[Insert date]"), so the page shows the draft notice until it is marked approved.
9. **Payment gateway and accounting:**
   - Which acquirer will process Visa, Mastercard and AMEX (spec D-02)?
   - Invoice numbering and tax wording (D-04, D-05).
   - Gift card issuance rules (D-07).
10. **Photos:** a photo named "keti" has no bio (not published). Alexander has a bio but no photo (shown with initials).
11. **Hosting credentials:** a control-panel password was shared as a screenshot. It should be changed.
