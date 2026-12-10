// Generates one 1200x630 Open Graph card per product into assets/img/og/<id>.jpg.
// Run: node tools/og.mjs   (needs Playwright with Chromium)
import { fileURLToPath, pathToFileURL } from 'url';
import path from 'path';
import fs from 'fs';
import os from 'os';
import { PRODUCTS, categoryById } from '../assets/js/data/products.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let pw;
try { pw = await import('playwright'); } catch { pw = await import('/opt/node-tools/node_modules/playwright/index.js'); }
const chromium = pw.chromium || pw.default.chromium;
const u = (p) => pathToFileURL(path.join(root, p)).href;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const card = (p) => {
  const cat = categoryById(p.cat);
  const photo = p.images?.[0] ? u(`assets/img/products/${p.images[0]}.jpg`) : null;
  return `<!doctype html><html><head><style>
  @font-face{font-family:Synth;src:url(${u('assets/fonts/synth/Synth-Thin.woff2')}) format('woff2');font-weight:100 900}
  @font-face{font-family:Readex;src:url(${u('assets/fonts/ReadexPro-latin.woff2')}) format('woff2');font-weight:160 700}
  *{margin:0;box-sizing:border-box}
  body{width:1200px;height:630px;background:#0b0c0e;color:#fff;font-family:Readex;position:relative;overflow:hidden}
  .grid{position:absolute;inset:0;background-image:linear-gradient(#1a1c20 1px,transparent 1px),linear-gradient(90deg,#1a1c20 1px,transparent 1px);background-size:40px 40px;opacity:.55}
  .plate{position:absolute;left:0;top:0}
  .dot{position:absolute;width:8px;height:8px;border-radius:50%;background:#a2a6ad}
  .txt{position:absolute;left:96px;top:110px;width:${photo ? 560 : 900}px}
  .lab{font-size:22px;letter-spacing:.14em;text-transform:uppercase;color:#a2a6ad;font-weight:500}
  .lab b{color:#c9a46a;font-weight:700;margin-right:10px}
  h1{font-family:Synth;font-weight:100;text-transform:uppercase;font-size:${photo ? 76 : 96}px;line-height:.95;letter-spacing:.02em;margin-top:26px}
  .en{font-size:26px;color:#a2a6ad;margin-top:22px}
  .foot{position:absolute;left:96px;bottom:96px;font-size:20px;letter-spacing:.12em;color:#a2a6ad;text-transform:uppercase}
  .logo{position:absolute;right:96px;bottom:90px;height:44px}
  .ph{position:absolute;right:96px;top:96px;width:440px;height:330px;object-fit:cover;clip-path:polygon(18px 0,calc(100% - 18px) 0,100% 18px,100% calc(100% - 18px),calc(100% - 18px) 100%,18px 100%,0 calc(100% - 18px),0 18px)}
  .cut{position:absolute;left:96px;right:96px;top:470px;height:2px;background:linear-gradient(90deg,#c9a46a 0 62%,transparent 62%)}
  .head{position:absolute;top:463px;left:calc(96px + (100% - 192px)*.62 - 8px);width:16px;height:16px;border-radius:50%;background:#e8cf9f;box-shadow:0 0 18px 4px rgba(201,164,106,.45)}
  </style></head><body><div class="grid"></div><svg class="plate" width="1200" height="630"><polygon points="76,48 1124,48 1152,76 1152,554 1124,582 76,582 48,554 48,76" fill="none" stroke="#c9a46a" stroke-width="2"/></svg>
  ${[[62, 62], [1130, 62], [62, 560], [1130, 560]].map(([x, y]) => `<span class="dot" style="left:${x}px;top:${y}px"></span>`).join('')}
  ${photo ? `<img class="ph" src="${photo}">` : ''}
  <div class="txt"><p class="lab"><b>+</b>${esc(cat?.name.fr || '')}</p><h1>${esc(p.name.fr)}</h1><p class="en">${esc(p.name.en)}</p></div>
  <div class="cut"></div><span class="head"></span>
  <p class="foot">Ben Guerir, Maroc · Découpe laser</p>
  <img class="logo" src="${u('assets/img/logo/rivoshield-logo-dark-bg.svg')}">
  </body></html>`;
};

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const p of PRODUCTS) {
  const tmp = path.join(os.tmpdir(), `og-${p.id}.html`);
  fs.writeFileSync(tmp, card(p));
  await page.goto(pathToFileURL(tmp).href, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(root, 'assets/img/og', `${p.id}.jpg`), type: 'jpeg', quality: 86 });
  console.log('og', p.id);
}
await browser.close();
