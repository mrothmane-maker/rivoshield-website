# RIVOSHIELD components

Each component has a guideline below and an HTML snippet in `assets/snippets/<Name>.html`. Snippets expect `assets/tokens.css` and `assets/components.css` to be loaded on the page.

## Button

Buttons are chamfered steel plates: all four corners cut at 45° (`chamfer-md`) with four fastener dots near the corners, like a bolted plate.

Classes (in `bundle.css`): `rs-btn` + `rs-fasteners`, plus one modifier.

| Variant | Class | Fill | Use |
|---|---|---|---|
| Primary | `rs-btn` | `brown-ui` | Normal actions: Browse setups, Add to setup, See product |
| Special | `rs-btn--blue` | `brand-blue` #0070BB | The ONE action that must attract: Request a quote, Build my setup, a limited offer. Max one per screen. |
| Outline | `rs-btn--outline` | `border-strong` frame on `surface` | Secondary actions next to a primary. Add `rs-btn--on-photo` over a hero image. |
| Small | `rs-btn--sm` | any of the above | Cards, filters (`chamfer-sm`, 40px high). |

- Labels: `button` style (Readex Pro 600, uppercase, 0.08em tracking), 1–3 words, verbs.
- Height `control-height` (52px); inline padding `space-5`.
- Fastener dots: `on-brand` white on filled buttons, `fastener` (white on dark, ink on sand) on outline.
- Focus: 3px `blue-text` outline, 3px offset. Never remove it.
- Brown note: `brand-brown` #967969 is the theme colour; the button fill is `brown-ui` (#7F6252), one step deeper, so white labels stay readable (4.5:1).


## FitmentFinder

A make / model / year picker that filters the catalogue to parts that fit the visitor's truck, then marks every ProductCard with a "✓ Fits" chip.

- Place it under the hero on the home page and at the top of every catalogue page.
- Three chamfered selects (`rs-input`, `rs-field-label`) + primary brown button "Show parts".
- Result line: count in `success` + the full truck name. Store the choice (localStorage) and show it in the navbar as a small chip ("Hilux 2021 ✕").
- Data: a simple JSON list in the site (`fitment.json`: product id → list of {make, model, years}). Unknown truck → "Not listed? Send us your truck on WhatsApp" link.
- Container: `rs-card rs-fasteners` on `surface-raised`.


## Footer

The page footer: logo and one-line description, three link columns, contact, language switch.

- `surface-sunken` with a 3px `brand-brown` top edge.
- Column titles: `label` style in `accent-text`; links `ink`, hover `accent-text`.
- Logo swaps with the theme (white version on dark, black on sand), 44px high.
- Bottom line: copyright and language switch (FR · العربية · EN). Arabic pages flip the columns (`dir="rtl"`).


## Hero

The first screen: a full-bleed photo or muted looping video of a RIVOSHIELD truck outdoors, and on it one chamfered **plate** (outline traced on load, fastener dots at the corners) holding a label, the headline and two buttons. A foot line carries the coordinates of the workshop and a pause button for the video.

- Media: real photo or `<video autoplay muted loop playsinline poster="…">`, 8–15 s, under 4 MB, Moroccan landscape (piste, desert, Atlas). Always with a poster image for slow connections.
- `overlay` veil over the media keeps white text readable. Text is always white here, in both themes.
- Headline: `display-hero` (Outfit 800), sentence case, max 8 words. Sub-line: Readex Pro 400, one or two sentences.
- Buttons: primary brown `rs-btn` + `rs-btn--outline rs-btn--on-photo`. Keep blue for the navbar Quote button so there's only one blue per screen.
- Caption tag bottom-left: truck model and place, `label` style.
- Min height 520px desktop, 100svh on phones with the buttons stacked; mobile headline 42 to 44px.
- Video: phone-sized file on phones, `preload="none"` on every clip after the first, paused when off screen.


## Logo

Which logo file to use on which background. The files are in the Logos asset group, taken as vectors from the original drawing (Berlin Sans FB wordmark, 80 × 80 mm mark, chamfer 17.57).

- Dark backgrounds (dark theme, photos with veil): `rivoshield-logo-dark-bg.svg`: white brackets and wordmark, blue plus.
- Light backgrounds (desert theme, print): `rivoshield-logo-light-bg.svg`: black brackets and wordmark, blue plus.
- Plus mark is always `brand-blue` #0070BB.
- Mark alone (favicon, social avatar, watermark): `rivoshield-mark-*.svg`.
- Minimum height 28px on screen. Clear space = the plus arm width × 2 on every side.
- Don't stretch, recolour the brackets brown, add effects, or place on a busy photo without the `overlay` veil.


## Navbar

