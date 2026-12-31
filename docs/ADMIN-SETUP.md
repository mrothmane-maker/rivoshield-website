# Orders, admin page and visitor stats: setup (Firebase, free plan)

The site already contains the code. It uses the same Firebase project as sign-in
(see `SIGN-IN-SETUP.md`, do that first). Everything here is free on the Spark plan:
no credit card, no Cloud Storage (photos are stored inside Firestore), no Realtime Database.

## 1. Create the database (3 min)

1. https://console.firebase.google.com → project **rivoshield** → **Build → Firestore Database** → **Create database**.
2. Edition: **Standard**. Location: **eur3 (Europe)** or **europe-west1**, the closest to Morocco. It cannot be changed later.
3. Start in **production mode** → **Create**.

## 2. Publish the security rules

Firestore Database → **Rules** → delete everything → paste the whole content of
`firestore.rules` (in this repository) → **Publish**.

The rules mean:
- a customer can only create their own order, read their own orders, accept a quote, or cancel while the order is "Reçue";
- only admins read all orders, change prices and phases, edit products and read stats;
- anyone can read products and photos (the site needs them);
- visitors can only add +1 to the counters, nothing else.

## 3. Make yourself admin

1. On https://rivoshield.com/account.html, sign in with the account you will use as owner.
2. Open https://rivoshield.com/admin/. It says "this account is not an admin" and shows your **UID** (a code like `Xk3…`). Press **Copier l’UID** (Copy UID / نسخ UID): it copies the exact code, with no space at the end (a trailing space makes Firestore treat it as a different document).
3. Firestore Database → **Data** → **Start collection** → Collection ID `admins` → Document ID: paste the UID →
   add one field `role` (string) = `owner` → **Save**.
4. Reload `/admin/`. You now see the tabs **Commandes**, **Produits**, **Statistiques**. From then on, the account page (Compte) has an **Administration (atelier)** link in its side menu.

The admin page follows the language switch: `/admin/` (French), `/en/admin/` (English), `/ar/admin/` (Arabic).
WhatsApp messages and the customer view open in the language the customer ordered in.

Repeat step 3 for anyone else who should manage orders. To remove someone, delete their document.

## 4. Daily use

- **New order**: `/admin/` shows a badge and the tab title counts new orders while the page is open.
  The customer's order page has a WhatsApp button so they can ping you too.
- **Price on quote**: open the order, type the unit prices, press **Envoyer le devis**. The customer
  sees the price on their tracking page and accepts it there. The PDF devis updates by itself.
- **Phases**: choose the phase (Confirmée, En fabrication, Terminée, Livrée, or Annulée), add a message
  for the client if you want, save. The client sees it at once.
- **Check prices before confirming**: the order stores the price shown to the client when they ordered.
- **Products**: edit price, texts (FR / EN / AR), status, photos, or hide or delete a product.
  Photos: add, remove, or choose which one comes first, then press **Enregistrer**. A deleted product that
  came with the site waits under **Produits supprimés** and can be restored; one you added is erased.
  **Bientôt** (coming soon) shows a product without letting anyone order it. Changes are saved in
  Firestore at once, and orders use the new price at once. The public pages show them after the next
  sync (step 5).
  A name in one language is enough; the other languages show it until you translate it.

## 5. Publishing product changes on the pages

Product pages are static files (fast, good for Google). To copy the admin changes into them:

```bash
node tools/sync-cloud.mjs && node tools/build.mjs
```

then commit and push. The workflow `.github/workflows/sync-products.yml` does exactly this every hour
on GitHub and commits only when something changed. You can also start it by hand:
GitHub → **Actions** → **Sync products from admin** → **Run workflow**.

## 6. Limits of the free plan (Spark)

| | Free per day | What uses it |
|---|---|---|
| Document reads | 50 000 | admin page, order pages, the hourly sync |
| Document writes | 20 000 | each page view (+1 counter) and one heartbeat per visit, repeated every 4 minutes |
| Storage | 1 GiB | orders, products, photos (about 300 to 600 KB per photo) |

20 000 writes a day is roughly 15 000 page views, or 3 000 visits of 5 pages. Orders share the same daily quota: if the
counters ever use it up, new orders are refused until midnight (Pacific time). Check **Usage** in the
console once a week. If traffic gets close, either switch to the Blaze plan (pay as you go, see
https://firebase.google.com/pricing) or turn the counter off by setting `stats: false` in `assets/js/config.js`.

## 7. Testing on your computer

On `localhost` the site uses a fake database in the browser (any signed-in account is admin).
Add `?cloud=firebase` to the address to use the real Firebase project instead.
