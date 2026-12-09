# RIVOSHIELD: design system and concept

Source of truth for the redesign (December 2026). The brand rules live in the
`design-rivoshield` skill (`brand/design-rivoshield/` in this repo); this file records the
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

## Concept card

```
Idea:        Every RIVOSHIELD part is drawn, then cut from steel plate; the site does the same in front of you.
Metaphor:    a SolidWorks drawing sheet on the workshop bench, and the laser cutter
Signature:   "the cut": a laser line traces a plate's 45° chamfered outline, the content appears
             inside the cut, the four fastener dots snap in (product plates, hero plate, buttons)
Emotion:     precise, physical, local: real steel made in Morocco, measured in millimetres
Motion verb: cut, then settle (a line traces at constant speed, the plate settles with a short ease, bolts snap)
Screenshot:  the hero: the headline on a plate whose outline is being cut, the wireframe Atlas
             behind, a dimension line reading "3,0 mm"
```

## Driver

One driver module, `CutDriver`: a single progress value per plate (0 to 1) feeds the outline
trace (stroke-dashoffset on an SVG path of the chamfered outline), the content reveal
(clip-path inset following the trace) and the fastener snap (dots scale in at 0.9 to 1).
Scroll drives it on entry (ScrollTrigger, once); hover replays the trace on the outline only.
Idle: the background wireframe road keeps rolling on the GSAP ticker (paused when the tab is
hidden or the canvas is off screen, off under reduced motion). That is the concept at rest:
the drawing of the piste keeps being drawn.

The process section has its own driver: one scroll progress (monotonic, a cut cannot be
undone) feeds the cutline stroke, the laser head position, the drilled holes, the percentage
readout and the active process step, so all five always agree.

## Palette

| Role | Dark "Workshop" (default) | Light "Desert" |
|---|---|---|
| Ground | `#14110F` | `#F3EDE4` |
| Raised plate | `#1E1A17` | `#FFFFFF` |
| Ink | `#FFFFFF` | `#1A1512` |
| Muted ink | `#BDB3AB` | `#5E534B` |
| Line | `#332C27` / strong `#6B5F57` | `#D8CDBF` / strong `#8C7F73` |
| Brand (theme) | `#967969` | `#967969` |
| Brown button fill | `#7F6252` (white label, 5.6:1) | same |
| Laser line | `#F1DCCD` | `#7F6252` |
| Spanish blue | `#0070BB`: one special button per screen and the logo plus only | same |

No gradients, no glow, no border-radius. Text contrast is 4.5:1 or more in both themes.

## Type

- **Outfit** (display): weights 600 and 800 used. Titles in sentence case, tracking -0.03em
  at hero size, -0.02em at section size. Hero `clamp(42px, 6.4vw, 92px)`, leading 0.98.
- **Readex Pro** (text, UI and Arabic, one variable file per script): 400 body, 500 and 600
  for UI labels. Labels are uppercase with 0.12 to 0.14em tracking. Body 16 to 18 px, leading 1.55.
- Self-hosted woff2 in `assets/fonts/`, `font-display: swap`, the display face preloaded.
  Arabic preloads the Arabic subset of Readex Pro instead.

## Grid and rhythm

12 columns, 1240 px container, 24 px gutter (16 px on phones). Everything starts on the
container edge; the hero plate is centred because it is the drawing sheet. Section padding
alternates 120 / 96 px (64 / 56 on phones) so the page does not beat evenly.

## Shape

One rule: every surface is a laser-cut plate. Four corners cut at 45° (`--chamfer-sm` 6 px,
`--chamfer-md` 10 px, `--chamfer-lg` 18 px), fastener dots on buttons and cards.

## Motion language

- Eases: `--ease-cut` `cubic-bezier(.65,0,.15,1)` for traces and wipes,
  `--ease-settle` `cubic-bezier(.2,.8,.2,1)` for things landing.
- Durations: buttons 0.25 s, plate trace 0.9 s, hero trace 1.3 s, page wipe 0.45 s.
- Hover on a primary button: a laser line runs along the bottom edge and the arrow moves 4 px.
  Hover on a plate: the outline is traced again. Links: the underline is cut from left to right.
- Page transition: a 45° wipe (cross-document View Transitions); the header holds still.
- One clock: GSAP ticker, Lenis on fine pointers only, ScrollTrigger the only scroll reader.
  The background canvas runs on the same clock.
- Reduced motion: no smooth scroll, no scrub, no traces, the canvas draws one still frame,
  all content visible. If the motion module fails to load, `js-off` shows everything; a CSS
  failsafe reveals pending items after 4 s regardless.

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

- A centred hero over video is the default answer; it stays only because it is drawn as a
  cut plate with fasteners and coordinates, which is RIVOSHIELD's own drawing sheet.
- Fade-up on every section was replaced by the cut: plates trace their outline instead.
- The earlier display font (Paytone One) read as a generic rounded sports face; Outfit at
  800 with tight tracking reads closer to the logo's geometric letters.
