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
- **Image slots without photos** show an authored green, linen or navy aura surface until real photography arrives.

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
| Living aura shader | Full-bleed GPU aurora in navy/green/gold, warm glow follows the pointer, swells with each breath | Hand-written WebGL fragment shader (`components/home/AuraShader.tsx`), no three.js | DPR ≤ 1.5, renders only on screen and in a visible tab, one static frame with reduced motion, CSS surface if WebGL is missing. Replaced by the CMS hero video when one is uploaded |
| Headline reveal | Words rise out of a mask, staggered once on load | Motion | Real text in HTML; instant with reduced motion |
| "Hold to breathe" game | Hold (mouse, touch, Space or Enter) to inhale for 4s, release to exhale. Three full breaths unlock a reward card that links to the aura game. A short tap doesn't count | rAF + Motion | Keyboard playable, progress announced through `role=status`, light vibration on phones |
| "Discover your aura" game | Three tap questions; the orb morphs shape (time available) and colour (preferred experience). Ends with a named aura such as "Golden Stillness" and matching published procedures with prices | Motion path morphing, `lib/finder.ts` rules | Preferences only, nothing stored or sent; disclaimer shown; full keyboard support |
| Discovery spotlight | Gold radial light follows the pointer over the route list | CSS custom properties | Mouse only; no effect on content |
| Programme rail | Sideways scroll-snap rail, drag with the mouse, progress bar | Native scroll | Keyboard scrollable region, no scroll hijacking |
| Tilt gift card | Card tilts toward the pointer with a moving sheen; value chips flip the amount | Motion springs | Labelled "illustrative preview"; static with reduced motion |
| Heading reveals | Section headings slide and unclip as they enter the viewport | CSS scroll-driven animations (`animation-timeline: view()`) | Progressive enhancement; opacity never changes, so contrast is always full |

No streaks, scores, random rewards or countdowns: the "game" layer is purely experiential.
