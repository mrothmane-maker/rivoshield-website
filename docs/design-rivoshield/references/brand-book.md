# RIVOSHIELD

Pickup truck accessories designed in SolidWorks and built in Morocco: front and rear bumpers, hard-top canopies, modular bed and luggage racks.

This design system is mainly for the RIVOSHIELD **websites**. Agents building a page read this file first, then use the tokens (colors, type, spacing, chamfer) by name and the shared classes in `components/bundle.css`, never raw values.

## Brand in one line

**Laser-cut, bolted, engineered.** Every surface looks like a steel plate: corners chamfered at 45°, fastener dots at the corners, warm brown for the theme, Spanish blue only where we want the eye to go.

## Voice and copy

- **Concrete over clever.** "3 mm laser-cut steel, 38 kg" beats "ultra-tough premium build".
- **Short headlines.** Max 7 words, uppercase in the hero. Example: `TRUCK UPGRADES BUILT FOR THE PISTE`.
- **Name the truck.** Always say which model fits: "Toyota Hilux 2021 double cab".
- **Show the process.** CAD → laser → bending → welding → finish → fit.
- **Local and reachable.** Mention Morocco, the workshop and WhatsApp.
- **Banned words:** unleash, elevate, seamless, revolutionary, next level, beast, game-changer.
- Languages: French first, Arabic (`dir="rtl"`, `arabic-*` styles), English.

## Visual foundations

### Themes
- **Workshop (dark), default:** warm brown-black `surface` #14110F, **white text** (`ink`), brown accents.
- **Desert (light):** sand `surface` #F3EDE4, near-black text, the same brown and blue.
- Switch with `data-theme="dark|light"` on `<html>`; the Navbar has the toggle. Respect `prefers-color-scheme` on first visit.

### Color roles
| Role | Token | Value | Use |
|---|---|---|---|
| Theme brown | `brand-brown` | #967969 | Blocks, dividers, underlines, icons, units in stats |
| Brown buttons | `brown-ui` | #7F6252 | Primary buttons, checked chips (white text passes 4.5:1) |
| Brown text | `accent-text` | #C2AA9B dark / #6E5446 light | Labels, links, prices |
| Special blue | `brand-blue` | #0070BB | ONE attraction button per screen (quote, build, offer) and the logo plus |
| Text | `ink` | white / #1A1512 | All body text |

No gradients, no glow, no purple. Photos carry the color.

### Type
Two families, self-hosted woff2 in `assets/fonts/` (SIL Open Font License), `font-display: swap`. Preload the display face (and the Arabic subset on Arabic pages).

- **Outfit** (`display`): headlines, big numbers. Weight 800 for titles, 600 for small display. Sentence case, tracking -0.03em at hero size, -0.02em at section size. Geometric and round like the logo's Berlin Sans FB without copying it.
- **Readex Pro** (`tech`, `sans`, `arabic`): body text (400), buttons, nav, labels and specs (500 to 600, uppercase, 0.08 to 0.14em tracking), and all Arabic text. One variable font covers Latin and Arabic, so the three languages share one voice.
- At most these two families and three weights each. Body 16 to 18 px, leading 1.55.

### Shape: chamfer + fasteners
- **No rounded corners.** Every button, card, input, chip and image has all four corners cut at 45°: `chamfer-sm` 6px (inputs, chips), `chamfer-md` 10px (buttons), `chamfer-lg` 18px (cards, images).
- **Fastener dots:** four small dots (`fastener-size`) near the corners of buttons and cards, like bolts on a plate. White on filled buttons, `fastener` color on outline ones, `border-strong` on cards.
- In code: add `rs-chamfer` / `rs-btn` / `rs-card` / `rs-input` / `rs-chip`, plus `rs-fasteners` for the dots.
- 8px spacing grid `space-1`…`space-9`; sections `space-8` desktop, `space-7` mobile; content max `content-max`.

### Brand motifs
1. **The plus mark (+)** in `brand-blue` before every section label (`rs-label`) and on the quote button.
2. **Bracket corners** of the logo: same 45° angle as the chamfers.
3. **Drawing lines:** dashed `border-strong` dimension lines and technical tags (± 0.05 mm) as in the SolidWorks drawings.

### Motion: "cut, then settle"
- The signature is **the cut**: a laser line traces a plate's chamfered outline (SVG `stroke-dashoffset`), the content sits inside it, the fastener dots snap in. Hovering a plate traces it again.
- Eases: `ease-cut` `cubic-bezier(.65,0,.15,1)` for traces and wipes, `ease-settle` `cubic-bezier(.2,.8,.2,1)` for landing. Buttons 0.25 s, plate trace 0.9 s, hero 1.3 s, page wipe 0.45 s.
- Button hover: a laser line runs along the bottom edge and the arrow moves 4 px. Link hover: the underline is cut from left to right. Never a colour swap alone.
- Pages change with a 45° wipe (View Transitions); the header holds still.
- One clock (GSAP ticker; Lenis smooth scroll on mouse and trackpad only). Under `prefers-reduced-motion` nothing moves and everything is visible. Content is never hidden before the script runs.

### Photography
Real trucks outdoors: Moroccan pistes, desert, Atlas roads, the workshop. Low ¾ angle, golden hour, warm tones that match the brown. Hero = full-bleed photo or muted looping video with the `overlay` veil and white text.

## Logo
See the **Logo** component and the Logos asset group. White version on dark, black version on sand, plus mark always #0070BB. Never redraw or retype it.

## Components
Brand: Logo · Actions: Button · Layout: Navbar (with theme switch), Hero, Footer · Content: SectionLabel, ProcessSteps, ProofStrip, SpecTable · Commerce: FitmentFinder (pick your truck), ProductCard, QuoteForm (sends to WhatsApp).

## Page recipe (home)
Navbar → Hero → FitmentFinder → Products grid (ProductCard) → ProofStrip → ProcessSteps → Installs gallery → FAQ → QuoteForm → Footer.

## Rules for agents
1. Load the Google Fonts link, `tokens.css` and `components/bundle.css`.
2. One blue button per screen; everything else brown or outline.
3. Text keeps 4.5:1 contrast in both themes; test both before shipping.
4. Mark invented numbers `TODO-VERIFY`.
