/**
 * Layout views (pure string templates): header with mega menu and setup rail,
 * footer, overlays. Rendered at build time and enhanced by HeaderView.js.
 */
import { CONFIG } from '../../config.js';
import { LEGAL_PAGES, LEGAL_PATHS } from '../../data/legal-index.js';
import { VEHICLES, vehicleName } from '../../data/vehicles.js';
import { PRODUCTS, CATEGORIES, INTERESTS } from '../../data/products.js';
import { LANGS, LANG_ORDER, langPrefix } from '../../i18n/index.js';
import { vehicleVisual } from './vehicleVisual.js';
import { icon } from './icons.js';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Display text: escaped, and a hyphenated word (pick-up) is kept on one line. */
export const disp = (text) => esc(text).replace(/([\p{L}\d]+(?:-[\p{L}\d]+)+)/gu, '<span class="nw">$1</span>');

export const logo = (t, h = 40) => `<a class="logo" href="${t.url('/') }" aria-label="RIVOSHIELD ${esc(t('nav.home'))}">
  <img class="logo--on-dark" src="/assets/img/logo/rivoshield-logo-dark-bg.svg" alt="RIVOSHIELD" height="${h}" width="${Math.round(h * 2.95)}">
  <img class="logo--on-light" src="/assets/img/logo/rivoshield-logo-light-bg.svg" alt="RIVOSHIELD" height="${h}" width="${Math.round(h * 2.95)}">
</a>`;

export const sectionHead = (label, title, intro = '', cls = '') => `<header class="section-head ${cls}" data-reveal>
  <p class="rs-label">${esc(label)}</p>
  <h2 class="section-title">${disp(title)}</h2>
  ${intro ? `<p class="section-intro">${esc(intro)}</p>` : ''}
</header>`;

export const btn = (label, href, { variant = '', size = '', attrs = '', ico = '' } = {}) => {
  const cls = ['rs-btn', 'rs-fasteners', variant && `rs-btn--${variant}`, size && `rs-btn--${size}`].filter(Boolean).join(' ');
  const inner = `${esc(label)}${ico ? icon(ico) : ''}`;
  return href ? `<a class="${cls}" href="${href}" ${attrs}>${inner}</a>` : `<button type="button" class="${cls}" ${attrs}>${inner}</button>`;
};

function langSwitch(t, page, cls = '') {
  return `<div class="lang-switch ${cls}" role="group" aria-label="${esc(t('top.lang'))}">${LANG_ORDER.map((l) => {
    const href = `${langPrefix(l)}${page.path}`;
    const cur = l === t.lang ? ' aria-current="true"' : '';
    return `<a href="${href}" hreflang="${l}" lang="${l}" data-lang="${l}"${cur}>${LANGS[l].short === 'ع' ? 'ع' : LANGS[l].short}</a>`;
  }).join('<span aria-hidden="true">/</span>')}</div>`;
}

