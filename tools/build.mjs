#!/usr/bin/env node
/**
 * Static site generator: renders every page in French (root), English (/en) and Arabic (/ar)
 * from the same view templates the browser uses, so Google indexes real HTML.
 * Usage: node tools/build.mjs
 */
import { writeFileSync, mkdirSync, readdirSync, unlinkSync, existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CONFIG } from '../assets/js/config.js';
import { makeT, LANG_ORDER, langPrefix, DEFAULT_LANG } from '../assets/js/i18n/index.js';
import { VEHICLES, vehicleName } from '../assets/js/data/vehicles.js';
import { PRODUCTS, CATEGORIES, imgUrl } from '../assets/js/data/products.js';
import { SHOTS } from '../assets/js/data/shots.js';
import { LEGAL, LEGAL_PAGES, LEGAL_PATHS } from '../assets/js/data/legal.js';
import { header, footer, overlays, esc } from '../assets/js/views/templates/layout.js';
import * as pages from '../assets/js/views/templates/pages.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = CONFIG.siteUrl;
// cache tag for CSS/JS links: a fingerprint of their contents, so a rebuild with no code change
// writes the same pages (the hourly product sync then commits only real changes)
const VERSION = (() => {
  const h = createHash('sha1');
  const walk = (dir) => readdirSync(join(ROOT, dir), { withFileTypes: true }).sort((x, y) => x.name.localeCompare(y.name)).forEach((e) => {
    const rel = `${dir}/${e.name}`;
    if (e.isDirectory()) walk(rel); else if (/\.(css|js)$/.test(e.name)) h.update(rel).update(readFileSync(join(ROOT, rel)));
  });
  ['assets/css', 'assets/js'].forEach(walk);
  return h.digest('hex').slice(0, 10);
})();

