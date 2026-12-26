/** Shared by the browser checks: a small static server on a free port, Chromium, and a pass/fail list. */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = fileURLToPath(new URL('..', import.meta.url));
// require() also finds a globally installed Playwright (NODE_PATH), import does not
export const require = createRequire(import.meta.url);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.webmanifest': 'application/manifest+json' };

export async function start() {
  const server = createServer(async (req, res) => {
    let path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (path.endsWith('/')) path += 'index.html';
    try { const body = await readFile(join(ROOT, path)); res.writeHead(200, { 'content-type': TYPES[extname(path)] || 'application/octet-stream' }); res.end(body); }
    catch { res.writeHead(404, { 'content-type': 'text/html' }); res.end(await readFile(join(ROOT, '404.html'))); }
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const browser = await require('playwright').chromium.launch();
  return { base: `http://127.0.0.1:${server.address().port}`, browser, stop: async () => { await browser.close(); server.close(); } };
}

/** Signs a test account in. On localhost any signed-in account is admin, and nothing reaches Firebase. */
export const signIn = (context) => context.addInitScript(() => {
  if (localStorage.getItem('rs-local-session')) return;
  localStorage.setItem('rs-local-users', JSON.stringify({ 'test@example.com': { uid: 'local-test', name: 'Test', email: 'test@example.com', salt: '00', hash: 'x', created: new Date().toISOString() } }));
  localStorage.setItem('rs-local-session', JSON.stringify('local-test'));
});

export function report() {
  let failed = 0;
  return {
    check(name, ok, detail = '') { if (!ok) failed++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok || !detail ? '' : `: ${detail}`}`); },
    done() { process.exit(failed ? 1 : 0); },
  };
}
