# Design system — "The Living Aura"

**Idea:** a calm, editorial site built around one signature, the *aura*: slightly organic concentric contour rings that echo the circular Aura Plus logo. They draw in once on the homepage (the single orchestrated motion moment), sit quietly behind section headers, and become the gold path of the programme timeline.

## Tokens (from the PDF palette)

| Token | Value | Use |
|---|---|---|
| Deep Navy | `#172A3A` | Text, footer |
| Botanical Green | `#0F3B2E` | Primary actions, immersive bands, programme covers |
| Champagne Gold | `#C9A063` | Aura lines, hairlines, gift CTA, focus ring on dark backgrounds. **Never body text on ivory.** |
| Ivory | `#FAF7F1` | Page background |
| Gold ink | `#7D5E2B` | Small gold-toned labels on ivory (meets 4.5:1) |
| Secondary text | `#44535F` | Muted text on ivory |

## Type

- Display: **Cormorant** (Latin/Cyrillic) with **Noto Serif Georgian** for Georgian.
- Body: **Onest** with **Noto Sans Georgian**.

All four are self-hosted WOFF2 files. Georgian gets taller line height and slightly smaller display sizes, and automatic hyphenation is off.

## Shapes and patterns

- **Arches:** imagery uses arch tops, echoing the doorway in the reference photo.
- **Discovery routes:** large typographic rows rather than identical card grids.
- **Image slots without photos** use generated sanctuary, treatment still-life, or botanical artwork (see `generated-artwork.md`). Staff profiles retain navy aura surfaces and initials until real portraits arrive. CMS uploads override illustrative artwork.

## Motion (owner library per effect)

| Effect | Library | Duration / easing | Reduced motion |
|---|---|---|---|
| Hero aura draw-in (once) | Motion | 1.6s, ease-out (0.23,1,0.32,1), staggered | Instant |
| Procedure filter / list reorder, compare tray | Motion layout | 280ms ease-out | Fade only |
| Gift preview value change, self/gift switch, recipient fields | Motion | 280–400ms | Instant |
| Programme timeline gold path (desktop ≥900px only) | GSAP ScrollTrigger (scrub) | Scroll-linked | Static full path |
| Finder steps | Motion | 260ms | Fade |
| Reading progress | Motion spring | — | Hidden |
| Hovers, presses, menus, drawer | CSS | 160–420ms | Disabled globally |

No scroll hijacking, custom cursors, autoplay sound or endless decorative loops. The optional hero video is muted, has a pause button, and is skipped for reduced motion, data-saving mode and small screens.

## Landing page v2 (interactive)

| Element | What it does | Tech | Accessibility / performance |
|---|---|---|---|
| Aura Loom hero + tension map | Silk strands of light flow across the first screen and part around the pointer. On the right, a gold body outline draws itself in: tap where you feel tension (mind, face, neck & shoulders, upper back, lower back, legs) and warm amber glows appear; choose gentle / medium / firm pressure; hold the body for three breaths while the glows cool to green and a tension meter drains; then the matching procedure is shown with the reason in plain words. Strands take the ritual colour and swell with each breath | Canvas 2D + SVG (`components/home/HeroLoom.tsx`, `TensionMap.tsx`, `loom.css`, `tension.css`) | Every body zone is also a toggle button in the list; breathing works with Space/Enter; disclaimer: a guide to the menu, not a medical assessment. Static frame and drawn outline with reduced motion |
| Headline reveal | Words rise out of a mask, staggered once on load | Motion | Real text in HTML; instant with reduced motion |
| "Discover your aura" game | Three tap questions; the orb morphs shape (time available) and colour (preferred experience). Ends with a named aura such as "Golden Stillness" and matching published procedures with prices | Motion path morphing, `lib/finder.ts` rules | Preferences only, nothing stored or sent; disclaimer shown; full keyboard support |
| Discovery spotlight | Gold radial light follows the pointer over the route list | CSS custom properties | Mouse only; no effect on content |
| Programme rail | Sideways scroll-snap rail, drag with the mouse, progress bar | Native scroll | Keyboard scrollable region, no scroll hijacking |
| Tilt gift card | Card tilts toward the pointer with a moving sheen; value chips flip the amount | Motion springs | Labelled "illustrative preview"; static with reduced motion |
| Heading reveals | Section headings slide and unclip as they enter the viewport | CSS scroll-driven animations (`animation-timeline: view()`) | Progressive enhancement; opacity never changes, so contrast is always full |
| "A visit, in four movements" | Pinned scroll story: Arrive → Warm → Release → Restore. Each movement reveals its arch image through a growing circle, swaps a giant outlined word and the background tint, and brings in its own floating botanicals. A clickable rail with a gold progress line jumps between movements | GSAP ScrollTrigger (pin + scrub) + Motion (`components/home/RitualJourney.tsx`, `journey.css`) | Desktop only (≥900px, motion allowed); otherwise the four movements stack with scroll-driven reveals. Text is always real HTML |
| Craft your blend (inside "Release") | Tap three of five botanicals (lavender, eucalyptus, citrus, rose, cedarwood); each flies into a glass bottle that fills in coloured layers, then the blend is named (e.g. "Velvet Dusk") with a link to the aroma ritual | Motion shared-layout transitions, SVG | Buttons with pressed state, result announced politely; copy states it is a scent preference, not a prescription |
| Floating botanicals | Hand-drawn SVG stones, leaves, petals, oil drops and citrus drift in layers with depth-of-field blur and pointer parallax (hero and journey) | `components/home/Botanicals.tsx` | Decorative (`aria-hidden`), one rAF for parallax, static with reduced motion |
| Signature rituals showcase | Procedures on an arc like a product carousel; the selected one floats on gold aura rings with duration / price / feel callouts. Background colour and a giant outlined word (the aura name) follow the procedure's experience. Drag, swipe, arrow keys or buttons; counter and progress bar | Motion springs (`components/home/RitualShowcase.tsx`, `rituals.css`) | Real text in HTML, live region for the current ritual, keyboard focusable stage, one step per swipe; instant with reduced motion |

