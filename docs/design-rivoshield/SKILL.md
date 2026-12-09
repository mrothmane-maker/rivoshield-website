---
name: design-rivoshield
description: RIVOSHIELD brand design system for websites and web pages (truck accessories, Morocco). Use whenever building, redesigning or reviewing a RIVOSHIELD page, landing page, product page, email/HTML mockup or web component, or when the user mentions RIVOSHIELD branding, colors, logo, fonts, chamfer buttons or fastener dots.
---

# design-rivoshield

The RIVOSHIELD design system: pickup truck accessories (bumpers, hard-top canopies, bed and luggage racks) designed in SolidWorks and built in Morocco. Every surface looks like a **laser-cut steel plate**: corners chamfered at 45°, fastener dots at the corners, warm brown theme, Spanish blue only where the eye must go.

## Files in this skill

| Path | What |
|---|---|
| `references/brand-book.md` | Full brand book: voice, color roles, type, shape, motifs, photography, page recipe. **Read first.** |
| `references/components.md` | Guidelines for every component (Button, Navbar, Hero, FitmentFinder, ProductCard, ProofStrip, ProcessSteps, SpecTable, QuoteForm, SectionLabel, Footer, Logo). |
| `assets/tokens.css` | All tokens as CSS variables, dark (default) + `[data-theme="light"]` Desert theme, self-hosted `@font-face` rules, `.t-<style>` type classes. |
| `assets/fonts/` | Outfit and Readex Pro (Latin + Arabic) woff2 files used by `tokens.css`. |
| `assets/components.css` | Shared classes: `rs-btn` (+ `--blue`, `--outline`, `--sm`, `--on-photo`), `rs-card`, `rs-input`, `rs-chip`, `rs-label`, `rs-chamfer`, `rs-fasteners`. |
| `assets/tokens.json` | Source tokens with a usage note on every value. |
| `assets/snippets/<Component>.html` | Working HTML for each component (loads `../tokens.css` and `../components.css`). |
| `assets/logos/` | Real logo, from the original vector drawing: `rivoshield-logo-dark-bg.svg/png` (white, for dark backgrounds), `rivoshield-logo-light-bg.svg/png` (black, for light), `rivoshield-mark-*.svg` (mark alone, favicon). |

## How to build a page

1. Read `references/brand-book.md`, then the component guidelines you need in `references/components.md`.
2. Copy `assets/tokens.css` and `assets/components.css` into the project (e.g. `styles/`), and the logos into `assets/logo/`. Use variables by name (`var(--surface)`, `var(--space-5)`), never raw hex values.
3. Start each section from the matching snippet in `assets/snippets/`, then adapt the content.
4. Home page order: Navbar → Hero → FitmentFinder → Products grid → ProofStrip → ProcessSteps → Gallery → FAQ → QuoteForm → Footer.
5. Before finishing, run the checklist below in **both themes**.

## Non-negotiable rules

- **Themes:** dark "Workshop" is the default (`#14110F` background, **white text**); light "Desert" via `data-theme="light"` on `<html>` (sand `#F3EDE4`). Always include the navbar theme toggle (saved in localStorage; first visit follows `prefers-color-scheme`).
- **Colors:**
  - `brand-brown` #967969 is the theme color.
  - Brown buttons use `brown-ui` #7F6252 so white labels stay readable.
  - `brand-blue` #0070BB is for **one special button per screen** (Request a quote, Send on WhatsApp, Build my setup, offers) and the logo plus. Nothing else is blue.
- **Shape:** no `border-radius`. Buttons, cards, inputs, chips and images have **all four corners cut at 45°** (`--chamfer-sm/md/lg`).
- **Fasteners:** buttons and cards carry **fastener dots** (`rs-fasteners`).
- **Fonts:**
  - Outfit (display): headlines and big numbers, weight 800, sentence case, negative tracking.
  - Readex Pro (text): body, buttons, nav, labels and specs (uppercase with tracking), and Arabic (`dir="rtl"`).
  - Self-hosted from `assets/fonts/` (already declared in `tokens.css`); preload the display face. No Google Fonts link.
  - Don't embed Berlin Sans FB on the web unless the user says they bought a web licence.
- **Logo:** use the SVG files only, white version on dark and black version on light. Never retype the name in a font, recolor the brackets, or redraw the mark. The plus is always #0070BB.
- **Section labels:** `rs-label` (adds the blue `+`), uppercase Readex Pro in `accent-text`.
- **Hero:** full-bleed outdoor photo or muted looping video plus the `overlay` veil, a chamfered plate with fasteners holding a white sentence-case headline, brown primary + outline secondary button.
- **Motion:** "cut, then settle": plates trace their outline on entry and on hover, buttons get a laser line on hover, pages change with a 45° wipe. One clock, nothing hidden before JS, all off under reduced motion.
- **Copy:**
  - Concrete and technical (mm, kg, steel grade).
  - Name the truck model.
  - Mention Morocco and WhatsApp.
  - French first, then Arabic or English.
  - No AI clichés (unleash, elevate, seamless, next level).
- **Numbers:** never invent prices, weights or reviews; mark unknowns `TODO-VERIFY`.

## Checklist

- [ ] Only tokens used; no stray hex, no border-radius, no gradients or glow.
- [ ] Exactly one blue button visible per screen.
- [ ] Text contrast ≥ 4.5:1 in dark AND light (test the theme toggle).
- [ ] Logo swaps with the theme; favicon from `rivoshield-mark-*`.
- [ ] Focus rings visible (`--blue-text`), touch targets ≥ 44px (`--control-height` 52px).
- [ ] Mobile: 375px works with no horizontal scroll, hero headline ~44px, grids collapse to one column.
- [ ] No em or en dashes in visible text.
- [ ] `prefers-reduced-motion` respected.
- [ ] All `TODO-VERIFY` values listed for the user.

Online source of this system (private, owner only): https://claude.ai/artifact/7Pc9SaHSxJ2vvW4yLGPy6A
