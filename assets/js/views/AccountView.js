import { qs, on } from '../core/dom.js';
import { AuthFormView } from './AuthFormView.js';
import { renderTruck } from './templates/truck.js';
import { productCard } from './templates/components.js';
import { VEHICLES, PAINTS, vehicleName } from '../data/vehicles.js';
import { productById } from '../data/products.js';
import { icon } from './templates/icons.js';
import { esc, btn } from './templates/layout.js';
import { CONFIG } from '../config.js';
import { cloudFor } from '../services/CloudService.js';
import { PHASE_LABEL } from '../data/orders.js';
import { formatDH } from '../data/products.js';

const SECTIONS = [
  ['overview', 'grid'],
  ['orders', 'bag'], ['profile', 'user'], ['privacy', 'shield'], ['help', 'help'], ['about', 'info'],
];
const PROVIDER_NAME = { 'google.com': 'Google', 'microsoft.com': 'Microsoft', 'facebook.com': 'Facebook', 'apple.com': 'Apple', password: 'email' };
const ERR = { invalid: 'auth.errInvalid', network: 'auth.errNetwork', 'too-many': 'auth.errTooMany', cancelled: 'settings.cancelled', unavailable: 'auth.localMode' };

/**
 * Account page.
 * Guests: the sign-in / create-account form.
 * Members: a side menu (like app settings) with five sections, kept in the address bar (#profile…):
 * Overview (garage, setup, saved parts, quotes) · Profile & security · Data & privacy
 * (download, clear this device, privacy policy, delete account) · Help & support · About RIVOSHIELD.
 */
export class AccountView {
  constructor(root, t, { user, garage, setup, userData }) {
    Object.assign(this, { root, t, user, garage, setup, userData });
    user.subscribe(() => this.render());
    userData.subscribe(() => this.render());
    garage.subscribe(() => this.render());
    setup.subscribe(() => this.render());
    on(root, 'click', (e) => this.onClick(e));
    on(root, 'submit', (e) => this.onSubmit(e));
    window.addEventListener('hashchange', () => { if (this.mode === 'member') this.render(); });
    this.render();
  }
  get section() {
    const h = location.hash.slice(1);
    return SECTIONS.some(([id]) => id === h) ? h : 'overview';
  }
  render() {
    const { t, user } = this;
    // first visit: show the sign-in form at once instead of waiting for the sign-in service
    if (!user.ready && user.maybeSignedIn) { this.root.innerHTML = ''; return; }
    if (!user.signedIn) {
      if (this.mode === 'guest') return;
      this.mode = 'guest';
      const title = qs('[data-account-title]');
      if (title) title.textContent = t('account.title');
      const v = this.garage.vehicle;
      const keeps = [['truck', t('account.garage')], ['grid', t('account.setup')], ['heart', t('account.favorites')], ['bag', t('order.mine')]];
      this.root.innerHTML = `<div class="account-guest-wrap">
        <div class="account-guest rs-card rs-fasteners" style="padding:var(--space-5)" data-auth-inline></div>
        <aside class="account-keeps" aria-labelledby="keeps-t">
          <p class="rs-label" id="keeps-t">${esc(t('account.keepsT'))}</p>
          <p class="account-keeps__p">${esc(t('account.keepsP'))}</p>
          <ul class="account-keeps__list">${keeps.map(([ic, label]) => `<li>${icon(ic)}<span>${esc(label)}</span></li>`).join('')}</ul>
          <div class="account-keeps__truck" aria-hidden="true">${renderTruck({ vehicle: v || VEHICLES[0], paint: this.garage.currentPaint, ghost: !v, uid: 'ak', label: '' })}</div>
        </aside>
      </div>`;
      new AuthFormView(qs('[data-auth-inline]', this.root), t, user, { onDone: (u) => this.onSignedIn?.(u) });
      return;
    }
    this.mode = 'member';
    const u = user.user;
    this.watchOrders(u);
    this.checkAdmin(u);
    const sec = this.section;
    qs('[data-account-title]').textContent = t('account.hello', { name: u.name });
    this.root.innerHTML = `<div class="account-grid">
      <aside class="account-side rs-card rs-fasteners">
        ${this.avatar(u)}
        <div><strong>${esc(u.name)}</strong><br><small class="muted">${esc(u.email || '')}</small></div>
        <nav class="account-nav" aria-label="${esc(t('header.account'))}">
          ${SECTIONS.map(([id, ico]) => `<a href="#${id}" class="account-nav__item${id === sec ? ' is-active' : ''}"${id === sec ? ' aria-current="page"' : ''}>${icon(ico)}<span>${esc(t(`settings.nav.${id}`))}</span>${icon('chevron')}</a>`).join('')}
          ${this.isAdmin ? `<a href="/admin/" class="account-nav__item account-nav__item--admin" hreflang="fr">${icon('gear')}<span>${esc(t('settings.nav.admin'))}</span>${icon('chevron')}</a>` : ''}
        </nav>
        <button type="button" class="rs-btn rs-btn--outline rs-btn--sm rs-fasteners" data-signout>${icon('logout')} ${esc(t('auth.signOut'))}</button>
      </aside>
      <div class="account-main" data-section="${sec}">${this[sec](u)}</div>
    </div>`;
    this.onRendered?.(this.root);
  }
  avatar(u) {
    return `<span class="avatar">${u.photo ? `<img src="${esc(u.photo)}" alt="" referrerpolicy="no-referrer">` : esc((u.name || '?').slice(0, 1).toUpperCase())}</span>`;
  }
  date(iso) {
    const { t } = this;
    return iso ? new Date(iso).toLocaleDateString(t.lang === 'ar' ? 'ar-MA' : t.lang === 'fr' ? 'fr-MA' : 'en-GB') : '';
  }
  /** One settings row: icon, title, hint, and an action (link or button) on the end side. */
  row({ ico, title, hint = '', action = '', href = '', attrs = '', danger = false }) {
    const inner = `${icon(ico)}<span class="set-row__text"><strong>${esc(title)}</strong>${hint ? `<small>${esc(hint)}</small>` : ''}</span>${action || (href || attrs ? icon('chevron') : '')}`;
    const cls = `set-row${danger ? ' set-row--danger' : ''}`;
    if (href) return `<a class="${cls}" href="${esc(href)}" ${attrs}>${inner}</a>`;
    if (attrs) return `<button type="button" class="${cls}" ${attrs}>${inner}</button>`;
    return `<div class="${cls}">${inner}</div>`;
  }
  card(title, body, intro = '') {
    return `<section class="account-card rs-card rs-fasteners"><h2>${esc(title)}</h2>${intro ? `<p class="set-intro">${esc(intro)}</p>` : ''}${body}</section>`;
  }