function megaMenu(t) {
  const acc = PRODUCTS.filter((p) => p.cat === 'accessories');
  const main = PRODUCTS.filter((p) => p.cat !== 'accessories');
  const tabs = [
    ['vehicles', t('mega.byVehicle'), t('mega.makes', { n: VEHICLES.length })],
    ['products', t('mega.byProduct'), t('mega.ranges', { n: CATEGORIES.length })],
    ['interests', t('mega.byInterest'), t('mega.activities', { n: INTERESTS.length })],
    ['accessories', t('mega.accessories'), t('mega.addons', { n: acc.length })],
  ];
  const vehicles = VEHICLES.map((v) => `<a class="mega-vehicle" href="${t.url(`/vehicles/${v.id}.html`)}" data-vehicle="${v.id}">
      ${vehicleVisual(v, { uid: `mega-${v.id}` })}
      <span class="mega-vehicle__name">${esc(vehicleName(v))}</span></a>`).join('');
  const cats = CATEGORIES.map((c) => `<a class="mega-tile" href="${t.url(`/${c.slug}.html`)}">${icon(c.icon)}<span>${esc(t.pick(c.name))}</span><small>${PRODUCTS.filter((p) => p.cat === c.id).length}</small></a>`).join('');
  const ints = INTERESTS.map((i) => `<a class="mega-tile" href="${t.url(`/collections.html?interest=${i.id}`)}">${icon('truck')}<span>${esc(t.pick(i.name))}</span><small>${PRODUCTS.filter((p) => p.interests.includes(i.id)).length}</small></a>`).join('');
  const accs = acc.concat(main.filter((p) => p.cat === 'custom')).map((p) => `<a class="mega-tile" href="${t.url(`/products/${p.id}.html`)}">${icon('plus')}<span>${esc(t.pick(p.name))}</span><small>${esc(t(`status.${p.status}`))}</small></a>`).join('');

  return `<div class="mega" id="mega" data-mega data-lenis-prevent hidden>
    <div class="mega__inner container">
      <div class="mega__tabs" role="tablist">
        ${tabs.map(([id, label, count], i) => `<button type="button" role="tab" class="mega__tab" data-mega-tab="${id}" aria-selected="${i === 0}">
          <span>${esc(label)}</span><small>${esc(count)}</small>${icon('chevron')}</button>`).join('')}
        <div class="mega__help rs-card rs-fasteners">
          <p class="mega__help-title">${esc(t('mega.notSure'))}</p>
          <p>${esc(t('mega.notSureText'))}</p>
          ${btn(t('mega.findMyTruck'), t.url('/builder.html'), { size: 'sm', ico: 'arrow' })}
        </div>
      </div>
      <div class="mega__panels">
        <section class="mega__panel" data-mega-panel="vehicles"><div class="mega__head"><p class="mega__title">${esc(t('mega.byVehicle'))}</p><a href="${t.url('/vehicles/')}" class="link-arrow" data-all-vehicles>${esc(t('mega.allVehicles'))} →</a></div><div class="mega-vehicles">${vehicles}</div></section>
        <section class="mega__panel" data-mega-panel="products" hidden><div class="mega__head"><p class="mega__title">${esc(t('mega.byProduct'))}</p><a href="${t.url('/collections.html')}" class="link-arrow">${esc(t('mega.allProducts'))} →</a></div><div class="mega-tiles">${cats}</div></section>
        <section class="mega__panel" data-mega-panel="interests" hidden><div class="mega__head"><p class="mega__title">${esc(t('mega.byInterest'))}</p></div><div class="mega-tiles">${ints}</div></section>
        <section class="mega__panel" data-mega-panel="accessories" hidden><div class="mega__head"><p class="mega__title">${esc(t('mega.accessories'))}</p></div><div class="mega-tiles">${accs}</div></section>
      </div>
    </div>
  </div>`;
}

