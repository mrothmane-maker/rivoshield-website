/** Runs every check that needs no emulator, side by side: node run.mjs */
import { spawn } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url));
const pages = readdirSync(new URL('..', import.meta.url), { recursive: true }).map((f) => f.replaceAll('\\', '/'))
  .filter((f) => f.endsWith('.html') && /^(?:[^/]+|(?:en|ar|products|vehicles|admin)\/.+)$/.test(f) && !f.startsWith('google')).map((f) => `../${f}`);
const JOBS = {
  contrast: ['node', 'contrast.mjs'], pages: ['node', 'pages.mjs'], admin: ['node', 'admin.mjs'], order: ['node', 'order.mjs'],
  html: ['npx', 'html-validate', '--config', 'htmlvalidate.json', ...pages],
};
const results = await Promise.all(Object.entries(JOBS).map(([name, [cmd, ...args]]) => new Promise((ok) => {
  let out = '';
  const p = spawn(cmd, args, { cwd: HERE });
  p.stdout.on('data', (d) => { out += d; }); p.stderr.on('data', (d) => { out += d; });
  p.on('error', (e) => ok([name, 1, e.message]));
  p.on('close', (code) => ok([name, code, out]));
})));
for (const [name, code, out] of results) {
  console.log(`${code ? 'FAIL' : 'ok  '} ${name}`);
  if (code) console.log(out.split('\n').filter((l) => !l.startsWith('ok ')).slice(0, 60).join('\n'));
}
process.exit(results.some(([, code]) => code) ? 1 : 0);
