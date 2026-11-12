# Cookie audit and consent test results (auraplus.ge)

Audit date: 12 November 2026. Policy version: Cookie Policy, last updated 9 November 2026 (consent version `2026-11-09`).

## Result

The website loads no non-essential cookie, script or third-party request until the visitor chooses. Each optional category loads only its own service. Withdrawing consent stops collection and deletes the Google Analytics cookies. One wording point in the public policy needs Aura Plus's decision (see "Policy vs website").

## Cookie and storage inventory

This table is also published under the Cookie Policy page (generated from `src/lib/cookie-inventory.ts`).

| Name | Provider | Purpose | Category | Duration | Party / type |
|---|---|---|---|---|---|
| `aura-consent` | Aura Plus | Remembers the visitor's cookie choices and policy version | Strictly necessary | Until changed or cleared | First party, local storage |
| `aura-bookmarks` | Aura Plus | Wellness Journal articles the visitor chose to save (created only on "Save") | Strictly necessary | Until removed or cleared | First party, local storage |
| `payload-token` | Aura Plus | Staff sign-in to the management system (not set for visitors) | Strictly necessary | 8 hours | First party, cookie (HttpOnly) |
| `ev:*` | Aura Plus | Prevents an analytics event being counted twice; only with analytics consent | Analytics | Until the tab closes | First party, session storage |
| `_ga`, `_ga_<ID>` | Google Analytics 4 | Anonymous page statistics; IP anonymised, Google signals and ad features off | Analytics | Up to 2 years | Third party, cookie |
| `NID`, `AEC` and similar | Google Maps | Set by the embedded map on the Contact page | Functional | Up to 6 months | Third party, cookie |

Not used: marketing or advertising pixels (Meta Pixel, Google Ads), Google Tag Manager containers, YouTube or other video embeds (the Centre's films are hosted on our own server), chat widgets, or Google Fonts (fonts are self-hosted). Card payments open the bank's own hosted page (Bank of Georgia); nothing from the payment provider is embedded in our pages. WhatsApp and Instagram are plain links.

## Consent banner

- Three choices of equal size and weight: **Accept all**, **Reject non-essential**, **Cookie settings**.
- Optional categories (Analytics, Functional) are off by default. Strictly necessary is shown as always on and is not a choice.
- Closing, ignoring or scrolling is not consent: the banner stays until a choice is made.
- "Cookie settings" is in the footer of every page and under the Cookie Policy table, for changing or withdrawing consent at any time.
- Each choice is recorded (Consent records in the admin) with an anonymous browser id, the categories, the action (accept all / reject / custom / withdraw), the policy version, language and time. No name, email or IP address is stored with it.
- When the policy version changes, visitors are asked again.

## Test results (clean browser session each time; desktop 1366 px and mobile 390 px)

Test set-up: a placeholder Analytics ID and map address were configured. Google requests were blocked in the test browser and recorded, so nothing reached Google.

| Scenario | Cookies set | Third-party requests | Result |
|---|---|---|---|
| New visitor, no choice | none | none | Pass |
| Reject non-essential | none | none | Pass |
| Accept all | consent stored | Google Analytics script + Google map | Pass |
| Analytics only | consent stored | Google Analytics script only (no map) | Pass |
| Functional only (mobile) | consent stored | Google map only (no Analytics) | Pass |
| Withdraw after accepting | `_ga`, `_ga_*` deleted | Analytics storage set to denied | Pass |

## Policy vs website: items for Aura Plus to confirm

1. **Marketing cookies**: the public policy says marketing cookies "may be used". None are used, so the banner no longer offers a Marketing switch. Either keep the sentence as a future possibility (it says "may"), or remove it to match the site exactly. If marketing tags are added later, add the switch back and a row to the inventory before going live.
2. **Functional cookies**: on this website, the only functional category is the embedded Google map. The banner labels it "Functional".
3. **Google Analytics** is not yet switched on (no Measurement ID in Site settings). The inventory row stays, because Analytics only loads after consent once an ID is entered. Remove the row if Analytics will not be used.
