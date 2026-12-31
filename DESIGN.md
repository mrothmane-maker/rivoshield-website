# RIVOSHIELD: design system and concept

Source of truth for the redesign (December 2026). The brand rules live in the
`design-rivoshield` skill (`docs/design-rivoshield/` in this repo); this file records the
concept and the decisions built on top of them.

## Brief

- **Subject:** RIVOSHIELD, a workshop in Ben Guerir, Morocco, that designs pickup accessories
  in SolidWorks and builds them in steel: modular bed racks, front and rear bumpers, hard-top
  canopies, rack accessories.
- **Audience:** pickup owners in Morocco (Toyota Hilux, Ford Ranger, Isuzu D-Max, Mitsubishi
  L200, Land Cruiser 79…), mostly on phones, French first, then Arabic and English.
- **Job of the site:** show what fits their truck, prove it is real steel made here, and get a
  quote request on WhatsApp.
- **Theatre, scaled to the brief:** a product business. No loader, no WebGL. Craft goes into
  type, plates, the cut motion and the one signature moment.

## Concepts (three territories)

| | A. Du plan à la tôle (material and process) | B. Le relevé de piste (place) | C. Tout est boulonné (formal system) |
|---|---|---|---|
| Idea | Every part starts as a SolidWorks drawing and is cut out of steel plate in front of you: outlines are traced by a laser line, then the plate fills in. | The page is a survey of a Moroccan piste: scrolling drives along the road and a kilometre marker counts the distance; sections are stages. | One rule: nothing is placed, everything is bolted on. Elements arrive and four fastener dots tighten them. |
| Anchor | Designed in SolidWorks, laser-cut and welded in Ben Guerir (true, in every product text) | Moroccan pistes and the red-and-white kilometre markers on Moroccan roads | The fastener dots already on every button and card |
| Layout rule | Plates on a drawing sheet: dashed construction lines, dimension lines with real mm, a title block in the footer | A long road with stage markers in the margin | Grid of plates with visible bolt positions |
| Motion verb | cut, then settle: a line traces the chamfered outline, the plate fills, the bolts snap | drive: things pass by at road speed | bolt: drop, then four dots turn tight |
| Signature | The cut: on arrival each product plate is traced by a laser line along its 45° chamfers, the photo is revealed inside the cut, the dots snap in. The same trace answers every hover. | Scroll drives the wireframe road; the marker ticks from PK 0 | Builder: parts drop onto the truck and bolt in |
| Screenshot | A product plate half cut, the laser head on a chamfer, the dimension line reading the real thickness | The road vanishing into the wireframe Atlas with the marker | The truck with a rack bolting on |
| Scores O / F / Fe / P | 4 / 5 / 4 / 2 | 4 / 4 / 4 / 3 | 3 / 4 / 4 / 3 |

**Pick A, "Du plan à la tôle".** It is the brand's own sentence ("laser-cut, bolted,
engineered"), it survives to every page (cards, buttons, spec tables, footer title block, 404),
and it gives every hover the same non-colour answer.

Taken from B for details: the background stays the wireframe terrain and road, now read as the
**drawing of the piste** (a CAD wireframe of where the parts go). The 404 is a kilometre marker
reading "PK ???". From C: the fastener dots snap in at the end of every cut.

## Concept card (v2, luxury direction, December 2026)

The owner asked for a luxury, big-company look, new colours, the Synth geometric face, and
motion that guides the customer to the next action instead of decorating. The concept stays
"Du plan à la tôle" (both blind critics read it back correctly); what changes is the finish
and the job of the motion.

```
Idea:        Every RIVOSHIELD part is drawn, then cut from steel; one cut line leads you from
             the drawing to your own truck and to the order.
Metaphor:    the laser's path on a dark steel sheet: one bronze line, never interrupted
Signature:   "le tracé": a single bronze line starts at the hero headline, runs down the page
             and stops at each section's one action (choose the pickup, see the parts, order);
             the action it reaches lights up. Same line answers every primary hover.
Emotion:     quiet, expensive, exact: a dark showroom with one warm light that shows the way
Motion verb: trace, then rest (the line moves at constant speed and stops on an action)
Screenshot:  the hero in Synth Thin over the night drive, the bronze line leaving the
             headline and arriving at "Choisir mon pick-up"
```

## Driver

One driver, `GuideDriver`: page scroll progress feeds the bronze guide line (scaleY of a
fixed-width line in the content margin), and each section's `[data-guide-stop]` element gets
`is-reached` when the line arrives, which lights that action (bronze outline trace + arrow
step). The next action is chosen from state, not from position alone:

| State | Next action everywhere (phone bar, header chip, hero CTA) |
|---|---|
| no pickup chosen | Choisir mon pick-up |
| pickup chosen, no parts | Voir les pièces pour {pickup} |
| parts in the configuration | Commander ({n} pièces) |

Idle: the background drawing of the piste keeps rolling slowly (GSAP ticker, paused off
screen and under reduced motion). The plate cut ("CutDriver") stays for product plates.

## Palette ("Noir & bronze")

Research note: black and white palettes read as unique and authentic in luxury advertising
(Atlantis Press study via CXL); a single metallic accent kept near 10% of the surface guides
attention to actions without looking cheap. Contrast is measured, not assumed
(`tests/contrast.mjs`, WCAG 2.2 AA: text 4.5:1, controls 3:1).