// Every module app.js imports, directly or not. The page asks for them all at once; otherwise the
// browser finds them level by level, one network round trip each time. A script at the end of the
// body does it, because it waits for the styles: plain <link> tags delayed them, and the first paint.
const MODULES = (() => {
  const seen = new Set();
  const walk = (file) => {
    if (seen.has(file)) return;
    seen.add(file);
    const code = readFileSync(join(ROOT, file), 'utf8');
    for (const m of code.matchAll(/^(?:import|export)\s(?:[^'"]*?\sfrom\s*)?['"](\.[^'"]+)['"]/gm)) walk(posix.join(posix.dirname(file), m[1]));
  };
  walk('assets/js/app.js');
  seen.delete('assets/js/app.js'); // linked on its own, with the cache tag
  return [...seen];
})();

/** Every page: path (URL without language prefix), file, template and meta. */
function pageList() {
  const list = [
    { id: 'home', path: '/', file: 'index.html', nav: '', render: (t) => pages.home(t, { shots: SHOTS }), title: (t) => t('meta.homeTitle'), desc: (t) => t('meta.homeDesc'), priority: '1.0' },
    { id: 'collections', path: '/collections.html', file: 'collections.html', nav: 'products', render: (t) => pages.collections(t), title: (t) => t('meta.collectionsTitle'), desc: (t) => t('meta.collectionsDesc'), priority: '0.9' },
    ...CATEGORIES.map((c) => ({
      id: 'collections', path: `/${c.slug}.html`, file: `${c.slug}.html`, nav: 'products', data: { cat: c.id },
      render: (t) => pages.collections(t, { cat: c.id }),
      title: (t) => `${t.pick(c.name)} | RIVOSHIELD`,
      desc: (t) => t('meta.categoryDesc', { name: t.pick(c.name) }), priority: '0.9',
    })),
    ...PRODUCTS.map((p) => ({
      id: 'product', path: `/products/${p.id}.html`, file: `products/${p.id}.html`, nav: 'products', data: { product: p.id }, product: p,
      render: (t) => pages.product(t, p),
      title: (t) => `${t.pick(p.name)} | RIVOSHIELD`,
      desc: (t) => t('meta.productDesc', { name: t.pick(p.name), short: t.pick(p.short) }), priority: p.status === 'available' ? '0.9' : '0.7',
      image: `/assets/img/og/${p.id}.jpg`,
    })),
    { id: 'vehicles', path: '/vehicles/', file: 'vehicles/index.html', nav: 'vehicles', render: (t) => pages.vehiclesIndex(t), title: (t) => `${t('mega.byVehicle')} | RIVOSHIELD`, desc: (t) => t('meta.collectionsDesc'), priority: '0.8' },
    ...VEHICLES.map((v) => ({
      id: 'vehicle', path: `/vehicles/${v.id}.html`, file: `vehicles/${v.id}.html`, nav: 'vehicles', data: { vehicle: v.id },
      render: (t) => pages.vehicle(t, v),
      title: (t) => t('meta.vehicleTitle', { vehicle: vehicleName(v) }),
      desc: (t) => t('meta.vehicleDesc', { vehicle: vehicleName(v) }), priority: '0.8',
    })),
    { id: 'builder', path: '/builder.html', file: 'builder.html', nav: 'builder', render: (t) => pages.builder(t), title: (t) => t('meta.builderTitle'), desc: (t) => t('meta.builderDesc'), priority: '0.8' },
    { id: 'about', path: '/about.html', file: 'about.html', nav: 'about', render: (t) => pages.about(t, { shots: SHOTS }), title: (t) => t('meta.aboutTitle'), desc: (t) => t('meta.aboutDesc'), priority: '0.6' },
    { id: 'contact', path: '/contact.html', file: 'contact.html', nav: 'contact', render: (t) => pages.contact(t), title: (t) => t('meta.contactTitle'), desc: (t) => t('meta.contactDesc'), priority: '0.7' },
    ...LEGAL_PAGES.map((k) => ({
      id: 'legal', path: LEGAL_PATHS[k], file: LEGAL_PATHS[k].slice(1), nav: '', data: { legal: k },
      render: (t) => pages.legal(t, k),
      title: (t) => (LEGAL[t.lang] || LEGAL.fr)[k].metaTitle, desc: (t) => (LEGAL[t.lang] || LEGAL.fr)[k].desc, priority: '0.3',
    })),
    { id: 'order', path: '/order.html', file: 'order.html', nav: '', render: (t) => pages.orderPage(t), title: (t) => t('meta.orderTitle'), desc: (t) => t('meta.homeDesc'), noindex: true },
    { id: 'admin', path: '/admin/', file: 'admin/index.html', nav: '', render: (t) => pages.adminPage(t), title: (t) => t('meta.adminTitle'), desc: (t) => t('meta.adminTitle'), noindex: true },
    { id: 'account', path: '/account.html', file: 'account.html', nav: '', render: (t) => pages.account(t), title: (t) => t('meta.accountTitle'), desc: (t) => t('meta.homeDesc'), noindex: true },
  ];
  return list;
}

function jsonLd(t, page) {
  const url = SITE + langPrefix(t.lang) + page.path;
  const org = {
    '@type': 'Organization', '@id': `${SITE}/#org`, name: 'RIVOSHIELD', url: SITE,
    logo: `${SITE}/assets/img/logo/rivoshield-logo-light-bg.png`,
    description: t('footer.about'),
    contactPoint: { '@type': 'ContactPoint', telephone: `+${CONFIG.whatsapp}`, contactType: 'sales', areaServed: 'MA', availableLanguage: ['fr', 'ar', 'en'] },
    sameAs: [CONFIG.instagram, CONFIG.facebook].filter(Boolean),
  };
  const graph = [org];
  if (page.id === 'home') {
    graph.push({ '@type': 'WebSite', '@id': `${SITE}/#site`, name: 'RIVOSHIELD', url: SITE, inLanguage: t.lang, publisher: { '@id': `${SITE}/#org` } });
  }
  if (page.id === 'home' || page.id === 'contact') {
    graph.push({ '@type': 'FAQPage', mainEntity: [1, 2, 3, 4, 5].map((i) => ({ '@type': 'Question', name: t(`faq.q${i}`), acceptedAnswer: { '@type': 'Answer', text: t(`faq.a${i}`) } })) });
  }
  if (page.product) {
    const p = page.product;
    graph.push({
      '@type': 'Product', name: t.pick(p.name), description: t.pick(p.desc), sku: `RS-${p.id}`, url,
      brand: { '@type': 'Brand', name: 'RIVOSHIELD' }, manufacturer: { '@id': `${SITE}/#org` },
      category: t.pick(CATEGORIES.find((c) => c.id === p.cat).name),
      image: (p.images || []).slice(0, 4).map((i) => `${SITE}${imgUrl(i)}`),
      countryOfOrigin: 'MA',
      ...(p.price ? { offers: { '@type': 'Offer', price: p.price, priceCurrency: 'MAD', availability: 'https://schema.org/MadeToOrder', url, seller: { '@id': `${SITE}/#org` } } } : {}),
    });
  }
  if (page.path !== '/') {
    graph.push({ '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: t('nav.home'), item: SITE + langPrefix(t.lang) + '/' },
      { '@type': 'ListItem', position: 2, name: page.title(t).split(' | ')[0], item: url },
    ] });
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
}

function head(t, page) {
  const url = SITE + langPrefix(t.lang) + page.path;
  const title = page.title(t);
  const desc = page.desc(t);
  const image = SITE + (page.image || '/assets/img/products/rack-8.jpg');
  const alternates = LANG_ORDER.map((l) => `<link rel="alternate" hreflang="${l}" href="${SITE}${langPrefix(l)}${page.path}">`).join('\n  ');
  return `<!DOCTYPE html>
<html lang="${t.lang}" dir="${t.dir}" data-theme="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <meta name="keywords" content="${esc(t('meta.keywords'))}">
  ${page.noindex ? '<meta name="robots" content="noindex, follow">' : '<meta name="robots" content="index, follow, max-image-preview:large">'}
  <link rel="canonical" href="${url}">${CONFIG.googleSiteVerification ? `\n  <meta name="google-site-verification" content="${CONFIG.googleSiteVerification}">` : ''}${CONFIG.bingSiteVerification ? `\n  <meta name="msvalidate.01" content="${CONFIG.bingSiteVerification}">` : ''}
  ${alternates}
  <link rel="alternate" hreflang="x-default" href="${SITE}${page.path}">
  <meta property="og:type" content="${page.product ? 'product' : 'website'}">
  <meta property="og:site_name" content="RIVOSHIELD">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${image}">
  <meta property="og:locale" content="${{ fr: 'fr_MA', en: 'en_US', ar: 'ar_MA' }[t.lang]}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="theme-color" content="#0b0c0e" media="(prefers-color-scheme: dark)">
  <meta name="theme-color" content="#f1f1ef" media="(prefers-color-scheme: light)">
  <link rel="icon" href="/favicon.ico" sizes="48x48">
  <link rel="icon" href="/assets/img/icon-96.png" type="image/png" sizes="96x96">
  <link rel="icon" href="/assets/img/icon-192.png" type="image/png" sizes="192x192">
  <link rel="icon" href="/assets/img/logo/rivoshield-mark-light-bg.svg" type="image/svg+xml" media="(prefers-color-scheme: light)">
  <link rel="icon" href="/assets/img/logo/rivoshield-mark-dark-bg.svg" type="image/svg+xml" media="(prefers-color-scheme: dark)">
  <link rel="apple-touch-icon" href="/assets/img/icon-192.png">
  <link rel="manifest" href="/site.webmanifest">
  <script>(function(){try{var s=localStorage.getItem('rs-theme');var m=window.matchMedia&&matchMedia('(prefers-color-scheme: light)').matches;document.documentElement.dataset.theme=s||(m?'light':'dark');}catch(e){}})();(function(){function q(e){var v=e.viewTransition;if(v){['ready','finished','updateCallbackDone'].forEach(function(k){v[k]&&v[k].catch(function(){});});}}addEventListener('pagereveal',q);addEventListener('pageswap',q);addEventListener('unhandledrejection',function(e){var r=e.reason;if(r&&r.name==='InvalidStateError'&&/Transition/.test(r.message||''))e.preventDefault();});})();</script>
  <link rel="preload" href="/assets/fonts/synth/Synth-Thin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/assets/fonts/ReadexPro-latin.woff2" as="font" type="font/woff2" crossorigin>${t.lang === 'ar' ? `
  <link rel="preload" href="/assets/fonts/ReadexPro-arabic.woff2" as="font" type="font/woff2" crossorigin>` : ''}
  <link rel="stylesheet" href="/assets/css/tokens.css?v=${VERSION}">
  <link rel="stylesheet" href="/assets/css/components.css?v=${VERSION}">
  <link rel="stylesheet" href="/assets/css/site.css?v=${VERSION}">
  <link rel="modulepreload" href="/assets/js/app.js?v=${VERSION}">
  <script type="application/ld+json">${jsonLd(t, page)}</script>
</head>`;
}

function renderPage(t, page) {
  const data = Object.entries(page.data || {}).map(([k, v]) => ` data-${k}="${v}"`).join('');
  return `${head(t, page)}
<body data-page="${page.id}"${data} id="top">
<div class="bg-fx" data-bg-fx aria-hidden="true"><canvas class="bg-fx__mesh" data-bg-mesh></canvas></div>
${header(t, page)}
<main id="main">
${page.render(t)}
</main>
${footer(t, page)}
${overlays(t)}
<script>${JSON.stringify(MODULES.map((m) => m.slice('assets/js/'.length)))}.forEach(function(m){var l=document.createElement('link');l.rel='modulepreload';l.href='/assets/js/'+m;document.head.append(l);});</script>
<script type="module" src="/assets/js/app.js?v=${VERSION}"></script>
</body>
</html>
`;
}

const written = new Set();
function write(file, content) {
  written.add(file);
  const full = join(ROOT, file);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, content);
}

const list = pageList();
let count = 0;
for (const lang of LANG_ORDER) {
  const t = makeT(lang);
  const prefix = lang === DEFAULT_LANG ? '' : `${lang}/`;
  for (const page of list) {
    write(prefix + page.file, renderPage(t, page)); count++;
  }
}

// 404 (GitHub Pages serves the root one for every missing URL)
{
  const t = makeT(DEFAULT_LANG);
  const page = { id: '404', path: '/404.html', nav: '', render: (tt) => pages.notFound(tt), title: (tt) => `${tt('notFound.title')} | RIVOSHIELD`, desc: (tt) => tt('meta.notFoundDesc'), noindex: true };
  write('404.html', renderPage(t, page));
}

// A product hidden or deleted in /admin/ must not stay online: drop product pages this build did not write
for (const lang of LANG_ORDER) {
  const dir = `${lang === DEFAULT_LANG ? '' : `${lang}/`}products`;
  if (!existsSync(join(ROOT, dir))) continue;
  for (const f of readdirSync(join(ROOT, dir))) if (f.endsWith('.html') && !written.has(`${dir}/${f}`)) { unlinkSync(join(ROOT, dir, f)); console.log(`removed ${dir}/${f}`); }
}

// Sitemap with language alternates
const urls = list.filter((p) => !p.noindex).map((p) => LANG_ORDER.map((l) => `  <url>
    <loc>${SITE}${langPrefix(l)}${p.path}</loc>
${LANG_ORDER.map((a) => `    <xhtml:link rel="alternate" hreflang="${a}" href="${SITE}${langPrefix(a)}${p.path}"/>`).join('\n')}
    <changefreq>weekly</changefreq>
    <priority>${p.priority || '0.5'}</priority>
  </url>`).join('\n')).join('\n');
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`);

console.log(`Built ${count + 1} pages and sitemap.xml`);
