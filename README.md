# RIVOSHIELD website

Pickup truck accessories (luggage racks, steel bumpers, hard-top canopies), designed in SolidWorks and built in Morocco.
Live at **https://rivoshield.com** (GitHub Pages, `CNAME`).

## What the site does

- **3 languages**: French (root `/`), English (`/en/`), Arabic (`/ar/`, right-to-left). Every page exists as real HTML in each language, linked with `hreflang`.
- **Dark "Workshop" / light "Desert" themes**: switch in the top bar, remembered, follows the device on the first visit.
- **Guided setup**: pick your truck → it drives in on screen in its colour → tap parts and they appear on the truck → send the setup on WhatsApp for a quote. The choice follows the visitor across the whole site (garage chip and setup rail in the header, fit chips on every product).
- **Header**: mega menu (by vehicle / product / use / accessories), search palette (`Ctrl K` or `/`), "my truck" chip, setup drawer, account. Transparent over the hero video, hides when scrolling down.
- **Catalogue**: filters by pickup, range, use and availability, plus search and sort. Product pages have a photo gallery, a live illustration and a "does it fit my truck" check.
- **Accounts**: Google sign-in and email/password (Firebase, see below): saved truck, setup, saved parts and quote history.
- **Hero video**: 30 off-road shots played in a random order on every visit (see "Hero background video").
- **SEO**: static HTML, unique titles and descriptions, canonical + hreflang, Open Graph, JSON-LD (Organization, Product, FAQPage, Breadcrumb), `sitemap.xml`, `robots.txt`, a page per vehicle and per range.

## Architecture (MVC, no framework, no build dependencies)

```
index.html, about.html…  French pages (generated, never edit by hand)
en/  ar/                 English and Arabic pages (generated)
products/  vehicles/     one page per product / per pickup (generated)
404.html, sitemap.xml    generated too
CNAME, .nojekyll         GitHub Pages: custom domain, serve files as they are
robots.txt, site.webmanifest, favicon.ico, google…html   search engines, phone install, icon, Search Console proof

assets/
  css/                   tokens.css (colours, fonts) → components.css (buttons, cards) → site.css (layout)
  img/                   logo/, products/, vehicles/, brands/ (+ color/), shots/, icon-*.png
  video/clips/           hero shots NN.mp4 + NN-sm.mp4 (phones) + NN.jpg posters
  js/
    app.js               entry point
    config.js            WhatsApp number, links, hero clips, sign-in, Firebase keys
    core/                Observable, dom helpers, safe localStorage
    data/                vehicles.js, products.js, shots.js   (the catalogue)
    i18n/                fr.js, en.js, ar.js + index.js       (all texts)
    models/              GarageModel, SetupModel, UserModel, UserDataModel, CatalogModel, PreferencesModel
    services/            AuthService (Firebase or local), WhatsAppService
    controllers/         AppController + one controller per page type
    views/               DOM views (header, hero, background, picker, builder, shop, account…)
    views/templates/     pure HTML templates (truck SVG, layout, cards, pages), shared by the browser and the build

tools/
  build.mjs              generates every page in 3 languages + sitemap.xml (npm run build)
  brand-colors.py        builds the full-colour brand logos in assets/img/brands/color/
tests/                   checks: pages, order, admin, contrast, HTML, Firestore rules (see Tests)
docs/                    setup guides (sign-in, admin) and the design-system skill
```

### Edit and publish

1. Change texts in `assets/js/i18n/*.js`, products in `assets/js/data/products.js`, trucks in `assets/js/data/vehicles.js`, contacts in `assets/js/config.js`.
2. Rebuild the pages (Node 18+):
   ```bash
   node tools/build.mjs
   ```
3. Commit and push to `main`: GitHub Pages publishes it.

Preview locally: `python3 -m http.server 8080` then open http://localhost:8080.

### Tests

The site needs no packages; the checks do. They use the test database, never the real Firebase project.

```bash
cd tests && npm install
```

```bash
npm test
```

`npm test` checks the main pages in three languages (script errors, phone width, accessibility), a full order,
the admin product form, colour contrast and HTML validity. It needs Playwright with Chromium: already in the
cloud environment, elsewhere run `npm i --no-save playwright && npx playwright install chromium` in `tests/`.

```bash
npm run rules
```

`npm run rules` tests `firestore.rules` in the local Firestore emulator (needs Java 21 or newer).

## Sign-in and orders (Firebase)

Accounts, orders, the admin page and the visitor counters run on the free Firebase plan and are active.
The project keys are in `assets/js/config.js` → `firebase` (public by design; `firestore.rules` protects the data).

- Sign-in methods and authorized domains: `docs/SIGN-IN-SETUP.md`.
- Security rules and admin access: `docs/ADMIN-SETUP.md`.
- On localhost the site uses a test database kept in the browser; add `?cloud=firebase` to use the real project.

## Being found on Google

The pages are ready (keywords in FR/EN/AR: rivoshield, galerie / luggage rack, pare-choc / bumpers, hard-top / canopy, accessoires pick-up, each truck model). Google still has to be told:

