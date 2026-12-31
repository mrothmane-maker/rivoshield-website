/** One order from start to end: configurator, sign-up, order, PDF, admin price and phase, customer tracking. */
import { report, start } from './lib.mjs';

const { base, browser, stop } = await start();
const { check, done } = report();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
const page = await context.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('dialog', (d) => d.accept());

try {
  await page.goto(`${base}/builder.html?vehicle=toyota-hilux&parts=luggage-rack,led-light-bar-mount#send`, { waitUntil: 'load' });
  await page.click('[data-step-btn="2"]');
  const rows = await page.$$eval('[data-part-row]', (l) => l.map((b) => b.dataset.partRow));
  check('the configurator offers only what can be ordered', rows.join() === 'luggage-rack', rows.join());
  await page.click('[data-step-btn="3"]');
  const form = page.locator('form[data-quote-form]').first();
  await form.locator('[name=name]').fill('Client Test');
  await form.locator('[name=phone]').fill('+212 600 000 000');
  await form.locator('[name=city]').fill('Marrakech');
  await form.locator('input[name=payment][value=delivery] + .rs-chip').click();
  await form.locator('[name=address]').fill('Rue de test 12');
  await form.locator('[data-order-submit]').click();
  await form.locator('.notice--gate').waitFor();
  check('a guest is asked to sign in', true);

  await form.locator('[data-gate=signUp]').click();
  const modal = page.locator('[data-auth-modal]');
  await modal.locator('[name=name]').fill('Client Test');
  await modal.locator('[name=email]').fill('client@example.com');
  await modal.locator('[name=password]').fill('motdepasse123');
  await modal.locator('button[type=submit]').first().click();
  await modal.locator('[name=password]').waitFor({ state: 'hidden' });
  await form.locator('[data-order-submit]').click();
  await page.waitForURL(/order\.html/);
  const tracking = page.url();
  check('order sent', true);

  await page.locator('[data-pdf]').first().waitFor();
  const [pdf] = await Promise.all([page.waitForEvent('download'), page.locator('[data-pdf]').first().click()]);
  check('PDF quote', pdf.suggestedFilename().endsWith('.pdf'), pdf.suggestedFilename());

  await page.goto(`${base}/admin/`);
  await page.locator('[data-order]').first().click();
  const prices = page.locator('[data-prices] input');
  await prices.first().waitFor();
  for (let i = 0; i < await prices.count(); i++) if (!(await prices.nth(i).inputValue())) await prices.nth(i).fill('1450');
  await page.locator('[data-prices] button[type=submit]').click();
  await page.waitForTimeout(500);
  await page.selectOption('#adm-status', 'production');
  await page.fill('#adm-note', 'Message de test');
  await page.locator('[data-status] button[type=submit]').click();
  await page.waitForTimeout(500);

  await page.goto(tracking);
  await page.getByText('Message de test').first().waitFor();
  check('the customer sees the new phase and message', true);
} catch (e) { check('order flow', false, e.message.split('\n').slice(0, 4).join(' ')); }
check('no script error', !errors.length, errors.join(' | '));
await stop();
done();
