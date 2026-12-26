/** Admin page: opens in three languages, and a product can be added with its name in one language only. */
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
check('no script error', !errors.length, errors.join(' | '));
await stop();
done();
