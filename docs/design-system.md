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