1. **Google Search Console** (https://search.google.com/search-console): add the property `rivoshield.com`.
   - *Domain* property: add the TXT record Google shows at your domain registrar (DNS).
   - or *URL prefix* `https://rivoshield.com/` → *HTML tag*: paste the `content="…"` value into `googleSiteVerification` in `assets/js/config.js`, run `node tools/build.mjs`, push, then click **Verify**.
   - Then *Sitemaps* → submit `sitemap.xml`, and *URL inspection* → paste `https://rivoshield.com/` → **Request indexing** (repeat for `/en/` and `/ar/`).
   - Bing / DuckDuckGo: same with https://www.bing.com/webmasters (`bingSiteVerification`), or import from Search Console.
2. **Google Business Profile** (https://business.google.com): create "RIVOSHIELD – accessoires pick-up" with the workshop address, phone/WhatsApp, photos and a link to the site. This makes the brand appear on Maps and for "near me" searches.
3. Link the site from Instagram / Facebook / YouTube descriptions, and ask partners or forums to link to it.
4. Add real install photos over time (`assets/img/…`) with descriptive names and alt texts.

A brand name like "rivoshield" usually ranks within days of step 1. Generic terms like "luggage rack" or "bumpers" are competitive and take weeks to months of content and links.

## Vehicle photos

`assets/img/vehicles/<id>.webp` (1200×900) and `-sm.webp` (600×450) are black-and-white trucks on a black studio floor (contact shadow, occlusion and reflection baked in), the same in both themes. Brand logos are in `assets/img/brands/` ([simple-icons](https://simpleicons.org), used as a CSS mask); makes without an icon (Isuzu, GWM, BYD, JAC, LDV) get a text wordmark.

The current photos are freely licensed photos from Wikimedia Commons (background removed, some mirrored so every truck faces the same way). Each source file is listed in `assets/js/data/vehicles.js` (`credit`), and each vehicle page links to its Commons page, which names the author and licence. To replace one with your own studio photo, export a PNG with a transparent background and run the same staging (crop, scale, reflection) or just save a 1200×720 WebP with the truck on a transparent background. With no photo (`photo: false`, e.g. Fiat Titano) the SVG illustration is used.

## Hero background video

`assets/video/clips/` holds 17 short shots (pickups and 4x4s, snow, green forests, high mountains, sand dunes, camping), each as `NN.mp4` (1280×720, no sound), `NN-sm.mp4` (640×360, for phones) and a first-frame poster `NN.jpg` / `NN-sm.jpg`. Every visit starts on a random shot (its poster shows while it loads) and then plays the rest in a new random order. Every clip is free for commercial use with no credit required; check this on the clip's page before adding one (on Mixkit, "Restricted" means personal use only).

- Mixkit Free License (https://mixkit.co, clip number): 01 = 4122, 02 = 3317, 15 = 41384, 16 = 50849.
- Coverr licence (https://coverr.co/license, clip name): 03 = 4x4-car-in-the-vineyards-3395, 04 = driving-in-the-desert-8925, 05 = curvy-road-in-a-snow-covered-forest-5595, 06 = snowy-mountains-1843, 07 = snow-covered-mountains-1511, 08 = snow-covered-forest-in-tierra-del-fuego-argentina-1704, 09 = road-through-the-forest-9785, 10 = golden-dunes-4546, 11 = couple-getting-out-of-a-land-rover-5064, 12 = land-rover-parked-at-the-beach-1675, 13 = campfire-5269, 14 = tent-on-a-mountain-top-8476, 17 = waterfall-in-a-rainforest-8763.

To use your own footage instead, cut it with `ffmpeg` into short clips (1280×720 without sound, plus a 640×360 `-sm` copy), put them in `assets/video/clips/` numbered `01.mp4`, `01-sm.mp4`…, set `heroClips` in `assets/js/config.js` to the number of clips, run `node tools/build.mjs`, push. The clips play in a random order on each visit. To go back to the YouTube clip, set `heroClips: 0`.

## Prices

A product with `price` in `assets/js/data/products.js` (in dirhams) shows it everywhere (cards, product page, builder, setup drawer, and the Google product data); the others show "Price on quote". The luggage rack is 6 740 DH. `excludes` marks parts that cannot be fitted together: adding the luggage rack removes the hard-top canopy (and the rack accessories with it), and adding the canopy removes the rack.

## Values to verify (TODO-VERIFY)

Shown on the site as "À confirmer / To confirm" until filled in `assets/js/data/products.js` and `assets/js/data/vehicles.js`:

- Weight and lead time of every product; rear bumper load rating.
- Accessories added as ideas, marked "Coming soon", so they cannot be ordered yet: light bar mount, rooftop tent kit, jerry can holder, recovery board mount, awning brackets, rock sliders. Delete any you do not want to show from the admin page (Products → Delete this product).
- Load-bay sizes for Fiat Titano, Peugeot Landtrek, GWM Poer, KIA Tasman. Model years shown per truck.
- Fit marked "checked" only for Toyota Hilux and Fiat Titano (from the old site); the others say "confirmed before production".
- `email` and `instagram` in `assets/js/config.js`; workshop city and opening hours (`contact.hours` in the i18n files).