export function header(t, page) {
  const nav = [
    ['builder', t.url('/builder.html'), t('nav.builder')],
    ['products', t.url('/collections.html'), t('nav.products'), 'products'],
    ['vehicles', t.url('/vehicles/'), t('nav.vehicles'), 'vehicles'],
    ['about', t.url('/about.html'), t('nav.workshop')],
  ];
  const mobileNav = [...nav, ['contact', t.url('/contact.html'), t('nav.contact')]];
  return `<a class="skip-link" href="#main">${esc(t('header.skip'))}</a>
<header class="site-header" data-header>
  <div class="container hdr">
    <button type="button" class="icon-btn hdr__burger" data-menu-open aria-label="${esc(t('header.menu'))}" aria-controls="mobile-menu" aria-expanded="false">${icon('menu')}</button>
    ${logo(t)}
    <button type="button" class="hdr__search" data-search-open aria-label="${esc(t('header.searchHint'))}">
      ${icon('search')}<span aria-hidden="true">${esc(t('header.searchShort'))}</span>
    </button>
    <nav class="hdr__nav" aria-label="Main">
      <ul>${nav.map(([id, href, label, mega]) => `<li><a href="${href}" class="hdr__link${page.nav === id ? ' is-active' : ''}"${page.nav === id ? ' aria-current="page"' : ''}${mega ? ` data-mega-open="${mega}" aria-haspopup="true" aria-expanded="false" aria-controls="mega"` : ''}>${esc(label)}</a></li>`).join('')}</ul>
    </nav>
    <div class="hdr__actions">
      <button type="button" class="garage-chip" data-garage-chip>
        <span class="garage-chip__icon" aria-hidden="true">${icon('pickup')}</span>
        <span class="garage-chip__text"><strong data-garage-name>${esc(t('header.chooseTruck'))}</strong></span>
      </button>
      <a class="icon-btn hdr__wa" href="https://wa.me/${CONFIG.whatsapp}" target="_blank" rel="noopener" aria-label="WhatsApp ${esc(CONFIG.whatsappDisplay)}">${icon('whatsapp')}</a>
      <a class="icon-btn" href="${t.url('/account.html')}" data-account-btn aria-label="${esc(t('header.account'))}">${icon('user')}<span class="icon-btn__dot" data-account-dot hidden></span></a>
      <button type="button" class="icon-btn" data-setup-open aria-label="${esc(t('header.setup'))}">${icon('bag')}<span class="badge" data-setup-count hidden>0</span></button>
      <span class="hdr__sep" aria-hidden="true"></span>
      ${langSwitch(t, page, 'hdr__lang')}
      <button type="button" class="icon-btn theme-toggle" data-theme-toggle aria-label="${esc(t('top.theme'))}">${icon('sun')}${icon('moon')}</button>
    </div>
  </div>
  ${megaMenu(t)}
</header>
<div class="mobile-menu" id="mobile-menu" data-mobile-menu hidden>
  <div class="mobile-menu__panel" data-lenis-prevent>
    <div class="mobile-menu__top">${logo(t, 32)}<button type="button" class="icon-btn" data-menu-close aria-label="${esc(t('header.close'))}">${icon('close')}</button></div>
    <div class="mobile-menu__tools">
      <button type="button" class="mobile-menu__tool" data-search-open data-menu-close>${icon('search')}<span>${esc(t('header.searchShort'))}</span></button>
      <button type="button" class="mobile-menu__tool" data-setup-open data-menu-close>${icon('bag')}<span>${esc(t('header.setup'))}</span><span class="badge" data-setup-count hidden>0</span></button>
      <a class="mobile-menu__tool" href="${t.url('/account.html')}">${icon('user')}<span>${esc(t('header.account'))}</span></a>
    </div>
    <nav aria-label="Mobile"><ul>${mobileNav.map(([id, href, label]) => `<li><a href="${href}"${page.nav === id ? ' aria-current="page"' : ''}>${esc(label)}${icon('chevron')}</a></li>`).join('')}</ul></nav>
    <div class="mobile-menu__foot">${langSwitch(t, page)}<button type="button" class="icon-btn theme-toggle" data-theme-toggle aria-label="${esc(t('top.theme'))}">${icon('sun')}${icon('moon')}</button></div>
    <a class="rs-btn rs-btn--blue rs-fasteners mobile-menu__wa" href="https://wa.me/${CONFIG.whatsapp}" target="_blank" rel="noopener">${icon('whatsapp')}<span dir="ltr">${esc(CONFIG.whatsappDisplay)}</span></a>
  </div>
</div>`;
}

export function overlays(t) {
  return `
<div class="drawer" data-setup-drawer hidden aria-hidden="true">
  <div class="drawer__veil" data-drawer-close></div>
  <aside class="drawer__panel" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
    <header class="drawer__head"><h2 id="drawer-title">${esc(t('header.setup'))}</h2><button type="button" class="icon-btn" data-drawer-close aria-label="${esc(t('header.close'))}">${icon('close')}</button></header>
    <div class="drawer__stage" data-drawer-truck></div>
    <div class="drawer__body" data-drawer-body data-lenis-prevent></div>
    <footer class="drawer__foot">
      ${btn(t('rail.go'), t.url('/builder.html'), { size: 'sm', variant: 'outline', attrs: 'data-drawer-builder' })}
      ${btn(t('btn.whatsapp'), t.url('/builder.html#send'), { variant: 'blue', size: 'sm', ico: 'whatsapp', attrs: 'data-drawer-send' })}
    </footer>
  </aside>
</div>
<div class="search" data-search hidden>
  <div class="search__veil" data-search-close></div>
  <div class="search__panel rs-card" role="dialog" aria-modal="true" aria-label="${esc(t('header.searchHint'))}">
    <label class="search__field">${icon('search')}<input type="search" data-search-input placeholder="${esc(t('header.searchHint'))}" autocomplete="off"><kbd data-search-close>Esc</kbd></label>
    <ul class="search__results" data-search-results role="listbox" data-lenis-prevent></ul>
  </div>
</div>
<div class="modal" data-auth-modal hidden>
  <div class="modal__veil" data-auth-close></div>
  <div class="modal__panel rs-card rs-fasteners" role="dialog" aria-modal="true" aria-labelledby="auth-title" data-auth-root></div>
</div>
<div class="toasts" data-toasts aria-live="polite"></div>`;
}

