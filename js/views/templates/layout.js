/**
 * Layout views (pure string templates): header with mega menu and setup rail,
 * footer, overlays. Rendered at build time and enhanced by HeaderView.js.
 */
import { CONFIG } from '../../config.js';
import { VEHICLES, vehicleName } from '../../data/vehicles.js';
import { PRODUCTS, CATEGORIES, INTERESTS } from '../../data/products.js';
import { LANGS, LANG_ORDER, langPrefix } from '../../i18n/index.js';
import { renderTruck } from './truck.js';
import { icon } from './icons.js';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const logo = (t, h = 40) => `<a class="logo" href="${t.url('/') }" aria-label="RIVOSHIELD ${esc(t('nav.home'))}">
  <img class="logo--on-dark" src="/assets/img/logo/rivoshield-logo-dark-bg.svg" alt="RIVOSHIELD" height="${h}" width="${Math.round(h * 2.95)}">
  <img class="logo--on-light" src="/assets/img/logo/rivoshield-logo-light-bg.svg" alt="RIVOSHIELD" height="${h}" width="${Math.round(h * 2.95)}">
</a>`;

export const sectionHead = (label, title, intro = '', cls = '') => `<header class="section-head ${cls}" data-reveal>
  <p class="rs-label">${esc(label)}</p>
  <h2 class="section-title">${esc(title)}</h2>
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
      <span class="mega-vehicle__make">${esc(v.make)}</span>
      ${renderTruck({ vehicle: v, uid: `mega-${v.id}`, label: vehicleName(v) })}
      <span class="mega-vehicle__name">${esc(vehicleName(v))}</span></a>`).join('');
  const cats = CATEGORIES.map((c) => `<a class="mega-tile" href="${t.url(`/${c.slug}.html`)}">${icon(c.icon)}<span>${esc(t.pick(c.name))}</span><small>${PRODUCTS.filter((p) => p.cat === c.id).length}</small></a>`).join('');
  const ints = INTERESTS.map((i) => `<a class="mega-tile" href="${t.url(`/collections.html?interest=${i.id}`)}">${icon('truck')}<span>${esc(t.pick(i.name))}</span><small>${PRODUCTS.filter((p) => p.interests.includes(i.id)).length}</small></a>`).join('');
  const accs = acc.concat(main.filter((p) => p.cat === 'custom')).map((p) => `<a class="mega-tile" href="${t.url(`/products/${p.id}.html`)}">${icon('plus')}<span>${esc(t.pick(p.name))}</span><small>${esc(t(`status.${p.status}`))}</small></a>`).join('');

  return `<div class="mega" id="mega" data-mega hidden>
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
        <section class="mega__panel" data-mega-panel="vehicles"><header><h3>${esc(t('mega.byVehicle'))}</h3><a href="${t.url('/vehicles/')}" class="link-arrow" data-all-vehicles>${esc(t('mega.allVehicles'))} →</a></header><div class="mega-vehicles">${vehicles}</div></section>
        <section class="mega__panel" data-mega-panel="products" hidden><header><h3>${esc(t('mega.byProduct'))}</h3><a href="${t.url('/collections.html')}" class="link-arrow">${esc(t('mega.allProducts'))} →</a></header><div class="mega-tiles">${cats}</div></section>
        <section class="mega__panel" data-mega-panel="interests" hidden><header><h3>${esc(t('mega.byInterest'))}</h3></header><div class="mega-tiles">${ints}</div></section>
        <section class="mega__panel" data-mega-panel="accessories" hidden><header><h3>${esc(t('mega.accessories'))}</h3></header><div class="mega-tiles">${accs}</div></section>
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
  return `<a class="skip-link" href="#main">Skip to content</a>
<div class="topbar">
  <div class="container topbar__inner">
    <p class="topbar__made"><span class="topbar__plus" aria-hidden="true">+</span>${esc(t('top.made'))}</p>
    <a class="topbar__wa" href="https://wa.me/${CONFIG.whatsapp}" target="_blank" rel="noopener">${icon('whatsapp')}<span>${esc(CONFIG.whatsappDisplay)}</span></a>
    <span class="topbar__reply">${esc(t('top.reply'))}</span>
    <a class="topbar__link" href="${t.url('/contact.html')}">${esc(t('nav.contact'))}</a>
    ${langSwitch(t, page)}
    <button type="button" class="icon-btn theme-toggle" data-theme-toggle aria-label="${esc(t('top.theme'))}">${icon('sun')}${icon('moon')}</button>
  </div>