No streaks, scores, random rewards or countdowns: the "game" layer is purely experiential.

## Admin: Operations overview

Shown at the top of the admin dashboard (`components/admin/OpsDashboard.tsx`) for owner, operations and analyst roles only; editors never see it. Queries run with the signed-in user's access rules, and only totals and reference numbers reach the browser (no names, emails or messages). It covers gift card revenue, paid orders, enquiries by type, win rate, newsletter sign-ups, payment success, a "needs attention" list (overdue privacy requests, failed emails, unpaid orders, gift cards to prepare, untouched enquiries), the open sales pipeline, the gift/self split and the audit-log activity feed. Range 7/30/90 days with comparison to the previous period, test orders excluded unless toggled, table view for every chart, refreshes every minute. Chart colours follow the validated data-viz palette; status colours always come with an icon and a label.

### Admin theme

`app/(payload)/custom.scss` replaces Payload's grey scale with a warm ivory → deep botanical scale, so every admin surface follows the brand in light and dark mode. Primary buttons are brand green (gold in dark mode), the login screen sits on a soft aura backdrop, and the Aura Plus symbol is the admin logo and nav icon (`components/admin/Graphics.tsx`). The dashboard greets the signed-in person with a one-line summary of the period, lists the most-asked-about procedures and the busiest weekdays, and exports daily totals (no personal data) as CSV.

### Sample operations data (development only)

`pnpm seed:demo` writes ~90 days of fake orders, payments, enquiries, sign-ups, privacy requests, emails and audit events so the dashboard can be tried locally. Every record is marked (`DEMO-` references, `Sample Guest N` at `@example.com`), is written without hooks (no emails or payment calls), and the script refuses to run against a non-local database. `pnpm seed:demo --remove` deletes exactly those records.

## Treatments pages

| Element | What it does | Tech | Accessibility / performance |
|---|---|---|---|
| Treatment constellation (procedures list) | Every procedure is a glowing capsule spanning the durations it comes in (x = minutes) inside its intensity lane (firm / medium / gentle). Capsules grow in once the chart is on screen; hover or focus shows a preview card; filters dim what does not match | `components/TreatmentConstellation.tsx` | Capsules are links with full labels; scrolls sideways on phones |
| Treatment cards | Arch-framed cards that tilt toward the pointer with an image parallax and sheen; intensity dots, every duration with its price, compare button | `components/ProcedureExplorer.tsx` | Whole card is one link; tilt is mouse-only and off with reduced motion |
| Procedure hero | Word-by-word title, drifting arch image with scroll parallax, botanicals matched to the treatment, intensity and feel facts | `components/ProcedureHero.tsx` | Decorative layers are hidden from assistive tech |
| Your time dial | Choose a duration: a gold arc sweeps round a 60-minute face (a second ring past 60), minutes and price roll; the button asks about that length | Motion | Radio group; values announced politely |
| Chapter bar | Sticky pill bar with scrollspy and a reading-progress line for What happens / Purpose / Suitability / Consultation / Preparation / FAQ | IntersectionObserver | Real anchor links |
| Related treatments | Image cards with lift and zoom on hover | CSS | — |