| Role | Dark "Nuit" (default) | Light "Porcelaine" |
|---|---|---|
| Ground | `#0B0C0E` | `#F1F1EF` |
| Raised plate | `#15171A` | `#FFFFFF` |
| Sunken | `#070809` | `#E6E5E1` |
| Ink | `#F4F3F0` (17.6:1) | `#0E0F11` (17.0:1) |
| Muted ink | `#A2A6AD` (8.0:1) | `#54575D` (6.4:1) |
| Line / strong | `#26292E` / `#5F646C` (3.2:1) | `#D6D4CE` / `#8E8B84` (3.0:1) |
| Bronze accent (key action fill, guide line) | `#C9A46A`, label `#0B0C0E` (8.4:1) | `#A8834C`, label `#0B0C0E` (5.6:1) |
| Bronze text | `#D2AF78` (9.5:1) | `#775A2D` (5.7:1) |
| Brand blue | `#0070BB`: the logo plus and, by the owner's choice, the order tracking diamonds | same |

Bronze marks exactly one thing per screen: the next action. Everything else is ink on ground.
No gradients except the photo veil, no glow, no border-radius (one exception, asked by the owner: the header's icon buttons are round).

## Type

- **Synth** (Taras Pasternak, Pasternak Fonts, 1001Fonts FFC licence: commercial and web
  embedding allowed, converted to woff2 unmodified, not subset, licence file kept next to
  it): Thin only, so it is display only, 40 px and up, uppercase, tracking 0.02em, leading
  0.95. Its chamfered single-line letters are the laser line in type.
- **Readex Pro** (text, UI, every Arabic line): 300 for large leads, 400 body, 500 / 600 UI.
  Labels uppercase, 0.14em tracking, 12 to 13 px. Body 16 to 18 px, leading 1.6.
- Arabic headlines use Readex Pro 300 at the same sizes (Synth has no Arabic).

## Shape

Plates keep the 45° chamfer (it matches Synth's corners). Fastener dots are now reserved for
the bronze key action and the hero plate: fewer details, more expensive.

## Motion language

- Eases: `--ease-cut` for the guide and traces, `--ease-settle` for landing.
- The guide line moves with scroll but never jumps back past a reached stop.
- Primary hover: the bronze line traces along the bottom edge, the arrow steps 4 px.
- Page transition: 45° wipe in ground colour (View Transitions). Reduced motion: none.
- Reduced motion: the guide line is drawn full length, every stop already lit, nothing moves.

## Wireframes

```
HOME (desktop)
+------------------------------------------------------------------+
| logo  nav nav nav nav   search      [truck chip] wa  acct  bag    |
|                                                                  |
|        /--------------------------------------------\           |
|        | + label                                     |  video    |
|        |   Dessiné sur votre pick-up,                |  behind   |
|        |   découpé dans l'acier                      |           |
|        |   sub                [brown CTA] [outline]  |           |
|        \--------------------------------------------/           |
| 32.24° N · 7.95° W  Ben Guerir                         [pause]   |
+------------------------------------------------------------------+
| PICKER   vehicle cards row (scroll on phone)   | preview plate    |
| PRODUCTS  filter chips / 3-col plate grid                        |
| PROCESS  sticky drawing (cutline, %)  |  5 numbered steps        |
|          proof strip (4 measured facts)                          |
| GALLERY  horizontal strip of real photos                         |
| FAQ      2 columns: title left, accordion right                  |
| QUOTE    form plate left, WhatsApp blue button + contact right   |
| FOOTER   4 columns, 44 px targets                                |
+------------------------------------------------------------------+

PHONE header:  logo ............ [truck chip] [wa] [menu]
PRODUCT page:  gallery > title, fit question, blue WhatsApp quote > 3D stage > specs
404:           kilometre marker "PK ???" + two ways back
```

## Genericness test

- v2: black and gold is the default "luxury" answer. Here the bronze is not decoration: it is
  only ever the laser line and the next action, and the display face is a single-stroke
  chamfered line, so the accent and the type are the same object.

- A centred hero over video is the default answer; it stays only because it is drawn as a
  cut plate with fasteners and coordinates, which is RIVOSHIELD's own drawing sheet.
- Fade-up on every section was replaced by the cut: plates trace their outline instead.
- The earlier display font (Paytone One) read as a generic rounded sports face; Outfit at
  800 with tight tracking reads closer to the logo's geometric letters.

## Legal pages and standards (December 2026)

- Six pages in FR/EN/AR, texts in `assets/js/data/legal.js`, paths in `legal-index.js` (small,
  the only part loaded in the browser): privacy (law 09-08, CNDP), terms of use, terms of sale
  (law 31-08: 7-day withdrawal, made-to-measure exception of article 38), legal notice, cookies
  (no consent banner: the site stores only what it needs, no analytics, no ads), accessibility
  (WCAG 2.2 AA, partially conformant, known limits listed).
- Facts only the owner can give are written `[[...]]` and render as a marked "À compléter".
  TODO-VERIFY: a Moroccan lawyer should read the pages before they are relied on.
- Layout: sticky numbered contents, hairline sections numbered in bronze, links to the other
  legal pages, legal row in every footer.
- Checks: html-validate 0 errors on all pages; axe (wcag2a/aa, 21a/aa, 22aa, best-practice) clean
  in both themes; `scroll-padding-top` and `has-next` bottom padding keep focus visible.
- Synth licence: embedding on the site is allowed; the design-system zip does not ship the font
  file (no redistribution as a download) and loads it from rivoshield.com instead.