The sticky top bar: logo, product links, a dark/light theme switch and the one blue Quote button.

- Height 76px, `surface-raised`, bottom hairline `border`. Sticky on scroll; over a hero it may start transparent and fill in after 80px of scroll.
- Logo: `assets/Logos` dark-bg version (white) in the dark theme, light-bg version (black) in the desert theme; 40px high.
- Links: `button` type style, `ink`; active and hover show a 2px `brand-brown` underline.
- Theme switch toggles `data-theme="dark|light"` on `<html>` and remembers the choice (localStorage). Default: dark, or the visitor's `prefers-color-scheme`.
- Right end: `rs-btn--blue rs-btn--sm` "+ Quote" (it counts as the screen's one blue button).
- Mobile: links collapse into a chamfered menu panel; Quote button stays visible.


## ProcessSteps

Five numbered steps from CAD to truck, joined by a dashed line like a dimension line on a drawing.

- Numbers in small chamfered plates (`rs-chamfer`, `brown-ui`, Outfit 800); the last step ("Fitted") is blue: the outcome.
- Each step: title (Outfit 700 20px), one sentence (`small`, `ink-muted`), and a technical tag (`label`, `accent-text`) such as a tolerance, material or lead time.
- Add a real photo per step (screenshot of SolidWorks, laser, welding, finished part, truck) when you have them; place it above the title as a 4:3 chamfered image.
- Mobile: vertical list, the dashed line runs down the left.
- Every number shown must be true; use `TODO-VERIFY` until checked.


## ProductCard

A product or setup card: a chamfered plate (`chamfer-lg`, same angle as the logo brackets) with fastener dots, a render, a fit chip, name, specs and an action.

- Classes: `rs-card rs-fasteners`. Card dots use `border-strong` so they read as bolts, not decoration.
- Media: render or photo on `surface-sunken`, 3:2. Bottom-left chip: `rs-chip--ok` "✓ Fits Hilux 2021" when the visitor's truck is known (see FitmentFinder), else lead time ("Made to order").
- Text: fit line (`label`, `accent-text`) → name (`heading-3`, Outfit 800) → spec line (`spec`, 2–3 facts separated by `·`) → footer: price (`spec`, `ink`) + small button.
- Featured product: 2px inset `brand-brown` frame.
- Hover: lift 3px. No zoom, no glow.
- Grid: 3 columns desktop, 2 tablet, 1 mobile, gap `space-5`. The consumer provides image + alt text ("Front steel bumper fitted on a Toyota Hilux 2021").


## ProofStrip

A row of four big technical numbers that prove quality: thickness, tolerance, install, origin.

- `stat` style (Outfit 800, 44px) in `ink`, unit in `brand-brown` at 20px; label below in `label` style, `ink-muted`.
- One chamfered `rs-card rs-fasteners` plate, items split by `border` hairlines. Mobile: 2 × 2 grid.
- Numbers must be real and checkable; no "10,000 happy customers" type claims until true.


## QuoteForm

The quote request: name, WhatsApp number, truck, parts (chip checkboxes) and a message, sent as a prefilled WhatsApp message.

- Fields: `rs-input` (chamfer-sm, `surface-sunken`, 1.5px `border-strong` inset, focus = 2px `blue-text`), labels `rs-field-label`.
- Parts: checkbox chips (`rs-chip`), checked = `brown-ui` fill + white text.
- Submit: the screen's one blue button, "+ Send on WhatsApp", opening `https://wa.me/212XXXXXXXXX?text=` with all fields encoded. Optional copy to email via a form service.
- Prefill the truck from FitmentFinder and the parts from the visitor's setup.
- Reassurance line next to the button: response time, no payment now.
- Errors: `danger` text under the field, never colour alone (add an icon or message).


## SectionLabel

The label that opens every section: a blue plus, a short uppercase label, then a `heading-2` title.

- Class `rs-label` adds the blue `+` before the text automatically.
- Label: `label` style (Readex Pro 600, 0.14em), `accent-text` brown. Heading: Outfit 800, `ink`. Intro: `ink-muted`, max 52 characters per line.
- 1–3 words in the label (`PRODUCTS`, `SPECS`, `FAQ`); the heading carries the message.


## SpecTable

The spec table lists a product's technical facts as label / value rows, values in Readex Pro.

- Inside a `rs-card rs-fasteners` plate, title with `rs-label`; rows split by `border` hairlines.
- Labels Readex Pro `ink-muted`; values `spec` style `ink`, always with units (mm, kg, MAD).
- Highlight at most one row with `brand-tint` (usually the fit row).
- Standard rows: Material, Thickness, Finish, Fits, Weight, Mounting, Lead time, Warranty. Unknown values stay `TODO-VERIFY`; never invent a number.

