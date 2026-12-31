Always read HANDOFF.md before starting work.

# RIVOSHIELD website: project rules

RIVOSHIELD is a workshop in Ben Guerir, Morocco, that designs pickup accessories in SolidWorks
and builds them in steel (bed racks, bumpers, hard-top canopies, rack accessories). This repo is
its website, live at https://rivoshield.com: catalogue, truck configurator, orders with live
tracking, customer accounts and an owner admin page, in French, English and Arabic.

- `README.md`: features, architecture and the folder map, plus how to edit and publish.
- `DESIGN.md`: concept, palette, type, motion and standards. Read it before any visual change.
- `docs/ADMIN-SETUP.md`, `docs/SIGN-IN-SETUP.md`: Firebase setup the owner follows.
- `tests/`: `npm test` (pages, order, admin, contrast, HTML) and `npm run rules` (Firestore rules).
- `docs/design-rivoshield/`: the brand design-system skill (zipped next to it). Keep it in step
  with `DESIGN.md` when tokens, fonts or components change.

## Stack

- Vanilla ES modules in the browser, MVC (`assets/js/models`, `views`, `controllers`), no
  framework and no runtime dependencies. Plain CSS in three layers: `tokens.css` →
  `components.css` → `site.css`.
- `tools/build.mjs` (Node 18+) renders every page in three languages from the same templates the
  browser uses (`assets/js/views/templates/`), plus `sitemap.xml`.
- GitHub Pages serves `main`. The `sync-products` workflow runs `tools/sync-cloud.mjs` and the
  build every hour and commits only real changes.
- Firebase on the free Spark plan: Auth and Firestore (`orders`, `admins/{uid}`, `products`,
  `photos`, `stats`, `live`). Security lives in `firestore.rules`.
- jsPDF (vendored) for the quote PDF.

## Generated files

Every `.html` page, `en/`, `ar/`, `products/`, `vehicles/`, `admin/` and `sitemap.xml` is build
output. Change the source (templates, `i18n/*.js`, `data/*.js`, `config.js`), then run
`node tools/build.mjs` and commit source and output together. When a merge conflicts only in
generated pages, take either side and rebuild.

## Languages

- French is the default at the root; English under `/en/`, Arabic under `/ar/` (right to left).
- Site texts live in `assets/js/i18n/{fr,en,ar}.js`, admin texts in `assets/js/i18n/admin.js`.
  Every new string gets all three languages in the same change.
- Text the customer reads (WhatsApp messages, order history notes, their tracking link) follows
  the order's language, `order.lang`.
- Use logical CSS properties (`inline-start`, `inset-inline`) so RTL works without overrides.

## Coding style

- Small modules with a short doc comment at the top saying what the file is for; comments explain
  why, in one line.
- Escape every value put into HTML with `esc()`; render with template strings.
- Design tokens by name (`var(--surface)`), never raw hex in components. 45° chamfers via
  clip-path; `border-radius` stays at zero, except the header's icon buttons, which are round (owner's choice).
- Bronze marks exactly one thing per screen: the next action.
- Animate `transform`, `opacity` and `clip-path` only, and give every motion a
  `prefers-reduced-motion` path.
- Target WCAG 2.2 AA: contrast 4.5:1 for text and 3:1 for controls, visible focus, 44 px touch
  targets, real buttons and links.

## Copy

- Concrete and technical: millimetres, kilograms, steel grade, the truck model, Morocco,
  WhatsApp.
- Plain words and full sentences. Commas, colons or a new sentence in place of em and en dashes.
- Facts only. A price, weight, review or legal detail nobody has confirmed is written
  "À compléter" (or `TODO-VERIFY` in code) and listed for the owner.

## Privacy and money

- Free tools and free tiers only.
- Keep the owner's email and personal details out of every committed file and outside request.
  Admin access is the Firestore document `admins/{uid}`, never an email check.
- Secrets stay out of the repo. The Firebase web config in `config.js` is public by design;
  `firestore.rules` protects the data.

## Git and publishing

- Work on the session's `claude/…` branch, commit there and push it.
- Push to `main` only after the owner says yes for that change, every time; a yes covers only
  the change it was given for. Publishing to `main` is publishing the live site.
- Open pull requests only on request. The RIVOPRINT repo is a separate project: leave it alone.
- Before telling the owner something works, check it: a browser run (Playwright with Chromium is
  available) and, after a push to `main`, the live site.
