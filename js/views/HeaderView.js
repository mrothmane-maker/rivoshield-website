import { qs, qsa, on, trapFocus } from '../core/dom.js';
import { renderTruck } from './templates/truck.js';
import { vehicleName } from '../data/vehicles.js';

/** Top bar, sticky header, mega menu, mobile menu, garage chip and the setup rail. */
export class HeaderView {
  constructor(t, { prefs, garage, setup, user }) {
    Object.assign(this, { t, prefs, garage, setup, user });
    this.header = qs('[data-header]');
    this.mega = qs('[data-mega]');
    this.bindTheme();
    this.bindMega();
    this.bindMobile();
    qsa('[data-lang]').forEach((a) => on(a, 'click', () => prefs.rememberLang(a.dataset.lang)));
    qs('[data-garage-chip]')?.addEventListener('click', () => this.onGarageClick?.());
    garage.subscribe((_, d) => { this.renderGarage(d?.changed); this.renderRail(); });
    setup.subscribe((_, d) => { this.renderCount(d?.type === 'add'); this.renderRail(); });
    user.subscribe(() => this.renderUser());
    this.renderGarage(); this.renderCount(); this.renderRail(); this.renderUser();
  }

  bindTheme() {
    qsa('[data-theme-toggle]').forEach((b) => on(b, 'click', () => this.prefs.toggleTheme()));
  }

  bindMega() {
    if (!this.mega) return;
    let closeTimer;
    const triggers = qsa('[data-mega-open]');
    const open = (tab, trigger) => {
      clearTimeout(closeTimer);
      this.mega.hidden = false;
      triggers.forEach((x) => x.setAttribute('aria-expanded', String(x === trigger)));
      this.selectTab(tab);
    };
    const close = () => { this.mega.hidden = true; triggers.forEach((x) => x.setAttribute('aria-expanded', 'false')); };
    this.closeMega = close;
    triggers.forEach((a) => {
      on(a, 'mouseenter', () => { if (matchMedia('(hover: hover)').matches) open(a.dataset.megaOpen, a); });
      on(a, 'click', (e) => {
        if (this.mega.hidden || a.getAttribute('aria-expanded') !== 'true') { e.preventDefault(); open(a.dataset.megaOpen, a); }
      });
      on(a, 'mouseleave', () => { closeTimer = setTimeout(close, 280); });
    });
    on(this.mega, 'mouseenter', () => clearTimeout(closeTimer));
    on(this.mega, 'mouseleave', () => { closeTimer = setTimeout(close, 280); });
    qsa('[data-mega-tab]', this.mega).forEach((b) => {
      on(b, 'mouseenter', () => this.selectTab(b.dataset.megaTab));
      on(b, 'click', () => this.selectTab(b.dataset.megaTab));
    });
    on(document, 'keydown', (e) => { if (e.key === 'Escape' && !this.mega.hidden) close(); });
    on(document, 'click', (e) => { if (!this.mega.hidden && !e.target.closest('[data-mega], [data-mega-open]')) close(); });
    // stagger the tiles when a panel opens
    qsa('.mega-vehicle', this.mega).forEach((el, i) => el.style.setProperty('--d', i * 35));
  }
  selectTab(id) {
    qsa('[data-mega-tab]', this.mega).forEach((b) => b.setAttribute('aria-selected', String(b.dataset.megaTab === id)));
    qsa('[data-mega-panel]', this.mega).forEach((p) => { p.hidden = p.dataset.megaPanel !== id; });
  }

  bindMobile() {
    const menu = qs('[data-mobile-menu]');
    const btn = qs('[data-menu-open]');
    if (!menu || !btn) return;
    let release;
    const close = () => { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); release?.(); document.body.style.overflow = ''; };
    on(btn, 'click', () => { menu.hidden = false; btn.setAttribute('aria-expanded', 'true'); document.body.style.overflow = 'hidden'; release = trapFocus(menu.firstElementChild, close); });
    on(menu, 'click', (e) => { if (e.target === menu || e.target.closest('[data-menu-close]')) close(); });
  }

  renderGarage(changed) {
    const v = this.garage.vehicle;
    const chip = qs('[data-garage-chip]');
    const name = qs('[data-garage-name]');
    const truck = qs('[data-garage-truck]');
    if (!chip) return;
    chip.classList.toggle('is-set', !!v);
    name.textContent = v ? vehicleName(v) : this.t('header.chooseTruck');
    truck.innerHTML = renderTruck({ vehicle: v || undefined, paint: this.garage.currentPaint, parts: v ? this.partsOnTruck() : [], ghost: !v, uid: 'chip', label: '' });
    if (changed) { chip.classList.remove('is-pulse'); void chip.offsetWidth; chip.classList.add('is-pulse'); }
    qsa('[data-mega] [data-vehicle]').forEach((a) => a.classList.toggle('is-current', a.dataset.vehicle === v?.id));
  }
  partsOnTruck() { return this.partsResolver ? this.partsResolver() : []; }

  renderCount(bump) {
    const badge = qs('[data-setup-count]');
    if (!badge) return;
    badge.textContent = this.setup.count;
    badge.hidden = this.setup.count === 0;
    if (bump) { badge.classList.remove('is-bump'); void badge.offsetWidth; badge.classList.add('is-bump'); }
    this.renderGarage();
  }

  renderRail() {
    const v = this.garage.vehicle;
    const n = this.setup.count;
    const steps = { truck: !!v, parts: n > 0, quote: false };
    const truckEl = qs('[data-rail-truck]');
    const partsEl = qs('[data-rail-parts]');
    if (!truckEl) return;
    truckEl.textContent = v ? vehicleName(v) : this.t('rail.none');
    partsEl.textContent = this.t('rail.parts_n', { n });
    const next = !steps.truck ? 'truck' : !steps.parts ? 'parts' : 'quote';
    qsa('[data-rail-step]').forEach((li) => {
      li.classList.toggle('is-done', !!steps[li.dataset.railStep]);
      li.classList.toggle('is-next', li.dataset.railStep === next);
    });
    const pct = (Number(steps.truck) + Number(steps.parts)) / 3 * 100;
    const bar = qs('[data-rail-bar]');
    if (bar) bar.style.width = `${pct}%`;
    const go = qs('[data-rail-go]');
    if (go) go.href = this.t.url('/builder.html') + (next === 'quote' ? '#send' : next === 'parts' ? '#parts' : '');
  }

  renderUser() {
    const dot = qs('[data-account-dot]');
    if (dot) dot.hidden = !this.user.signedIn;
    const btn = qs('[data-account-btn]');
    if (btn) btn.setAttribute('aria-label', this.user.signedIn ? `${this.t('header.account')}: ${this.user.user.name}` : this.t('header.account'));
  }
}
