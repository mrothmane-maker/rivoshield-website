#!/usr/bin/env node
/**
 * Copies the products the owner edited or added in /admin/ (Firestore `products` + `photos`)
 * into the static site:
 *   assets/js/data/cloud.js                    the product data (prices, texts, status, photo list)
 *   assets/img/products/cloud/<id>[-md|-sm].webp   the photos
 * Then run `node tools/build.mjs`. The GitHub Action in .github/workflows/sync-products.yml
 * runs both every hour and commits when something changed.
 *
 * Reads only public data (the Firestore rules allow anyone to read products and photos).
 * Usage: node tools/sync-cloud.mjs [--dry]
 */
import { writeFileSync, mkdirSync, readdirSync, unlinkSync, readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CONFIG } from '../assets/js/config.js';
import { BUILT_IN } from '../assets/js/data/products.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DRY = process.argv.includes('--dry');
const { projectId, apiKey } = CONFIG.firebase || {};
if (!projectId || !apiKey) { console.log('No Firebase project in config.js: nothing to sync.'); process.exit(0); }
// FIRESTORE_REST lets a test point this at the local emulator
const BASE = process.env.FIRESTORE_REST || `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents`;

/** Firestore REST value -> plain JS */
function val(v) {
  if (!v) return null;
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return v.doubleValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('nullValue' in v) return null;
  if ('timestampValue' in v) return v.timestampValue;
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(val);
  if ('mapValue' in v) return Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, val(x)]));
  return null;
}
const fields = (doc) => Object.fromEntries(Object.entries(doc.fields || {}).map(([k, x]) => [k, val(x)]));

async function get(url) {
  const r = await fetch(`${url}${url.includes('?') ? '&' : '?'}key=${apiKey}`);
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`${r.status} ${url}: ${(await r.text()).slice(0, 200)}`);
  return r.json();
}

async function listProducts() {
  const out = [];
  let token = '';
  do {
    const page = await get(`${BASE}/products?pageSize=100${token ? `&pageToken=${encodeURIComponent(token)}` : ''}`);
    for (const d of page?.documents || []) out.push({ id: d.name.split('/').pop(), ...fields(d) });
    token = page?.nextPageToken || '';
  } while (token);
  return out;
}

const SAFE_ID = /^[A-Za-z0-9_-]{3,60}$/;
const tri = (o) => ({ fr: String(o?.fr || '').slice(0, 2000), en: String(o?.en || '').slice(0, 2000), ar: String(o?.ar || '').slice(0, 2000) });
const CATS = ['racks', 'bumpers', 'canopies', 'accessories', 'custom'];
const STATUS = ['available', 'soon', 'request'];

const products = (await listProducts()).filter((p) => SAFE_ID.test(p.id)).sort((a, b) => a.id.localeCompare(b.id));
const imgDir = join(ROOT, 'assets/img/products/cloud');
const keep = new Set();
const clean = [];

for (const p of products) {
  const images = [];
  const own = BUILT_IN.find((b) => b.id === p.id)?.images || [];
  for (const ph of Array.isArray(p.photos) ? p.photos : []) {
    // 'site:rack-1' is a photo that ships with the site, kept in the place the owner gave it
    const site = /^site:(.+)$/.exec(String(ph))?.[1];
    if (site) { if (own.includes(site)) images.push(site); continue; }
    if (!SAFE_ID.test(String(ph))) continue;
    const name = String(ph);
    const files = { '': `${name}.webp`, md: `${name}-md.webp`, sm: `${name}-sm.webp` };
    Object.values(files).forEach((f) => keep.add(f));
    if (!existsSync(join(imgDir, files['']))) {
      const doc = await get(`${BASE}/photos/${name}`);
      if (!doc) continue;
      const data = fields(doc);
      if (!DRY) {
        mkdirSync(imgDir, { recursive: true });
        for (const [size, file] of Object.entries({ lg: files[''], md: files.md, sm: files.sm })) {
          const m = /^data:image\/webp;base64,(.+)$/.exec(data[size] || '');
          if (m) writeFileSync(join(imgDir, file), Buffer.from(m[1], 'base64'));
        }
      }
      console.log(`photo ${name}`);
    }
    images.push(`cloud/${name}`);
  }
  const price = Number.isFinite(p.price) && p.price > 0 ? Math.round(p.price) : null;
  clean.push({
    id: p.id,
    cat: CATS.includes(p.cat) ? p.cat : null,
    status: STATUS.includes(p.status) ? p.status : null,
    price,
    hidden: !!p.hidden,
    name: tri(p.name), short: tri(p.short), desc: tri(p.desc),
    images,
    gallery: !!p.gallery,
  });
}

// photos no longer used by any product
if (existsSync(imgDir) && !DRY) for (const f of readdirSync(imgDir)) if (!keep.has(f)) { unlinkSync(join(imgDir, f)); console.log(`removed ${f}`); }

const file = join(ROOT, 'assets/js/data/cloud.js');
const body = `/**
 * Products the owner added or edited in /admin/, copied from Firestore by tools/sync-cloud.mjs.
 * Generated file: do not edit by hand. Run \`node tools/sync-cloud.mjs\` then \`node tools/build.mjs\`.
 */
export const CLOUD_PRODUCTS = ${JSON.stringify(clean, null, 2)};
`;
const changed = !existsSync(file) || readFileSync(file, 'utf8') !== body;
if (changed && !DRY) writeFileSync(file, body);
console.log(`${clean.length} product(s) from Firestore${changed ? ', cloud.js updated' : ', no change'}.`);
