---
name: design-rivoshield
description: RIVOSHIELD brand design system for websites and web pages (truck accessories, Morocco). Use whenever building, redesigning or reviewing a RIVOSHIELD page, landing page, product page, email/HTML mockup or web component, or when the user mentions RIVOSHIELD branding, colors, logo, fonts, chamfer buttons, the bronze key action or the guide line.
---

# design-rivoshield

The RIVOSHIELD design system: pickup truck accessories (bumpers, hard-top canopies, bed and luggage racks) designed in SolidWorks and built in Ben Guerir, Morocco. Direction "Noir & bronze" (December 2026): **ink on a near-black ground, one bronze line that guides the visitor to the next action**. Every plate keeps the laser-cut 45° chamfer.

## Files in this skill

| Path | What |
|---|---|
| `references/brand-book.md` | Brand book: voice, color roles, type, shape, the guide, photography, page recipe. **Read first.** |
| `references/components.md` | Guidelines per component (Button, Navbar, Hero, FitmentFinder, ProductCard, ProofStrip, ProcessSteps, SpecTable, QuoteForm, SectionLabel, Footer, Logo, NextStep, LegalPage). |
| `assets/tokens.css` | All tokens as CSS variables: dark "Nuit" (default) + `[data-theme="light"]` "Porcelaine", self-hosted `@font-face`. |
| `assets/fonts/` | Readex Pro (Latin + Arabic) and the Synth licence. Synth itself loads from rivoshield.com (the licence forbids shipping it in a download package). |
| `assets/components.css` | Shared classes: `rs-btn` (+ `--blue` = bronze key, `--outline`, `--sm`, `--on-photo`), `rs-card`, `rs-input`, `rs-chip`, `rs-label`, `rs-chamfer`, `rs-fasteners`. |
| `assets/tokens.json` | Source tokens with a usage note on every value. |
| `assets/snippets/<Component>.html` | Working HTML per component (loads `../tokens.css` and `../components.css`). |
| `assets/logos/` | Real logo files: white on dark, black on light, mark alone for the favicon. |

## How to build a page

1. Read `references/brand-book.md`, then the components you need in `references/components.md`.
2. Copy `assets/tokens.css`, `assets/components.css`, `assets/fonts/` and the logos into the project. Use variables by name (`var(--surface)`, `var(--key)`), never raw hex.
3. Start each section from its snippet in `assets/snippets/`.
4. Home order: Navbar → Hero → FitmentFinder → Products → ProofStrip → ProcessSteps → Gallery → FAQ → QuoteForm → Footer (with the legal row).
5. Decide the page's **one next action** before styling anything. It gets the bronze key; nothing else does.
6. Run the checklist in **both themes**.

## Non-negotiable rules

- **Themes:** dark "Nuit" is the default (`#0B0C0E` ground, `#F4F3F0` ink); light "Porcelaine" via `data-theme="light"` (`#F1F1EF`). Navbar has the theme toggle (localStorage; first visit follows `prefers-color-scheme`).
- **Colors:**
  - Bronze `accent` #C9A46A (#A8834C light) is the only brand accent: lines, underlines, icons, the guide rail.
  - The **key action** (`rs-btn--blue`, fill `--key`, dark label `--on-key`) is bronze, **one per screen**: Choose my pickup, See parts for my pickup, Request a quote, the next-step bar.
  - Other buttons are the ink plate (`--accent-ui`) or outline.
  - Bronze text uses `accent-text` (#D2AF78 dark, #775A2D light).
  - Logo blue #0070BB lives inside the logo files. In the UI it marks one thing only: the order tracking diamonds (owner's choice).
- **Shape:** no `border-radius`. Buttons, cards, inputs, chips and images have all four corners cut at 45° (`--chamfer-sm/md/lg`).
- **Fasteners:** the four dots (`rs-fasteners`) appear **only on the key action**. Other plates keep the chamfer and no dots (`components.css` enforces this).
- **Fonts:**
  - **Synth** (display): hero, page and section titles, big numbers. Weight 100, UPPERCASE, tracking 0.02em, line-height about 1.04. Licence: 1001Fonts Free For Commercial Use (Taras Pasternak). Web embedding is allowed; ship the WOFF2 **unmodified** (no subsetting, no renaming), keep `LICENSE-Synth.txt`, never offer it as a download. Latin only.
  - **Readex Pro** (`--font-heading`, `--font-tech`, `--font-sans`): small headings (500, -0.01em), body, buttons, nav, labels (uppercase, 0.08 to 0.14em), and all Arabic. Arabic display titles: Readex Pro 300, no uppercase, line-height 1.15.
  - Self-hosted only. Preload Synth.
- **Logo:** SVG files only, white on dark, black on light. Never retype, recolor or redraw.
- **Section labels:** `rs-label` (bronze `+`), uppercase Readex Pro in `accent-text`.
- **Motion: "trace, then rest".** One bronze guide line (desktop rail at the inline-start edge) fills with scroll and never goes back; each section's action (`data-guide-stop`) lights once when reached: the laser cut runs under the button and its arrow steps forward. A next-step bar offers the visitor's next action from what they have done (no pickup → choose; pickup → see its parts; parts → finish my request) and steps aside wherever the page already shows an action. Plates trace their chamfer on entry and hover. One clock (GSAP ticker), nothing hidden before JS, all off under reduced motion.
- **Copy:** concrete and technical (mm, kg, steel grade); name the truck model; mention Morocco and WhatsApp; French first, then Arabic and English; no AI clichés; no em or en dashes.
- **Numbers and legal facts:** never invent prices, weights, reviews or company identifiers. Mark them `TODO-VERIFY` in code, or `[[...]]` in legal text (renders as "À compléter").
- **Standards:** WCAG 2.2 AA (text 4.5:1, controls 3:1, focus not obscured by fixed bars, targets ≥ 24px and 44px for main controls), valid HTML, schema.org JSON-LD, Moroccan law 09-08 (data), 31-08 (consumer, distance selling), 53-05 (electronic exchanges). Every site has: privacy, terms of use, terms of sale, legal notice, cookies, accessibility.

## Checklist

- [ ] Only tokens used; no stray hex, no border-radius, no glow.
- [ ] Exactly one bronze key action visible per screen; no blue outside the logo.
- [ ] Fastener dots only on the key action.
- [ ] Text contrast ≥ 4.5:1 in dark AND light.
- [ ] Synth only for display, uppercase, weight 100; Arabic falls back to Readex Pro.
- [ ] Focus rings visible (`--focus`) and never hidden under the header or the next-step bar (`scroll-padding`).
- [ ] Mobile 375px: no horizontal scroll, grids collapse, next-step bar full width.
- [ ] `prefers-reduced-motion` respected.
- [ ] Legal pages present and linked from the footer; `[[...]]` and `TODO-VERIFY` values listed for the owner.

Online source of this system (private, owner only): https://claude.ai/artifact/7Pc9SaHSxJ2vvW4yLGPy6A
