# Handoff

Last updated: 2026-12-31. Update this file at the end of every work session.

## Goal

A fast, trustworthy, three-language site (FR / EN / AR) where a Moroccan pickup owner sees what
fits their truck, builds a setup, orders it and follows the order, and where the owner runs
orders, products and stats from one admin page, on free tools only.

## Done so far

Everything below is live on `main` (rivoshield.com) and on the work branch.

- **Redesign** ("Noir & bronze"): Synth display type, Readex Pro text, Reem Kufi Arabic
  headings, guided motion that leads to the next action, dark and light themes.
- **Legal pages** in three languages: privacy, terms of use, terms of sale, legal notice,
  cookies, accessibility. Business and legal fields still read "À compléter".
- **Orders**: send from the configurator, live price check at submit, tracking page per order
  (`/order.html?id=…`), quote accept and cancel by the customer, quote PDF (jsPDF).
- **Admin page** at `/admin/`, `/en/admin/`, `/ar/admin/`: orders (prices, stages, message to the
  customer, WhatsApp, PDF), products (price, status, texts, photos, hide, add), stats (live
  visitors, today, week, month, 30-day chart). Entry from the account menu,
  "Administration (atelier)", shown only to admins. "Copier l'UID" button on the
  not-an-admin screen.
- **Firebase**: `firestore.rules` published by the owner; owner is admin via `admins/{uid}`.
- **Hourly product sync**: the GitHub Action copies admin product edits into the static pages.
- **Buttons** redesigned from the owner's sketch (cut corners, inner brackets, geometric press).
- **Review fixes**: next-step hint never covers content, phone builder folds to the chosen
  truck, footer folds on phones, phone toasts at the top.

- **Speed, products and header** (published 2026-12-31):
  - Speed: scripts are preloaded after the styles, the background draws only what is visible at
    30 frames a second, off-screen animations pause, the hero loads one clip at a time.
  - Only the modular luggage rack and "Custom order" (still `request`, in the order form but not
    in the configurator steps; the owner was asked whether to keep it) can be ordered. Bumpers, canopy and accessories read "Coming
    soon" and are left out of the configurator and the order form.
  - Admin: every photo of a product is shown, with put first, remove and add; every product can be
    deleted, and built-in ones restored from "Deleted products". An incoming order no longer wipes
    a product form being edited.
  - Header: round icon buttons, even spacing, no overflow from 320 px up in the three languages.
  - Traffic: the live-visitor signal is sent at most once per 4 minutes per visit.

- **Mega menu** (published 2026-12-31): the bar and the panel are solid
  while the menu is open (`is-menu-open`), so its text is readable over the video.
- **Order tracking** (published 2026-12-31): steps are diamonds in the logo blue
  (owner's choice, the one use of blue in the UI); shorter WhatsApp button text that fits.
- **Hero clips** (new set of 17 on the work branch, waiting for the owner's yes): the owner wants
  snow, green nature, high mountains, sand dunes and camping with off-road trucks. No dry rocky
  places, ordinary cars, small tyres, quads or motorcycles. Sources and licences are in README.
  At least three of the 30 clips on `main` are "Mixkit Restricted" (personal use only: 14822,
  49336, 14801), so publish the new set soon. YouTube videos cannot be reused without the
  author's permission; Pexels and Pixabay block this environment, the owner can send clips.

## Decisions (and why)

- **A product is orderable unless its status is `soon`** (`canOrder` in `data/products.js`): one
  rule for the configurator, the order form and the product pages.
- **Deleting a built-in product stores a marker in Firestore** (`hidden` and `deleted`), because
  its data is in the code; products added in the admin are erased with their photos.
- **Hero limited to 5 clips per visit**: less data on phones.

- **Static pages built by `tools/build.mjs`, no framework**: fast on phones, good for Google,
  free hosting on GitHub Pages, nothing to keep updated.
- **Firebase Spark (free)**: auth and live data with no server. Photos are stored inside
  Firestore (WebP, resized in the browser), because Cloud Storage needs a paid plan.
- **Admin access by `admins/{uid}` document**, not by email: no personal data in the code, and
  the rules enforce it server-side.
- **Admin edits reach the static pages through the hourly sync**: pages stay static for speed
  and SEO, while prices and availability apply to orders at once.
- **CSS/JS cache tag is a hash of the file contents** (not the build time): a rebuild without
  code changes writes identical pages, so the hourly sync commits only real changes.
- **Customer-facing text follows the order's language**: the customer reads it, whatever
  language the admin uses.
- **No invented facts**: unknown prices, weights and legal details stay "À compléter" until the
  owner gives them.

## Current step

"Speed, products and header" was published on 2026-12-31 with the owner's yes. Nothing is in
progress. The work branch and `main` hold the same code. `firestore.rules` did not change, so nothing to publish in Firebase.

## Next steps

1. Owner: place one test order from the configurator, move it through the stages in the admin,
   check the tracking page, then cancel it.
2. Owner: give the missing business and legal details ("À compléter" in
   `assets/js/data/legal.js` and `assets/js/config.js`); a lawyer should review the legal pages.
3. Owner: real product and install photos, and the final hero video.
4. Phone performance: check scrolling on a real mid-range phone; it was only measured in a lab.
5. Watch Firestore usage weekly (Spark: 20 000 writes a day, shared by visit counters and
   orders; estimated room for about 3 000 visits of 5 pages a day, not load-tested). Past the
   limit, new orders are refused until the next day. If it gets close, set `stats: false` in `assets/js/config.js` or move to Blaze.

## Known issues

None open. The earlier list (stale references in `DESIGN.md` and `README.md`, unused redirect code
in the build, French-only product names in the admin, tests missing from the repo) is fixed.

## How to run/test

```bash
node tools/build.mjs
```
Rebuilds every page; expect "Built 151 pages and sitemap.xml". Run it after any source change.

```bash
python3 -m http.server 8080
```
Serves the site at http://localhost:8080.

```bash
cd tests && npm install && npm test
```
Pages in three languages, a full order, the admin product form, contrast and HTML validity, side by
side in about 30 seconds. Run it before every push to `main`.

```bash
cd tests && npm run rules
```
Tests `firestore.rules` in the local emulator (Java). Run it after any change to the rules.

- On localhost the site uses a fake database in the browser: any signed-in account is admin and
  orders stay in that browser. Add `?cloud=firebase` to the address to use the real project.
- Browser checks: Playwright with Chromium is installed in the cloud environment
  (`require('playwright')`). Check FR, `/en/` and `/ar/` (RTL), both themes, a 390 px phone and
  desktop, and the browser console for errors.
- After a push to `main`, wait for GitHub Pages (about 1 minute) and check the live page; owners
  may need Ctrl+Shift+R to skip the cache.
- Product sync by hand: `node tools/sync-cloud.mjs && node tools/build.mjs`, or GitHub → Actions
  → "Sync products from admin" → Run workflow.