  /** Admins (Firestore admins/{uid}) get a link to /admin/ in the side menu. */
  async checkAdmin(u) {
    if (this.adminUid === u.uid) return;
    this.adminUid = u.uid;
    this.isAdmin = false;
    const yes = await cloudFor(this.user).isAdmin(u.uid).catch(() => false);
    if (yes && this.adminUid === u.uid && this.mode === 'member') { this.isAdmin = true; this.render(); }
  }

  /** Live list of this account's orders (cloud), shown in Overview and Orders. */
  watchOrders(u) {
    if (this.ordersUid === u.uid) return;
    this.offOrders?.();
    this.ordersUid = u.uid;
    this.myOrders = null;
    this.offOrders = cloudFor(this.user).watchMyOrders(u.uid, (list) => { this.myOrders = list; if (['overview', 'orders'].includes(this.section)) this.render(); }, () => { this.myOrders = []; });
  }
  orderList(list) {
    const { t } = this;
    if (!list) return `<p class="muted" role="status">…</p>`;
    if (!list.length) return `<p class="empty-state">${esc(t('order.none'))}</p>${btn(t('builder.title'), t.url('/builder.html'), { size: 'sm', ico: 'arrow' })}`;
    return `<ul class="my-orders">${list.map((o) => `<li><a class="my-order" href="${t.url('/order.html')}?id=${encodeURIComponent(o.id)}">
      <span class="my-order__top"><strong><bdi dir="ltr">${esc(o.number)}</bdi></strong><span class="status-pill status-pill--${o.status}">${esc(t.pick(PHASE_LABEL[o.status]))}</span></span>
      <span class="muted">${esc(this.date(o.createdAt))} · ${esc(o.vehicle?.name || '')} · ${o.total == null ? esc(t('order.onQuote')) : esc(formatDH(o.total, t.lang))}</span>
      ${o.priceState === 'quoted' && o.status !== 'cancelled' ? `<span class="my-order__flag">${esc(t('order.quotedT'))}</span>` : ''}</a></li>`).join('')}</ul>`;
  }
  orders() {
    return this.card(this.t('order.mine'), this.orderList(this.myOrders));
  }

