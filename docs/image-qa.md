# Image placement and browser verification

## Scope

- Artifact: local Aura Plus Next.js application in this repository.
- Visitor job: browse treatments, inspect a treatment, compare options, and preview a gift card.
- Canonical target: `http://localhost:3000/en` and the related public routes.
- Environment: local development with clearly marked sample content, not a production deployment.
- Reference: `docs/design-system.md` and `docs/generated-artwork.md`.
- Viewports: 1440 x 900 desktop and 390 x 844 mobile.
- States: published English sample pages, Georgian homepage, treatment catalogue, business and gift-card pages; reduced motion; optional tracking rejected.
- Authority: user requested additional imagery and site testing; local edits and local preview only.
- Pass conditions: HTTP 200, visible images decode successfully, no horizontal overflow, default share image present, category filtering and comparison controls continue working.

## Placement decisions

Added thumbnails to homepage treatment rows and the treatment catalogue. Facial
care, body treatments and massage use distinct illustrative imagery, with the
same selection used on detail pages. Added the generated gift artwork to both
gift previews and supporting sanctuary artwork to the business page. Uploaded
CMS photography and uploaded gift designs retain precedence.

Booking, contact, FAQ and legal pages do not need decorative image sections.
Staff images and location maps require actual portraits and verified locations;
existing identity placeholders remain. Social metadata now has a default image,
and structured business data references the default visible logo.

## Reproduce

Use Node 24, start the local app, then run:

```powershell
node scripts/check-site-images.mjs http://localhost:3000 screenshots/image-audit-targeted /en /en/procedures /en/gift-cards /en/business /en/procedures/facial-care /ka/procedures /ka/gift-cards
```

The script checks public pages, discovers published detail links, decodes every
visible image, checks overflow and metadata, exercises the facial category
filter and compare tray, and saves full-page screenshots plus `report.json`.
Staff forms, orders, payments, emails and production deployment are outside this
image review. Reduced-motion development builds emit an existing Motion/React
hydration attribute warning on the homepage; the image check records runtime
exceptions, rather than claiming the entire development console is warning-free.

## Results

The final targeted run passed all **14 page/viewport checks** with zero failures.
Every visible image decoded, all pages returned HTTP 200, every page had zero
horizontal overflow, and the social image metadata was present. Facial filtering,
matching thumbnails and the comparison tray passed on both viewport sizes. Gift
denomination selection updated the card preview on both viewport sizes.

Desktop and mobile screenshots of the new catalogue, business and gift-card
layouts were opened and inspected. The final machine-readable report and
screenshots are in `screenshots/image-audit-targeted/` (local ignored artifacts).
Additional initial desktop checks passed on programmes, About, Herbaura, journal,
specialists, contact, booking and FAQ. The attempted full-site sweep could not
finish because Windows exhausted memory; it is not reported as a passing suite.

Delivery is a local working-tree preview, not a public deployment. The entry
point is `http://localhost:3000/en`; Georgian is available at `/ka`.

## Distinct artwork follow-up

Generated and integrated 13 additional images to remove generic repeats. The
six treatment identities, three programmes and two journal articles now use
different artwork. The homepage introduction, About page, business page and
homepage gift preview each have their own image. Thumbnails and detail pages
retain the image for the same subject.

The follow-up run passed **12 page/viewport checks** on the homepage, treatment
catalogue, programmes, journal, About and business pages at desktop and mobile
sizes. A new assertion checks original image URLs for duplicates within the
homepage and listings: 12/12 unique homepage images, 6/6 unique treatment images,
3/3 unique programme images, and 2/2 unique journal images on both viewports.
All images decoded, every page returned HTTP 200, and overflow was zero.
TypeScript and `git diff --check` passed. The image contact sheet and rendered
programme layout were opened for visual inspection. Evidence is saved locally
in `screenshots/distinct-image-audit/` and `screenshots/distinct-artwork-sheet.jpg`.

Reproduce the focused run:

```powershell
node scripts/check-site-images.mjs http://localhost:3000 screenshots/distinct-image-audit /en /en/procedures /en/programs /en/journal /en/about /en/business
```
