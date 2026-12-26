/** Colour contrast of the design tokens, read from assets/css/tokens.css (WCAG 2.2 AA: text 4.5:1, controls 3:1). */
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../assets/css/tokens.css', import.meta.url), 'utf8');
const tokens = (selector) => {
  const start = css.indexOf(`${selector} {`);
  if (start < 0) throw new Error(`${selector} not found in tokens.css`);
  return Object.fromEntries([...css.slice(start, css.indexOf('}', start)).matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]));
};
const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

const PAIRS = [
  ...['ink', 'ink-muted', 'accent-text', 'success', 'warning', 'danger'].flatMap((fg) => ['surface', 'surface-raised'].map((bg) => [fg, bg, 4.5])),
  ['on-key', 'key', 4.5], ['on-key', 'key-hover', 4.5], ['on-accent-ui', 'accent-ui', 4.5],
  ['border-strong', 'surface', 3], ['key', 'surface', 3], ['focus', 'surface', 3],
];
const dark = tokens('[data-theme="dark"]');
let failed = 0;
for (const [theme, t] of [['dark', dark], ['light', { ...dark, ...tokens('[data-theme="light"]') }]]) {
  for (const [fg, bg, min] of PAIRS) {
    const r = ratio(t[fg], t[bg]);
    if (!(r >= min)) failed++;
    console.log(`${r >= min ? 'ok  ' : 'FAIL'} ${theme} ${fg} on ${bg} ${r.toFixed(2)} (min ${min})`);
  }
}
process.exit(failed ? 1 : 0);
