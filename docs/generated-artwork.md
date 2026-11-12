# Aura Plus artwork

Generated with the built-in image generation tool on 5 November 2026. The final
1536 × 1024 images are stored in `public/images/` as WebP files. They are
illustrative brand artwork, not photographs of the actual premises or products.
CMS uploads take precedence. Staff placeholders retain initials rather than
generated identities. Image fallbacks are decorative and use empty alt text;
CMS photographs retain their editor-supplied alt text.

## Final prompts

### `public/images/sanctuary.webp`

Use case: photorealistic-natural. Create a premium wellness website editorial photograph, landscape 3:2. Conceptual spa sanctuary for Aura Plus: sculptural arched doorway, warm ivory plaster, deep botanical green walls, champagne brass detailing, a linen-covered treatment bed, branch shadows and natural window light, restrained elegant styling. Empty room, no people. Rich tactile stone and linen, cinematic natural photography, calm atmosphere, no text, no watermark, no signage. Wide composition with darker negative space on left for white website heading. This is illustrative concept imagery, not documentation of an actual facility.

### `public/images/treatment.webp`

Landscape 3:2 editorial spa still-life photograph for a luxury wellness website. A shallow handmade ceramic bowl of massage oil, neatly rolled ivory towels, a smooth basalt stone and a sprig of eucalyptus on a dark botanical green stone countertop. Close detail with warm daylight and champagne highlights, deep softly blurred background, tactile natural materials. No people, no text, no labels, no watermark.

### `public/images/botanical.webp`

Landscape 3:2 premium botanical wellness still life photograph. An unlabeled amber glass oil bottle, handmade ivory ceramic bowl, fresh rosemary and olive leaves, folded natural linen on warm travertine. Warm directional sunlight and leaf shadows, muted sage green background, champagne highlights, tasteful asymmetry and tactile editorial photography. No text, no logo, no watermark.

## Logo

The vector logo uses open concentric aura rings with a plus sign and the existing
brand typography. `src/components/Brand.tsx` supplies light and dark variants
for the header and footer. Reusable SVG exports are in `public/brand/`:
`aura-plus-logo.svg`, `aura-symbol.svg`, and `favicon.svg`.

## Additional artwork and placement

The built-in image generation tool created the following additional images,
also saved as 1536 x 1024 WebP files:

### `public/images/gift.webp`

Use case: ads-marketing. Landscape 3:2 premium wellness gift-card BACKGROUND artwork only, no text or lettering. Deep dark botanical green matte paper with delicate flowing champagne gold concentric arcs concentrated at right edge, subtle ivory magnolia flower and olive leaf arrangement tucked into bottom right corner. Entire left two thirds empty, dark green, quiet, uniform enough to place white lettering on top. Elegant natural editorial still life, warm directional light, fine tactile paper, minimal luxurious composition. No letters, no digits, no logos, no watermark. Flat full bleed artwork, no frame, no mockup card sitting inside image.

Used in the gift-card ordering preview. The homepage uses a separate ginkgo
design (`gift-home.webp`). CMS card designs
still take precedence on the order form.

### `public/images/facial.webp`

Use case: photorealistic-natural. Landscape 3:2 wellness editorial still life for a facial care treatment page. An unlabeled frosted ivory glass skincare jar, a small ceramic bowl, soft folded facial towels, a smooth pale jade facial massage tool, and a single olive sprig on warm limestone. Muted sage botanical green background, warm natural sunlight, delicate shadows, tactile realistic materials, sophisticated uncluttered composition. No people, no text, no labels, no branding, no watermark. Illustrative skincare concept photography.

Used for facial-care detail pages and thumbnails. Each other seeded treatment
now has its own subject-specific artwork. Homepage and catalogue thumbnails
share that treatment's identity through `src/lib/artwork.ts`.

The business landing page uses its own workplace wellbeing lounge artwork.
Pages without an uploaded social preview use the appropriate page or subject
artwork in their Open Graph and Twitter metadata.
The business schema also references the visible default logo when no logo has
been uploaded. Utility pages such as booking, contact, FAQ and legal pages keep
their functional layouts; maps and staff identities require real information.

## Distinct image assignments

The follow-up artwork set removes shared generic photography across unrelated
content. The same subject retains its image between a thumbnail and its detail
page. Existing CMS uploads continue to take precedence.

| Subject or section | Asset in `public/images/` |
| --- | --- |
| Homepage hero | `sanctuary.webp` |
| Classic massage | `treatment.webp` |
| Deep tissue | `deep-tissue.webp` |
| Myofascial | `myofascial.webp` |
| Hot stone | `hot-stone.webp` |
| Aroma ritual | `aroma-ritual.webp` |
| Facial care | `facial.webp` |
| Five-day reset | `five-day-reset.webp` |
| Seven-day balance | `seven-day-balance.webp` |
| Weekend pause | `weekend-pause.webp` |
| Homepage introduction | `home-about.webp` |
| About page | `about-studio.webp` |
| Business page | `business-wellness.webp` |
| Choosing a massage article | `journal-visit.webp` |
| Back tension article | `journal-rest.webp` |
| Homepage gift preview | `gift-home.webp` |
| Gift order preview | `gift.webp` |
| Herbaura | `botanical.webp` |

Exact prompts and file assignments for the 13 additional images are recorded in
`artwork-distinct-prompts.json`. The mode was the built-in image generation tool;
outputs were converted to WebP for the application.
