# Handoff

Last updated: 2026-12-20. Update this file at the end of every work session.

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

## Decisions (and why)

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

The owner has finished admin setup (step 3 of `docs/ADMIN-SETUP.md`) and can open the admin page
in all three languages. Nothing is in progress. The work branch and `main` hold the same code,
except AGENTS.md, CLAUDE.md and this file, which are on the work branch only.

## Next steps

1. Owner: place one test order from the configurator, move it through the stages in the admin,
   check the tracking page, then cancel it.
2. Owner: give the missing business and legal details ("À compléter" in
   `assets/js/data/legal.js` and `assets/js/config.js`); a lawyer should review the legal pages.
3. Owner: real product and install photos, and the final hero video.
4. Phone performance: scroll smoothness (fps) on mid-range phones was not worked on.
5. Watch Firestore usage weekly (Spark: 20 000 writes a day, shared by visit counters and
   orders). If it gets close, set `stats: false` in `assets/js/config.js` or move to Blaze.

## Known issues

- `DESIGN.md` points to `brand/design-rivoshield/` (the skill is in `docs/design-rivoshield/`) and
  to a `contrast.py` that is not in the repo.
- `README.md` "Google sign-in" section predates the Firebase setup and reads as if sign-in were
  not active yet.
- `tools/build.mjs` still has the `onlyLang` redirect code; no page uses it since the admin page
  became trilingual. Harmless.
- Product names in the admin require French (it builds the page address).
- Test scripts used so far (Firestore rules emulator tests, Playwright checks, html-validate
  config) lived in a temporary folder and are not in the repo.

## How to run/test

```bash
node tools/build.mjs
```
Rebuilds every page; expect "Built 151 pages and sitemap.xml". Run it after any source change.

```bash
python3 -m http.server 8080
```
Serves the site at http://localhost:8080.

- On localhost the site uses a fake database in the browser: any signed-in account is admin and
  orders stay in that browser. Add `?cloud=firebase` to the address to use the real project.
- Browser checks: Playwright with Chromium is installed in the cloud environment
  (`require('playwright')`). Check FR, `/en/` and `/ar/` (RTL), both themes, a 390 px phone and
  desktop, and the browser console for errors.
- After a push to `main`, wait for GitHub Pages (about 1 minute) and check the live page; owners
  may need Ctrl+Shift+R to skip the cache.
- Product sync by hand: `node tools/sync-cloud.mjs && node tools/build.mjs`, or GitHub → Actions
  → "Sync products from admin" → Run workflow.