  /* ---------- sections ---------- */
  overview() {
    const { t, garage, setup, userData } = this;
    const v = garage.vehicle;
    const favs = userData.data.favorites.map(productById).filter(Boolean);
    return `
      ${this.card(t('account.garage'), v ? `<div class="stage"><div class="stage__truck">${renderTruck({ vehicle: v, paint: garage.currentPaint, parts: [], uid: 'acc' })}</div></div>
        <p><strong>${esc(vehicleName(v))}</strong> · <bdi dir="ltr">${esc(v.years)}</bdi> · ${esc(t.pick(PAINTS[garage.currentPaint]?.label))}</p>
        ${btn(t('account.open'), t.url('/builder.html#parts'), { size: 'sm', ico: 'arrow' })}`
        : `<p class="empty-state">${esc(t('account.noTruck'))}</p>${btn(t('header.chooseTruck'), t.url('/builder.html'), { size: 'sm', ico: 'arrow' })}`)}
      ${this.card(t('account.setup'), setup.count ? `<ul class="summary">${setup.products.map((p) => `<li><span>${esc(t.pick(p.name))}</span><span>${esc(t(`status.${p.status}`))}</span></li>`).join('')}</ul>${btn(t('order.send'), t.url('/builder.html#send'), { size: 'sm', variant: 'blue', ico: 'arrow' })}`
        : `<p class="empty-state">${esc(t('builder.empty'))}</p>`)}
      ${this.card(t('account.favorites'), favs.length ? `<div class="product-grid product-grid--shop">${favs.map((p) => productCard(p, t)).join('')}</div>` : `<p class="empty-state">${esc(t('account.noFav'))}</p>`)}
      ${this.card(t('order.mine'), `${this.orderList(this.myOrders?.slice(0, 3))}${this.myOrders?.length > 3 ? `<p><a class="link-arrow" href="#orders">${esc(t('order.all'))}</a></p>` : ''}`)}`;
  }
  profile(u) {
    const { t } = this;
    const pw = u.provider === 'password';
    const method = PROVIDER_NAME[u.provider] || u.provider;
    const langs = [['fr', 'Français', ''], ['en', 'English', '/en'], ['ar', 'العربية', '/ar']];
    const theme = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
    return `
      ${this.card(t('settings.profile.title'), `
        <form class="set-form" data-name-form>
          <label class="rs-field-label" for="set-name">${esc(t('auth.name'))}</label>
          <div class="set-inline"><input class="rs-input" id="set-name" name="name" value="${esc(u.name || '')}" autocomplete="name" required maxlength="60">
          <button type="submit" class="rs-btn rs-btn--sm rs-fasteners">${esc(t('settings.save'))}</button></div>
          <p class="auth__msg" data-msg="name" role="status"></p>
        </form>
        ${this.row({ ico: 'mail', title: u.email || '-', hint: u.local ? t('auth.localMode') : u.verified === false ? t('settings.profile.unverified') : t('settings.profile.verified'),
          action: !u.local && u.verified === false ? `<span class="set-row__action">${esc(t('settings.profile.resend'))}</span>` : '', attrs: !u.local && u.verified === false ? 'data-act="verify"' : '' })}
        ${u.created ? this.row({ ico: 'user', title: t('account.since', { date: this.date(u.created) }) }) : ''}
        <p class="auth__msg" data-msg="verify" role="status"></p>`)}
      ${this.card(t('settings.security.title'), `
        ${this.row({ ico: 'key', title: t('settings.security.method'), hint: pw ? t('settings.security.methodEmail') : t('settings.security.methodSocial', { provider: method }), })}
        ${pw && !u.local ? this.row({ ico: 'lock', title: t('settings.security.password'), hint: t('settings.security.passwordHint'), attrs: 'data-act="password"' }) : ''}
        ${!pw ? `<p class="set-note">${esc(t('settings.security.socialNote', { provider: method }))}</p>` : ''}
        ${this.row({ ico: 'logout', title: t('auth.signOut'), hint: t('settings.security.signOutHint'), attrs: 'data-signout' })}
        <p class="auth__msg" data-msg="password" role="status"></p>`)}
      ${this.card(t('settings.prefs.title'), `
        <div class="set-row">${icon('globe')}<span class="set-row__text"><strong>${esc(t('settings.prefs.language'))}</strong></span>
          <span class="set-seg">${langs.map(([l, name, pre]) => `<a href="${pre}/account.html#profile" hreflang="${l}"${t.lang === l ? ' aria-current="true"' : ''}>${name}</a>`).join('')}</span></div>
        <div class="set-row">${icon(theme === 'light' ? 'sun' : 'moon')}<span class="set-row__text"><strong>${esc(t('settings.prefs.theme'))}</strong></span>
          <span class="set-seg">${['light', 'dark'].map((m) => `<button type="button" data-theme-set="${m}"${theme === m ? ' aria-current="true"' : ''}>${esc(t(`settings.prefs.${m}`))}</button>`).join('')}</span></div>`)}`;
  }
  privacy(u) {
    const { t } = this;
    const pw = u.provider === 'password';
    return `
      ${this.card(t('settings.data.title'), `
        ${this.row({ ico: 'download', title: t('settings.data.download'), hint: t('settings.data.downloadHint'), attrs: 'data-act="export"' })}
        ${this.row({ ico: 'trash', title: t('settings.data.clear'), hint: t('settings.data.clearHint'), attrs: 'data-act="clear"' })}
        ${this.row({ ico: 'shield', title: t('settings.data.policy'), hint: t('settings.data.policyHint'), href: t.url('/privacy.html') })}`, t('settings.data.intro'))}
      ${this.card(t('settings.delete.title'), `
        <p class="set-intro">${esc(t('settings.delete.intro'))}</p>
        <ul class="set-list">${[1, 2, 3].map((i) => `<li>${esc(t(`settings.delete.l${i}`))}</li>`).join('')}</ul>
        <details class="set-danger" data-delete-box>
          <summary class="rs-btn rs-btn--sm rs-btn--danger rs-fasteners">${icon('trash')} ${esc(t('settings.delete.open'))}</summary>
          <form class="set-form" data-delete-form>
            ${pw ? `<label class="rs-field-label" for="del-pw">${esc(t('settings.delete.password'))}</label>
              <input class="rs-input" id="del-pw" name="password" type="password" autocomplete="current-password" dir="ltr" required>`
              : `<p class="set-note">${esc(t('settings.delete.reauth', { provider: PROVIDER_NAME[u.provider] || u.provider }))}</p>`}
            <label class="set-check"><input type="checkbox" name="ok" required> <span>${esc(t('settings.delete.confirm'))}</span></label>
            <p class="auth__msg" data-msg="delete" role="alert"></p>
            <button type="submit" class="rs-btn rs-btn--sm rs-btn--danger rs-fasteners">${esc(t('settings.delete.button'))}</button>
          </form>
        </details>`)}`;
  }
  help() {
    const { t } = this;
    const wa = (text) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;
    const report = `mailto:${CONFIG.email}?subject=${encodeURIComponent(t('settings.help.reportSubject'))}&body=${encodeURIComponent(`${t('settings.help.reportBody')}\n\n—\n${location.href}\n${navigator.userAgent}`)}`;
    return `
      ${this.card(t('settings.help.title'), `
        ${this.row({ ico: 'whatsapp', title: t('settings.help.whatsapp'), hint: `${CONFIG.whatsappDisplay} · ${t('contact.hours')}`, href: wa(t('settings.help.waText')), attrs: 'target="_blank" rel="noopener"' })}
        ${this.row({ ico: 'mail', title: t('settings.help.email'), hint: CONFIG.email, href: `mailto:${CONFIG.email}` })}
        ${this.row({ ico: 'help', title: t('settings.help.faq'), hint: t('settings.help.faqHint'), href: t.url('/contact.html#faq') })}
        ${this.row({ ico: 'truck', title: t('settings.help.builder'), hint: t('settings.help.builderHint'), href: t.url('/builder.html') })}
        ${this.row({ ico: 'pin', title: t('settings.help.workshop'), hint: t('contact.hours'), href: t.url('/contact.html') })}`, t('settings.help.intro'))}
      ${this.card(t('settings.help.problem'), `
        ${this.row({ ico: 'edit', title: t('settings.help.report'), hint: t('settings.help.reportHint'), href: report })}
        ${this.row({ ico: 'lock', title: t('settings.help.account'), hint: t('settings.help.accountHint'), href: wa(t('settings.help.accountText')), attrs: 'target="_blank" rel="noopener"' })}`)}`;
  }
  about() {
    const { t } = this;
    return `
      ${this.card(t('settings.about.title'), `
        <p class="set-intro">${esc(t('footer.about'))}</p>
        ${this.row({ ico: 'cad', title: t('settings.about.workshop'), hint: t('settings.about.workshopHint'), href: t.url('/about.html') })}
        ${this.row({ ico: 'rack', title: t('settings.about.products'), hint: t('settings.about.productsHint'), href: t.url('/collections.html') })}
        ${CONFIG.instagram ? this.row({ ico: 'instagram', title: 'Instagram', hint: '@rivoshield', href: CONFIG.instagram, attrs: 'target="_blank" rel="noopener"' }) : ''}
        ${CONFIG.facebook ? this.row({ ico: 'facebook', title: 'Facebook', hint: 'RIVOSHIELD', href: CONFIG.facebook, attrs: 'target="_blank" rel="noopener"' }) : ''}`)}
      ${this.card(t('settings.about.legal'), `
        ${this.row({ ico: 'shield', title: t('settings.data.policy'), href: t.url('/privacy.html') })}
        ${this.row({ ico: 'trash', title: t('settings.about.deletion'), href: t.url('/privacy.html#delete') })}
        <p class="set-note">© ${new Date().getFullYear()} RIVOSHIELD · ${esc(t('settings.about.made'))}</p>`)}`;
  }

