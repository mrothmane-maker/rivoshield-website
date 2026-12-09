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
