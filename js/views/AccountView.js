import { qs, on } from '../core/dom.js';
import { AuthFormView } from './AuthFormView.js';
import { renderTruck } from './templates/truck.js';
import { productCard } from './templates/components.js';
import { VEHICLES, PAINTS, vehicleName } from '../data/vehicles.js';
import { productById } from '../data/products.js';
import { icon } from './templates/icons.js';
import { esc, btn } from './templates/layout.js';

/** Account page: sign-in form for guests, dashboard (garage, setup, saved parts, quotes) for members. */
export class AccountView {
  constructor(root, t, { user, garage, setup, userData }) {
    Object.assign(this, { root, t, user, garage, setup, userData });
    user.subscribe(() => this.render());
    userData.subscribe(() => this.render());
    garage.subscribe(() => this.render());
    setup.subscribe(() => this.render());
    on(root, 'click', (e) => { if (e.target.closest('[data-signout]')) this.onSignOut?.(); });
    this.render();
  }
  render() {
    const { t, user, garage, setup, userData } = this;
    if (!user.ready) { this.root.innerHTML = ''; return; }
    if (!user.signedIn) {
      if (this.mode === 'guest') return;
      this.mode = 'guest';
      const title = qs('[data-account-title]');
      if (title) title.textContent = t('account.title');
      this.root.innerHTML = `<div class="account-guest rs-card rs-fasteners" style="padding:var(--space-5)" data-auth-inline></div>`;
      new AuthFormView(qs('[data-auth-inline]', this.root), t, user, { onDone: (u) => this.onSignedIn?.(u) });
      return;
    }
    this.mode = 'member';
    const u = user.user;
    const v = garage.vehicle;
    const date = u.created ? new Date(u.created).toLocaleDateString(t.lang === 'ar' ? 'ar-MA' : t.lang === 'fr' ? 'fr-MA' : 'en-GB') : '';
    const favs = userData.data.favorites.map(productById).filter(Boolean);
    const quotes = userData.data.quotes;
    qs('[data-account-title]').textContent = t('account.hello', { name: u.name });
    this.root.innerHTML = `<div class="account-grid">
      <aside class="account-side rs-card rs-fasteners">
        <span class="avatar">${u.photo ? `<img src="${esc(u.photo)}" alt="" referrerpolicy="no-referrer">` : esc((u.name || '?').slice(0, 1).toUpperCase())}</span>
        <div><strong>${esc(u.name)}</strong><br><small class="muted">${esc(u.email || '')}</small></div>
        ${date ? `<small class="muted">${esc(t('account.since', { date }))}</small>` : ''}
        ${u.local ? `<p class="auth__local">${esc(t('auth.localMode'))}</p>` : ''}
        ${!u.local && u.verified === false && u.provider === 'password' ? `<p class="auth__local">${esc(t('auth.notVerified'))}</p>` : ''}
        <button type="button" class="rs-btn rs-btn--outline rs-btn--sm rs-fasteners" data-signout>${icon('logout')} ${esc(t('auth.signOut'))}</button>
      </aside>
      <div class="account-main">
        <section class="account-card rs-card rs-fasteners"><h2>${esc(t('account.garage'))}</h2>
          ${v ? `<div class="stage"><div class="stage__truck">${renderTruck({ vehicle: v, paint: garage.currentPaint, parts: [], uid: 'acc' })}</div></div>
            <p><strong>${esc(vehicleName(v))}</strong> · ${esc(v.years)} · ${esc(t.pick(PAINTS[garage.currentPaint]?.label))}</p>
            ${btn(t('account.open'), t.url('/builder.html#parts'), { size: 'sm', ico: 'arrow' })}`
            : `<p class="empty-state">${esc(t('account.noTruck'))}</p>${btn(t('header.chooseTruck'), t.url('/builder.html'), { size: 'sm', ico: 'arrow' })}`}
        </section>
        <section class="account-card rs-card rs-fasteners"><h2>${esc(t('account.setup'))}</h2>
          ${setup.count ? `<ul class="summary">${setup.products.map((p) => `<li><span>${esc(t.pick(p.name))}</span><span>${esc(t(`status.${p.status}`))}</span></li>`).join('')}</ul>${btn(t('btn.whatsapp'), t.url('/builder.html#send'), { size: 'sm', variant: 'blue', ico: 'whatsapp' })}`
            : `<p class="empty-state">${esc(t('builder.empty'))}</p>`}
        </section>
        <section class="account-card rs-card rs-fasteners"><h2>${esc(t('account.favorites'))}</h2>
          ${favs.length ? `<div class="product-grid product-grid--shop">${favs.map((p) => productCard(p, t)).join('')}</div>` : `<p class="empty-state">${esc(t('account.noFav'))}</p>`}
        </section>
        <section class="account-card rs-card rs-fasteners"><h2>${esc(t('account.quotes'))}</h2>
          ${quotes.length ? `<ul class="quote-history">${quotes.map((q) => {
            const qv = VEHICLES.find((x) => x.id === q.truckId);
            return `<li><span><strong>${esc(qv ? vehicleName(qv) : t('quote.other'))}</strong> — ${esc(q.parts.map((id) => t.pick(productById(id)?.name)).join(', ') || '—')}</span><time datetime="${esc(q.date)}">${esc(new Date(q.date).toLocaleDateString(t.lang))}</time></li>`;
          }).join('')}</ul>` : `<p class="empty-state">${esc(t('account.noQuotes'))}</p>`}
        </section>
      </div>
    </div>`;
    this.onRendered?.(this.root);
  }
}