  /* ---------- actions ---------- */
  msg(key, text, kind = 'error') {
    const el = qs(`[data-msg="${key}"]`, this.root);
    if (el) { el.textContent = text; el.className = `auth__msg is-${kind}`; }
  }
  err(e) { return this.t(ERR[e?.message] || 'auth.errGeneric'); }
  async onClick(e) {
    if (e.target.closest('[data-signout]')) { this.onSignOut?.(); return; }
    const theme = e.target.closest('[data-theme-set]');
    if (theme) {
      if (document.documentElement.dataset.theme !== theme.dataset.themeSet) document.querySelector('[data-theme-toggle]')?.click();
      this.render(); return;
    }
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (!act) return;
    const { t, user } = this;
    if (act === 'verify') {
      try { await user.sendVerification(); this.msg('verify', t('settings.profile.resent'), 'ok'); } catch (err) { this.msg('verify', this.err(err)); }
    } else if (act === 'password') {
      try { await user.reset(user.user.email); this.msg('password', t('settings.security.passwordSent', { email: user.user.email }), 'ok'); } catch (err) { this.msg('password', this.err(err)); }
    } else if (act === 'export') {
      this.exportData();
    } else if (act === 'clear') {
      if (!window.confirm(t('settings.data.clearConfirm'))) return;
      try {
        Object.keys(localStorage).filter((k) => /^rs-(garage|setup|user-|email-link)/.test(k)).forEach((k) => localStorage.removeItem(k));
      } catch { /* ignore */ }
      location.reload();
    }
  }
  exportData() {
    const { user, garage, setup, userData } = this;
    const u = user.user;
    const data = {
      exported: new Date().toISOString(), site: 'https://rivoshield.com',
      profile: { name: u.name, email: u.email, signIn: PROVIDER_NAME[u.provider] || u.provider, memberSince: u.created || null, emailVerified: u.verified ?? null },
      garage: garage.vehicle ? { truck: vehicleName(garage.vehicle), paint: garage.currentPaint } : null,
      setup: setup.products.map((p) => this.t.pick(p.name)),
      savedParts: userData.data.favorites.map((id) => this.t.pick(productById(id)?.name) || id),
      quoteRequests: userData.data.quotes,
    };
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    a.download = 'rivoshield-my-data.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  async onSubmit(e) {
    const form = e.target;
    if (form.matches('[data-name-form]')) {
      e.preventDefault();
      const name = new FormData(form).get('name').trim();
      if (!name) return;
      try { await this.user.updateName(name); this.onToast?.(this.t('settings.profile.saved'), 'check'); } catch (err) { this.msg('name', this.err(err)); }
    } else if (form.matches('[data-delete-form]')) {
      e.preventDefault();
      const f = new FormData(form);
      if (!f.get('ok')) return;
      const b = qs('button[type="submit"]', form); b.disabled = true;
      try {
        await this.user.deleteAccount(f.get('password') || '');
        location.hash = '';
        this.onToast?.(this.t('settings.delete.done'), 'trash');
      } catch (err) { this.msg('delete', this.err(err)); b.disabled = false; }
    }
  }
}
