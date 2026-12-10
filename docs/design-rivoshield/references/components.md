# RIVOSHIELD components

Each component has a guideline below and an HTML snippet in `assets/snippets/<Name>.html`. Snippets expect `assets/tokens.css` and `assets/components.css` to be loaded on the page.

## Button

Buttons are one solid plate with **two opposite corners cut at 45°** (top start and bottom end; mirrored in Arabic) and a small square bracket marked inside each of the two square corners, in the label colour at 55%. No outline, no border, no fastener dots: one colour per button.

Classes (in `components.css`): `rs-btn`, plus one modifier. (`rs-fasteners` on a button is ignored now.)

| Variant | Class | Fill | Use |
|---|---|---|---|
| Primary | `rs-btn` | `accent-ui` (ink plate) | Normal actions: Browse setups, Add to setup, See product |
| Key | `rs-btn--blue` | `key` bronze #C9A46A, dark label | The ONE next action of the screen: Choose my pickup, Order this part. Max one per screen. (Class name kept for compatibility; it is bronze.) |
| Secondary | `rs-btn--outline` | solid `border` plate, `ink` label | Secondary actions next to a primary. Add `rs-btn--on-photo` over a hero image (solid near-black plate, white label). |
| Small | `rs-btn--sm` | any of the above | Cards, filters (9px cut, 44px high). |

- Hover: the plate changes tone (key floods to black with bronze lettering), the brackets brighten and the arrow moves 4px.
- Press: the cuts bite deeper (12 → 20px), the brackets snap out to the corners, and two thin diamonds open from the press point (`ButtonFxView.js`). Off with reduced motion.
- Labels: `button` style (Readex Pro 600, uppercase, 0.08em tracking), 1–3 words, verbs.
- Height `control-height` (52px); inline padding `space-5`.
- Arrow icons carry `data-dir` and flip in RTL.
- Focus: 3px `focus` outline, 3px offset. Never remove it.
- Contrast: dark label on bronze is 8.4:1 (dark theme) and 5.6:1 (light). Never put a white label on bronze.


## FitmentFinder

A make / model / year picker that filters the catalogue to parts that fit the visitor's truck, then marks every ProductCard with a "✓ Fits" chip.

- Place it under the hero on the home page and at the top of every catalogue page.
- Three chamfered selects (`rs-input`, `rs-field-label`) + the key action "Show parts".
- Result line: count in `success` + the full truck name. Store the choice (localStorage) and show it in the navbar as a small chip ("Hilux 2021 ✕").
- Data: a simple JSON list in the site (`fitment.json`: product id → list of {make, model, years}). Unknown truck → "Not listed? Send us your truck on WhatsApp" link.
- Container: `rs-card rs-fasteners` on `surface-raised`.


## Footer

The page footer: logo and one-line description, three link columns, contact, language switch.

- `surface-sunken` with a 1px `border` top edge, then the legal row (privacy, terms of use, terms of sale, legal notice, cookies, accessibility).
- Column titles: `label` style in `accent-text`; links `ink`, hover `accent-text`.
- Logo swaps with the theme (white version on dark, black on light), 44px high.
- Bottom line: copyright and language switch (FR · العربية · EN). Arabic pages flip the columns (`dir="rtl"`).


## Hero

The first screen: a full-bleed photo or muted looping video of a RIVOSHIELD truck outdoors, and on it one chamfered **plate** (outline traced on load, fastener dots at the corners) holding a label, the headline and two buttons. A foot line carries the coordinates of the workshop and a pause button for the video.