</div>
<header class="site-header" data-header>
  <div class="container hdr">
    <button type="button" class="icon-btn hdr__burger" data-menu-open aria-label="${esc(t('header.menu'))}" aria-controls="mobile-menu" aria-expanded="false">${icon('menu')}</button>
    ${logo(t)}
    <button type="button" class="hdr__search" data-search-open aria-label="${esc(t('header.searchHint'))}">
      <span>${esc(t('header.search'))}</span>${icon('search')}<kbd>Ctrl K</kbd>
    </button>
    <nav class="hdr__nav" aria-label="Main">
      <ul>${nav.map(([id, href, label, mega]) => `<li><a href="${href}" class="hdr__link${page.nav === id ? ' is-active' : ''}"${page.nav === id ? ' aria-current="page"' : ''}${mega ? ` data-mega-open="${mega}" aria-haspopup="true" aria-expanded="false" aria-controls="mega"` : ''}>${esc(label)}</a></li>`).join('')}</ul>
    </nav>
    <div class="hdr__actions">
      <button type="button" class="garage-chip" data-garage-chip aria-label="${esc(t('header.myTruck'))}">
        <span class="garage-chip__truck" data-garage-truck aria-hidden="true"></span>
        <span class="garage-chip__text"><small>${esc(t('header.myTruck'))}</small><strong data-garage-name>${esc(t('header.chooseTruck'))}</strong></span>
        ${icon('edit')}
      </button>
      <a class="icon-btn" href="${t.url('/account.html')}" data-account-btn aria-label="${esc(t('header.account'))}">${icon('user')}<span class="icon-btn__dot" data-account-dot hidden></span></a>
      <button type="button" class="icon-btn" data-setup-open aria-label="${esc(t('header.setup'))}">${icon('bag')}<span class="badge" data-setup-count hidden>0</span></button>
      ${btn(`+ ${t('header.quote')}`, t.url('/contact.html#quote'), { variant: 'blue', size: 'sm', attrs: 'data-quote-btn' })}
    </div>
  </div>
  ${megaMenu(t)}
  <div class="rail" data-rail>
    <div class="container rail__inner">
      <span class="rail__title">${esc(t('rail.title'))}</span>
      <ol class="rail__steps">
        <li data-rail-step="truck"><span class="rail__num">1</span><span class="rail__lbl">${esc(t('rail.truck'))}</span><strong data-rail-truck>${esc(t('rail.none'))}</strong></li>
        <li data-rail-step="parts"><span class="rail__num">2</span><span class="rail__lbl">${esc(t('rail.parts'))}</span><strong data-rail-parts>0</strong></li>
        <li data-rail-step="quote"><span class="rail__num">3</span><span class="rail__lbl">${esc(t('rail.quote'))}</span></li>
      </ol>
      <a class="rail__go" href="${t.url('/builder.html')}" data-rail-go>${esc(t('rail.go'))} ${icon('arrow')}</a>
      <span class="rail__progress" aria-hidden="true"><span data-rail-bar></span></span>
    </div>
  </div>
</header>
<div class="mobile-menu" id="mobile-menu" data-mobile-menu hidden>
  <div class="mobile-menu__panel">
    <div class="mobile-menu__top">${logo(t, 32)}<button type="button" class="icon-btn" data-menu-close aria-label="${esc(t('header.close'))}">${icon('close')}</button></div>
    <nav aria-label="Mobile"><ul>${mobileNav.map(([id, href, label]) => `<li><a href="${href}"${page.nav === id ? ' aria-current="page"' : ''}>${esc(label)}${icon('chevron')}</a></li>`).join('')}
      <li><a href="${t.url('/account.html')}">${esc(t('header.account'))}${icon('chevron')}</a></li></ul></nav>
    <div class="mobile-menu__foot">${langSwitch(t, page)}<a class="topbar__wa" href="https://wa.me/${CONFIG.whatsapp}" target="_blank" rel="noopener">${icon('whatsapp')} ${esc(CONFIG.whatsappDisplay)}</a></div>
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
    <div class="drawer__body" data-drawer-body></div>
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
    <ul class="search__results" data-search-results role="listbox"></ul>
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
        <a class="rs-btn rs-btn--sm rs-fasteners" href="https://wa.me/${CONFIG.whatsapp}" target="_blank" rel="noopener">${icon('whatsapp')} WhatsApp</a></div>
      <div><h3>${esc(t('footer.products'))}</h3><ul>${CATEGORIES.map((c) => `<li><a href="${t.url(`/${c.slug}.html`)}">${esc(t.pick(c.name))}</a></li>`).join('')}</ul></div>
      <div><h3>${esc(t('nav.vehicles'))}</h3><ul>${VEHICLES.filter((v) => v.popular).map((v) => `<li><a href="${t.url(`/vehicles/${v.id}.html`)}">${esc(vehicleName(v))}</a></li>`).join('')}</ul></div>
      <div><h3>${esc(t('footer.company'))}</h3><ul>
        <li><a href="${t.url('/about.html')}">${esc(t('nav.workshop'))}</a></li>
        <li><a href="${t.url('/builder.html')}">${esc(t('nav.builder'))}</a></li>
        <li><a href="${t.url('/contact.html#faq')}">FAQ</a></li>
        <li><a href="${t.url('/account.html')}">${esc(t('header.account'))}</a></li></ul></div>
      <div><h3>${esc(t('footer.contact'))}</h3><ul>
        <li><a href="https://wa.me/${CONFIG.whatsapp}" target="_blank" rel="noopener">${icon('whatsapp')} ${esc(CONFIG.whatsappDisplay)}</a></li>
        <li><a href="mailto:${CONFIG.email}">${icon('mail')} ${esc(CONFIG.email)}</a></li>
        ${CONFIG.instagram ? `<li><a href="${CONFIG.instagram}" target="_blank" rel="noopener">${icon('instagram')} Instagram</a></li>` : ''}
        <li><span>${icon('pin')} ${esc(t('contact.where'))} · Maroc</span></li></ul></div>
    </div>
    <div class="footer__base">
      <span>© ${year} RIVOSHIELD. ${esc(t('footer.rights'))}</span>
      ${langSwitch(t, page)}
      <a href="#top" class="link-arrow" data-to-top>${esc(t('footer.top'))} ↑</a>
    </div>
  </div>
</footer>`;
}
