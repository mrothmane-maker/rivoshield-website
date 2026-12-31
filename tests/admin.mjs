/** Admin page: opens in three languages, and a product can be added with its name in one language only. */
import { fileURLToPath } from 'node:url';
import { report, signIn, start } from './lib.mjs';

const { base, browser, stop } = await start();
const { check, done } = report();
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
await signIn(context);
const page = await context.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));

const saved = () => page.evaluate(() => Object.values(JSON.parse(localStorage.getItem('rs-cloud-products') || '{}')));
async function add(lang, fields) {
  await page.goto(`${base}${lang}/admin/#products`);
  await page.reload();
  await page.click('[data-new]');
  for (const [name, value] of Object.entries(fields)) await page.fill(`[data-product-form] [name=${name}]`, value);
  const before = (await saved()).length;
  await page.click('[data-product-form] button[type=submit]');
  await page.waitForTimeout(500);
  const list = await saved();
  return list.length > before ? list.at(-1) : null;
}

for (const lang of ['', '/en', '/ar']) {
  await page.goto(`${base}${lang}/admin/`);
  check(`${lang || '/fr'} three tabs`, await page.waitForSelector('a[href="#products"], [data-tab=products]', { timeout: 8000 }).then(() => true, () => false));
}
const en = await add('/en', { name_en: 'Spare wheel carrier' });
check('English name only', en?.id === 'spare-wheel-carrier', JSON.stringify(en));
const ar = await add('/ar', { name_ar: 'حامل العجلة' });
check('Arabic name only gets an address', /^accessories-[0-9a-f]{4}$/.test(ar?.id || ''), JSON.stringify(ar));
const typed = await add('', { id: 'mon-support', name_fr: 'Support test' });
check('typed ID is kept', typed?.id === 'mon-support', JSON.stringify(typed));
check('no name at all is refused', (await add('', { id: 'sans-nom' })) === null);
check('an ID already used is refused', (await add('', { id: 'mon-support', name_fr: 'Autre' })) === null);
// built-in products: photos are shown and can be reordered or removed; the product can be deleted and restored
page.on('dialog', (d) => d.accept());
const rack = async () => (await saved()).find((p) => p.id === 'luggage-rack');
await page.goto(`${base}/admin/#products`); await page.reload();
await page.click('[data-edit=luggage-rack]');
await page.waitForSelector('[data-photo-img]');
await page.waitForTimeout(500);
const imgs = await page.$$eval('[data-photo-img]', (l) => l.map((i) => i.naturalWidth > 0));
check('the rack shows its photos', imgs.length === 9 && imgs.every(Boolean), JSON.stringify(imgs));
await page.click('[data-photo-main="site:rack-8"]');
await page.click('[data-photo-del="site:rack-1"]');
await page.setInputFiles('[data-upload]', fileURLToPath(new URL('../assets/img/products/rack-2-sm.jpg', import.meta.url)));
await page.waitForFunction(() => document.querySelectorAll('[data-photo-img]').length === 9);
await page.click('[data-product-form] button[type=submit]');
await page.waitForTimeout(500);
const r = await rack();
check('photo order, removal and upload are saved', r?.gallery && r.photos.length === 9 && r.photos[0] === 'site:rack-8' && !r.photos.includes('site:rack-1') && !r.photos[8].startsWith('site:'), JSON.stringify(r?.photos));
await page.click('[data-del-product]');
await page.waitForSelector('.admin-deleted');
check('a built-in product can be deleted', (await rack()).deleted && !(await page.$('[data-edit=luggage-rack]')));
await page.click('.admin-deleted summary');
await page.click('[data-restore=luggage-rack]');
await page.waitForSelector('[data-edit=luggage-rack]');
check('and restored with its edits', !(await rack()).deleted && (await rack()).photos[0] === 'site:rack-8');
await page.click('[data-edit=mon-support]');
await page.click('[data-del-product]');
await page.waitForTimeout(500);
check('an added product is erased', !(await saved()).some((p) => p.id === 'mon-support'));
check('no script error', !errors.length, errors.join(' | '));
await stop();
done();