- Media: real photo or `<video autoplay muted loop playsinline poster="…">`, 8–15 s, under 4 MB, Moroccan landscape (piste, desert, Atlas). Always with a poster image for slow connections.
- `overlay` veil over the media keeps white text readable. Text is always white here, in both themes.
- Headline: Synth 100, uppercase, tracking 0.02em, clamp(46px, 6.6vw, 104px), max 8 words. Sub-line: Readex Pro 400, one or two sentences.
- Buttons: the key action (bronze, `data-guide-stop`) + `rs-btn--outline rs-btn--on-photo`. The navbar action stays outline so the hero owns the one bronze button.
- Caption tag bottom-left: truck model and place, `label` style.
- Min height 520px desktop, 100svh on phones with the buttons stacked; mobile headline 42 to 44px.
- Video: phone-sized file on phones, `preload="none"` on every clip after the first, paused when off screen.


## Logo

Which logo file to use on which background. The files are in the Logos asset group, taken as vectors from the original drawing (Berlin Sans FB wordmark, 80 × 80 mm mark, chamfer 17.57).

- Dark backgrounds (dark theme, photos with veil): `rivoshield-logo-dark-bg.svg`: white brackets and wordmark, blue plus.
- Light backgrounds (light theme, print): `rivoshield-logo-light-bg.svg`: black brackets and wordmark, blue plus.
- Plus mark is always `brand-blue` #0070BB.
- Mark alone (favicon, social avatar, watermark): `rivoshield-mark-*.svg`.
- Minimum height 28px on screen. Clear space = the plus arm width × 2 on every side.
- Don't stretch, recolour the brackets, add effects, or place on a busy photo without the `overlay` veil.


## Navbar

The sticky top bar: logo, product links, a dark/light theme switch and one outline action (Choose my pickup).

- Height 76px, `surface-raised`, bottom hairline `border`. Sticky on scroll; over a hero it may start transparent and fill in after 80px of scroll.
- Logo: `assets/Logos` dark-bg version (white) in the dark theme, light-bg version (black) in the desert theme; 40px high.
- Links: `button` type style, `ink`; active and hover show a 2px `accent` underline.
- Theme switch toggles `data-theme="dark|light"` on `<html>` and remembers the choice (localStorage). Default: dark, or the visitor's `prefers-color-scheme`.
- Right end: `rs-btn--outline rs-btn--sm` "Choose my pickup".
- Mobile: links collapse into a chamfered menu panel; Quote button stays visible.


## ProcessSteps

Five numbered steps from CAD to truck, joined by a dashed line like a dimension line on a drawing.

- Numbers in Readex Pro 500 (`accent-text`); the last step ("Fitted") is the outcome, drawn with the bronze line.
- Each step: title (Readex Pro 500 20px), one sentence (`small`, `ink-muted`), and a technical tag (`label`, `accent-text`) such as a tolerance, material or lead time.
- Add a real photo per step (screenshot of SolidWorks, laser, welding, finished part, truck) when you have them; place it above the title as a 4:3 chamfered image.
- Mobile: vertical list, the dashed line runs down the left.
- Every number shown must be true; use `TODO-VERIFY` until checked.


## ProductCard

A product or setup card: a chamfered plate (`chamfer-lg`, same angle as the logo brackets) with fastener dots, a render, a fit chip, name, specs and an action.

- Classes: `rs-card rs-fasteners`. Card dots use `border-strong` so they read as bolts, not decoration.
- Media: render or photo on `surface-sunken`, 3:2. Bottom-left chip: `rs-chip--ok` "✓ Fits Hilux 2021" when the visitor's truck is known (see FitmentFinder), else lead time ("Made to order").
- Text: fit line (`label`, `accent-text`) → name (Readex Pro 500, -0.01em) → spec line (`spec`, 2–3 facts separated by `·`) → footer: price (`spec`, `ink`) + small button.
- Featured product: the chamfer outline traced in `accent`.
- Hover: lift 3px. No zoom, no glow.
- Grid: 3 columns desktop, 2 tablet, 1 mobile, gap `space-5`. The consumer provides image + alt text ("Front steel bumper fitted on a Toyota Hilux 2021").


## ProofStrip

A row of four big technical numbers that prove quality: thickness, tolerance, install, origin.