export function footer(t, page) {
  const year = 2026;
  return `<footer class="site-footer">
  <div class="container">
    <div class="footer__cols">
      <div class="footer__brand">${logo(t, 44)}<p>${esc(t('footer.about'))}</p>
        <a class="rs-btn rs-btn--sm rs-btn--outline rs-fasteners" href="https://wa.me/${CONFIG.whatsapp}" target="_blank" rel="noopener">${icon('whatsapp')} WhatsApp</a></div>
      <details class="footer__col" open><summary><h2>${esc(t('footer.products'))}</h2>${icon('plus')}</summary><ul>${CATEGORIES.map((c) => `<li><a href="${t.url(`/${c.slug}.html`)}">${esc(t.pick(c.name))}</a></li>`).join('')}</ul></details>
      <details class="footer__col" open><summary><h2>${esc(t('nav.vehicles'))}</h2>${icon('plus')}</summary><ul>${VEHICLES.filter((v) => v.popular).map((v) => `<li><a href="${t.url(`/vehicles/${v.id}.html`)}">${esc(vehicleName(v))}</a></li>`).join('')}</ul></details>
      <details class="footer__col" open><summary><h2>${esc(t('footer.company'))}</h2>${icon('plus')}</summary><ul>
        <li><a href="${t.url('/about.html')}">${esc(t('nav.workshop'))}</a></li>
        <li><a href="${t.url('/builder.html')}">${esc(t('nav.builder'))}</a></li>
        <li><a href="${t.url('/contact.html#faq')}">FAQ</a></li>
        <li><a href="${t.url('/account.html')}">${esc(t('header.account'))}</a></li>
</ul></details>
      <details class="footer__col" open><summary><h2>${esc(t('footer.contact'))}</h2>${icon('plus')}</summary><ul>
        <li><a href="https://wa.me/${CONFIG.whatsapp}" target="_blank" rel="noopener">${icon('whatsapp')} ${esc(CONFIG.whatsappDisplay)}</a></li>
        <li><a href="mailto:${CONFIG.email}">${icon('mail')} ${esc(CONFIG.email)}</a></li>
        ${CONFIG.instagram ? `<li><a href="${CONFIG.instagram}" target="_blank" rel="noopener">${icon('instagram')} Instagram</a></li>` : ''}
        ${CONFIG.facebook ? `<li><a href="${CONFIG.facebook}" target="_blank" rel="noopener">${icon('facebook')} Facebook</a></li>` : ''}
        <li><span>${icon('pin')} ${esc(t('contact.where'))} · ${esc(t('hero.where'))}</span></li></ul></details>
    </div>
    <nav class="footer__legal" aria-label="${esc(t('footer.legal'))}"><ul>${LEGAL_PAGES.map((k) => `<li><a href="${t.url(LEGAL_PATHS[k])}">${esc(t(`legal.${k}`))}</a></li>`).join('')}</ul></nav>
    <div class="footer__base footer__plate">
      <span>© ${year} RIVOSHIELD. ${esc(t('footer.rights'))}</span>
      ${langSwitch(t, page)}
      <a href="#top" class="link-arrow" data-to-top>${esc(t('footer.top'))}</a>
    </div>
  </div>
</footer>`;
}
