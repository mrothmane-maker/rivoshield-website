# RIVOSHIELD

Pickup truck accessories designed in SolidWorks and built in Ben Guerir, Morocco: front and rear bumpers, hard-top canopies, modular bed and luggage racks.

This design system is for the RIVOSHIELD **websites**. Read this file first, then use the tokens by name and the shared classes in `assets/components.css`, never raw values.

## Brand in one line

**Du plan à la tôle, noir et bronze.** Ink on a near-black ground, laser-cut 45° plates, and one bronze line that leads the visitor from the hero to the action that matters next.

## Voice and copy

- **Concrete over clever.** "3 mm laser-cut steel, 38 kg" beats "ultra-tough premium build".
- **Short headlines.** Max 7 words. Synth sets them in uppercase.
- **Name the truck.** "Toyota Hilux 2021 double cab".
- **Show the process.** CAD → laser → bending → welding → finish → fit.
- **Local and reachable.** Ben Guerir, the workshop, WhatsApp.
- **Banned:** unleash, elevate, seamless, revolutionary, next level, beast, game-changer. No em or en dashes.
- Languages: French first, Arabic (`dir="rtl"`), English.

## Visual foundations

### Themes
- **Nuit (dark), default:** `surface` #0B0C0E, ink #F4F3F0, bronze accents.
- **Porcelaine (light):** `surface` #F1F1EF, ink #0E0F11, deeper bronze.
- `data-theme="dark|light"` on `<html>`; navbar toggle; first visit follows `prefers-color-scheme`.

### Color roles
| Role | Token | Nuit / Porcelaine | Use |
|---|---|---|---|
| Ground | `surface` | #0B0C0E / #F1F1EF | Page |
| Plate | `surface-raised` | #15171A / #FFFFFF | Cards, forms |
| Ink | `ink` | #F4F3F0 (17.6:1) / #0E0F11 (17.0:1) | Text |
| Muted ink | `ink-muted` | #A2A6AD (8.0:1) / #54575D (6.4:1) | Captions, specs |
| Bronze | `accent` | #C9A46A / #A8834C | Lines, guide rail, underlines, icons |
| Bronze text | `accent-text` | #D2AF78 (9.5:1) / #775A2D (5.7:1) | Labels, links, prices |
| Key action | `key` + `on-key` | #C9A46A + #0B0C0E (8.4:1) / #A8834C + #0B0C0E (5.6:1) | The ONE next action per screen |
| Ink plate | `accent-ui` + `on-accent-ui` | #F4F3F0 + #0B0C0E / #0E0F11 + #FFFFFF | Normal buttons |
| Logo blue | `brand-blue` | #0070BB | Inside the logo files, and on the order tracking diamonds (owner's choice) |

Why: black and white palettes read as unique and authentic in luxury advertising, and a single metallic accent kept near 10% of the surface guides attention to actions (CXL, Atlantis Press). Bronze marks exactly one thing per screen: the next action. No glow, no border-radius (except the round header icons), no gradient except the photo veil.

### Type
- **Synth** (display), Taras Pasternak, Pasternak Fonts. Weight 100, UPPERCASE, tracking 0.02em. Hero clamp(46px, 6.6vw, 104px) / 1.04; section clamp(38px, 4.8vw, 68px). Latin only.
  - Licence: 1001Fonts Free For Commercial Use. Commercial and web embedding allowed. Conversion to WOFF allowed only unmodified: **no subsetting, no renaming, no glyph edits**. Do not redistribute it as a download. Keep `fonts/synth/LICENSE-Synth.txt`.
- **Readex Pro** (heading, text, Arabic), SIL OFL. Small headings 500 / -0.01em; body 400, 16 to 18px, leading 1.55; labels and buttons 600 uppercase, 0.08 to 0.14em. Arabic display: 300, no uppercase, leading 1.15.
- Self-hosted woff2, `font-display: swap`, preload Synth.

### Shape: chamfer, few fasteners
- **No rounded corners**, with one exception chosen by the owner: the header's icon buttons (search, WhatsApp, account, cart, theme) are 44px circles. All four corners cut at 45°: `chamfer-sm` 6px (inputs, chips), `chamfer-md` 10px (buttons), `chamfer-lg` 18px (cards, images).
- **Fastener dots** only on the key action: the one bolted plate on a clean panel.
- 8px grid `space-1`…`space-9`; content max `content-max`.

### Motifs
1. The bronze plus (+) before every section label (`rs-label`).
2. The logo's bracket corners: same 45° as the chamfers.
3. Drawing lines: dashed dimension lines and tolerance tags, as in the SolidWorks drawings.

### Motion: "trace, then rest"
- **The guide (signature):** a bronze line at the page edge fills as the visitor reads and never goes back. Each section's one action (`data-guide-stop`) lights once when the line reaches it: the laser cut runs under the button, the arrow steps forward, then everything rests.
- **Next step:** one floating bronze plate that says what to do next from what the visitor has done (choose a pickup → see its parts → finish the request). It steps aside wherever the page already shows an action.
- Plates trace their chamfered outline on entry and hover; button hover runs a laser line along the bottom edge.
- Eases: `ease-cut` cubic-bezier(.65,0,.15,1) for traces, `ease-settle` cubic-bezier(.2,.8,.2,1) for landing.
- One clock (GSAP ticker; Lenis on mouse and trackpad only). Reduced motion: no rail, no nudges, everything visible. Content is never hidden before JS.

### Photography
Real trucks outdoors: Moroccan pistes, desert, Atlas roads, the workshop. Low ¾ angle. Photos carry the colour; the UI stays ink and bronze.

## Page recipe (home)
Navbar → Hero (key: Choose my pickup) → FitmentFinder → Products → ProofStrip → ProcessSteps → Gallery → FAQ → QuoteForm (key: Send) → Footer (legal row).

## Standards
WCAG 2.2 AA, valid HTML, schema.org JSON-LD (Organization, BreadcrumbList, Product, FAQPage). Moroccan law 09-08 (personal data, CNDP), 31-08 (consumer protection, 7-day withdrawal for distance sales, made-to-measure exception), 53-05 (electronic exchanges). Six legal pages: privacy, terms of use, terms of sale, legal notice, cookies, accessibility.

## Rules for agents
1. Load `tokens.css` and `components.css`; fonts are self-hosted.
2. One bronze key action per screen; no blue outside the logo.
3. Text keeps 4.5:1 in both themes; test both.
4. Mark invented numbers `TODO-VERIFY` and unknown legal facts `[[...]]`.