- Number in Synth 100, 72px, `ink`; unit in `accent` at 20px; label below in `label` style, `ink-muted`.
- One chamfered `rs-card rs-fasteners` plate, items split by `border` hairlines. Mobile: 2 × 2 grid.
- Numbers must be real and checkable; no "10,000 happy customers" type claims until true.


## QuoteForm

The quote request: name, WhatsApp number, truck, parts (chip checkboxes) and a message, sent as a prefilled WhatsApp message.

- Fields: `rs-input` (chamfer-sm, `surface-sunken`, 1.5px `border-strong` inset, focus = 2px `focus`), labels `rs-field-label`.
- Parts: checkbox chips (`rs-chip`), checked = `accent-ui` fill + `on-accent-ui` text.
- Submit: the screen's key action (bronze), "+ Send on WhatsApp", opening `https://wa.me/212XXXXXXXXX?text=` with all fields encoded. Optional copy to email via a form service.
- Prefill the truck from FitmentFinder and the parts from the visitor's setup.
- Reassurance line next to the button: response time, no payment now.
- Errors: `danger` text under the field, never colour alone (add an icon or message).


## SectionLabel

The label that opens every section: a bronze plus, a short uppercase label, then a `heading-2` title.

- Class `rs-label` adds the bronze `+` before the text automatically.
- Label: `label` style (Readex Pro 600, 0.14em), `accent-text`. Heading: Synth 100 uppercase, `ink`. Intro: `ink-muted`, max 52 characters per line.
- 1–3 words in the label (`PRODUCTS`, `SPECS`, `FAQ`); the heading carries the message.


## SpecTable

The spec table lists a product's technical facts as label / value rows, values in Readex Pro.

- Inside a `rs-card rs-fasteners` plate, title with `rs-label`; rows split by `border` hairlines.
- Labels Readex Pro `ink-muted`; values `spec` style `ink`, always with units (mm, kg, MAD).
- Highlight at most one row with `brand-tint` (usually the fit row).
- Standard rows: Material, Thickness, Finish, Fits, Weight, Mounting, Lead time, Warranty. Unknown values stay `TODO-VERIFY`; never invent a number.



## NextStep

The guide's floating plate. It names the visitor's next action from what they have done, not from where they are on the page.

| State | Label (FR) | Link |
|---|---|---|
| No pickup chosen | Choisir mon pick-up | `#picker` on home, the configurator elsewhere |
| Pickup chosen, no parts | Voir les pièces pour {pickup} | catalogue filtered by pickup |
| Parts in the configuration | Finaliser ma demande ({n}) | configurator, send step |

- It is the key action (bronze, fasteners). Desktop: bottom inline-end corner with a "Next step" kicker; phone: full-width bar.
- Steps aside while the visitor scrolls down; returns on scroll up or once the page has been still for about 0.7 s.
- Shown once the visitor is past the first screen. Hidden while the hero buttons, the pickup picker, a quote form, the configurator or the footer is in view (each already shows an action). Product pages show only the last state.
- When shown: `inert` off, `html.has-next` sets `scroll-padding-bottom` so focus is never hidden under it.

## Guide rail

A 1px line at the inline-start edge (desktop ≥ 1100px), 56vh tall, with a diamond tick per `data-guide-stop`. The bronze fill follows scroll progress and never goes back. A reached stop lights its tick and the action itself once (laser cut under the button, arrow nudge, staggered bronze top edge on the vehicle grid). Reduced motion: no rail, no nudges.

## LegalPage

Privacy, terms of use, terms of sale, legal notice, cookies, accessibility. Texts in one data file per language.

- Head: `rs-label` "Legal information", Synth title, date line, intro.
- Two columns: sticky numbered table of contents (`border` left rule) and the text (max 72ch), sections numbered in `accent-text`, separated by hairlines.
- Owner-only facts (RC, ICE, address, CNDP number) are written `[[...]]` and render as a bronze-tinted "À compléter" mark, never invented.
- Bottom: links to the other legal pages, current one in `accent-text`.
