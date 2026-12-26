/** Main page types in FR, EN and AR: no script error, no sideways scroll on a phone, no serious accessibility problem in either theme. */
import { readFileSync } from 'node:fs';
import { report, require, start } from './lib.mjs';

const PATHS = ['/', '/collections.html', '/products/luggage-rack.html', '/vehicles/toyota-hilux.html', '/builder.html', '/contact.html', '/about.html', '/account.html', '/terms-of-sale.html', '/admin/'];
const axe = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const { base, browser, stop } = await start();
const { check, done } = report();

async function run(lang, path) {
  for (const [theme, viewport] of [['dark', { width: 390, height: 844 }], ['light', { width: 1280, height: 900 }]]) {
    const context = await browser.newContext({ viewport, reducedMotion: 'reduce' });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript((t) => localStorage.setItem('rs-theme', t), theme);
    const res = await page.goto(base + lang + path, { waitUntil: 'load' });
    await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme);
    await page.waitForTimeout(500);
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    await page.evaluate(axe);
    const bad = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] })).violations
      .filter((v) => ['serious', 'critical'].includes(v.impact)).map((v) => `${v.id} ${v.nodes[0].target.join(' ')}`));
    const problems = [res.status() !== 200 && `HTTP ${res.status()}`, ...errors, wide > 0 && `${wide}px too wide`, ...bad].filter(Boolean);
    check(`${lang || '/fr'}${path} ${theme} ${viewport.width}px`, !problems.length, problems.join(' | '));
    await context.close();
  }
}
const jobs = ['', '/en', '/ar'].flatMap((lang) => PATHS.map((path) => [lang, path]));
await Promise.all([1, 2, 3].map(async () => { while (jobs.length) await run(...jobs.shift()); }));
await stop();
done();
