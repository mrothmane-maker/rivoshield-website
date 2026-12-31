import { qs, qsa, on, trapFocus } from '../core/dom.js';
import { clock } from '../core/clock.js';
import { vehicleName } from '../data/vehicles.js';

/** Sticky header, mega menu, mobile menu and garage chip. */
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
    garage.subscribe((_, d) => { this.renderGarage(d?.changed); });
    setup.subscribe((_, d) => { this.renderCount(d?.type === 'add'); });
    user.subscribe(() => this.renderUser());
    this.renderGarage(); this.renderCount(); this.renderUser();
    this.bindOverHero();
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
      this.refreshBar?.();
    };
    const close = () => { this.mega.hidden = true; triggers.forEach((x) => x.setAttribute('aria-expanded', 'false')); this.refreshBar?.(); };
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
    const close = (keepFocus) => { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); release?.(keepFocus); document.body.style.overflow = ''; };
    on(btn, 'click', () => { menu.hidden = false; btn.setAttribute('aria-expanded', 'true'); document.body.style.overflow = 'hidden'; release = trapFocus(menu.firstElementChild, close); });
    // a tool in the menu (search, setup) opens its own dialog: that dialog takes the focus
    on(menu, 'click', (e) => { if (e.target === menu || e.target.closest('[data-menu-close]')) close(!!e.target.closest('[data-search-open], [data-setup-open]')); });
  }

  /**
   * The bar is 100% transparent at the top of every page (white on the home video).
   * Once the page scrolls: it slides away going down, and comes back going up with a light glass,
   * so it never sits unreadable on top of the content.
   */
  bindOverHero() {
    const h = this.header;
    if (!h) return;
    const hero = qs('[data-hero]');
    let last = window.scrollY, seen = -1, heroH = hero?.offsetHeight || 0, hh = h.offsetHeight;
    const set = (force) => {
      const y = window.scrollY;
      if (y === seen && !force) return;
      seen = y;
      const menu = !!this.mega && !this.mega.hidden; // an open menu needs the solid bar, even on the video
      const overHero = !!hero && y < heroH - hh && !menu;
      h.classList.toggle('is-menu-open', menu);
      const busy = h.querySelector('[aria-expanded="true"]');
      h.classList.toggle('is-over-hero', overHero);
      h.classList.toggle('is-solid', menu || (!overHero && y > 8));
      if (y > hh * 3 && y > last + 4 && !busy) h.classList.add('is-hidden');
      else if (y < last - 4 || y <= hh * 3) h.classList.remove('is-hidden');
      last = y;
    };
    // read on the shared clock (no scroll listener of its own); idle frames cost one comparison
    clock.add(() => set());
    window.addEventListener('resize', () => { heroH = hero?.offsetHeight || 0; hh = h.offsetHeight; set(true); });
    this.refreshBar = () => set(true);
    set(true);
  }

  renderGarage(changed) {
    const v = this.garage.vehicle;
    const chip = qs('[data-garage-chip]');
    const name = qs('[data-garage-name]');
    if (!chip) return;
    chip.classList.toggle('is-set', !!v);
    name.textContent = v ? vehicleName(v) : this.t('header.chooseTruck');
    if (changed) { chip.classList.remove('is-pulse'); void chip.offsetWidth; chip.classList.add('is-pulse'); }
    qsa('[data-mega] [data-vehicle]').forEach((a) => a.classList.toggle('is-current', a.dataset.vehicle === v?.id));
  }
  partsOnTruck() { return this.partsResolver ? this.partsResolver() : []; }

  renderCount(bump) {
    qsa('[data-setup-count]').forEach((badge) => {
      badge.textContent = this.setup.count;
      badge.hidden = this.setup.count === 0;
      if (bump) { badge.classList.remove('is-bump'); void badge.offsetWidth; badge.classList.add('is-bump'); }
    });
    this.renderGarage();
  }

  renderUser() {
    const dot = qs('[data-account-dot]');
    if (dot) dot.hidden = !this.user.signedIn;
    const btn = qs('[data-account-btn]');
    if (btn) btn.setAttribute('aria-label', this.user.signedIn ? `${this.t('header.account')}: ${this.user.user.name}` : this.t('header.account'));
  }
}
