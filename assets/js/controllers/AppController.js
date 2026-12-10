/**
 * AppController: creates the models, wires the global views (header, search, setup drawer,
 * auth, toasts, product cards) and starts the controller of the current page.
 */
import { makeT, LANGS, langPrefix } from '../i18n/index.js';
import { qsa, delegate } from '../core/dom.js';
import { PreferencesModel } from '../models/PreferencesModel.js';
import { GarageModel } from '../models/GarageModel.js';
import { SetupModel } from '../models/SetupModel.js';
import { UserModel } from '../models/UserModel.js';
import { UserDataModel } from '../models/UserDataModel.js';
import { CatalogModel } from '../models/CatalogModel.js';
import { productById } from '../data/products.js';
import { vehicleName } from '../data/vehicles.js';
import { ToastView } from '../views/ToastView.js';
import { RevealView } from '../views/RevealView.js';
import { CutView } from '../views/CutView.js';
import { HeaderView } from '../views/HeaderView.js';
import { BackgroundFxView } from '../views/BackgroundFxView.js';
import { ButtonFxView } from '../views/ButtonFxView.js';
import { SearchView } from '../views/SearchView.js';
import { SetupDrawerView } from '../views/SetupDrawerView.js';
import { AuthModalView } from '../views/AuthFormView.js';
import { GalleryView } from '../views/GalleryView.js';
import { QuoteFormView } from '../views/QuoteFormView.js';
import { NextStepView } from '../views/NextStepView.js';
import { partsFor } from '../views/templates/components.js';
import { PAGE_CONTROLLERS } from './PageControllers.js';
import { startStats } from '../services/CloudService.js';

export class AppController {
  constructor() {
    const t = (this.t = makeT(document.documentElement.lang));
    this.redirectToSavedLanguage();

    // Models
    this.prefs = new PreferencesModel();
    this.garage = new GarageModel();
    this.setup = new SetupModel();
    this.userData = new UserDataModel();
    this.user = new UserModel();
    const models = { prefs: this.prefs, garage: this.garage, setup: this.setup, user: this.user, userData: this.userData };

    // Global views
    this.toast = new ToastView(document.querySelector('[data-toasts]'));
    this.cuts = new CutView();
    this.reveal = new RevealView(this);
    this.bgFx = new BackgroundFxView(this.prefs);
    this.btnFx = new ButtonFxView();
    // phones: the footer link columns fold into one-tap sections (open by default for no-JS and desktop)
    const narrow = window.matchMedia('(max-width: 720px)');
    const fold = () => document.querySelectorAll('.footer__col').forEach((d) => { d.open = !narrow.matches; });
    fold(); narrow.addEventListener('change', fold);
    this.header = new HeaderView(t, models);
    this.header.partsResolver = () => partsFor(this.setup.items);
    this.header.onGarageClick = () => this.goToPicker();
    this.header.renderGarage();
    this.search = new SearchView(t);
    this.drawer = new SetupDrawerView(t, models);
    this.drawer.onRemove = (id) => this.removePart(id);
    this.auth = new AuthModalView(t, this.user, { onDone: (u) => u && this.toast.show(t('auth.welcome', { name: u.name }), 'user') });
    qsa('[data-auth-open]').forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); this.auth.open(b.dataset.authOpen || 'signIn'); }));

    this.next = new NextStepView(t, models);
    this.bindProductCards();
    this.bindAccountSync();
    qsa('[data-gallery]').forEach((g) => new GalleryView(g));
    qsa('[data-quote-form]').forEach((f) => this.quoteForm(f));
    qsa('[data-to-top]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }));

    // Page controller
    const page = document.body.dataset.page;
    PAGE_CONTROLLERS[page]?.(this, models);
    startStats(this.user);
  }

  /** Visitors who picked a language once land on it next time (never for search engines' first visit). */
  redirectToSavedLanguage() {
    try {
      const saved = localStorage.getItem('rs-lang');
      const sameSite = document.referrer && new URL(document.referrer).origin === location.origin;
      if (saved && saved !== this.t.lang && LANGS[saved] && !sameSite) {
        const path = location.pathname.replace(/^\/(en|ar)(?=\/)/, '') || '/';
        location.replace(langPrefix(saved) + path + location.search + location.hash);
      }
    } catch { /* ignore */ }
  }

  quoteForm(form) { return new QuoteFormView(form, this.t, { garage: this.garage, setup: this.setup, user: this.user, userData: this.userData, toast: this.toast, openAuth: (mode) => this.auth.open(mode) }); }

  goToPicker() {
    const picker = document.getElementById('picker');
    if (picker) picker.scrollIntoView({ behavior: 'smooth', block: 'start' });
    else location.href = this.t.url('/builder.html');
  }

  addPart(id) {
    const auto = this.setup.add(id);
    const p = productById(id);
    if (p) this.toast.show(this.t('toast.added', { name: this.t.pick(p.name) }), 'plus');
    if (auto.length) setTimeout(() => this.toast.show(this.t('builder.autoAdded'), 'rack'), 350);
    const out = (this.setup.lastReplaced || []).map(productById).filter((q) => q && q.excludes?.length);
    if (out.length) setTimeout(() => this.toast.show(this.t('builder.replaced', { name: this.t.pick(out[0].name) }), 'minus'), auto.length ? 900 : 450);
  }
  removePart(id) {
    const p = productById(id);
    this.setup.remove(id);
    if (p) this.toast.show(this.t('toast.removed', { name: this.t.pick(p.name) }), 'minus');
  }
  togglePart(id) { if (this.setup.has(id)) this.removePart(id); else this.addPart(id); }

  /** Add / save buttons and fit chips on every product card, wherever it is on the page. */
  bindProductCards() {
    const t = this.t;
    delegate(document, 'click', '[data-add]', (e, b) => { e.preventDefault(); this.togglePart(b.dataset.add); });
    delegate(document, 'click', '[data-fav]', (e, b) => {
      e.preventDefault();
      const on = this.userData.toggleFav(b.dataset.fav);
      this.toast.show(t(on ? 'toast.fav' : 'toast.unfav'), 'heart');
      if (on && !this.user.signedIn) setTimeout(() => this.auth.open('signUp'), 600);
    });
    const sync = () => {
      qsa('[data-add]').forEach((b) => {
        const has = this.setup.has(b.dataset.add);
        b.classList.toggle('is-added', has);
        b.setAttribute('aria-pressed', String(has));
        const label = has ? b.dataset.labelAdded : b.dataset.labelAdd;
        if (label) { const icon = b.querySelector('.ico'); b.textContent = label; if (icon) b.appendChild(icon); }
      });
      qsa('[data-fav]').forEach((b) => b.setAttribute('aria-pressed', String(this.userData.isFav(b.dataset.fav))));
      const v = this.garage.vehicle;
      qsa('[data-product-card]').forEach((card) => {
        const chip = card.querySelector('[data-fit-chip]');
        if (!chip) return;
        const p = productById(card.dataset.productCard);
        const fit = CatalogModel.fitFor(p, v);
        chip.hidden = !fit;
        if (fit) {
          chip.className = `rs-chip fit-chip is-${fit}`;
          chip.textContent = fit === 'ok' ? `✓ ${t('fit.fits', { vehicle: v.model })}` : t('fit.made');
        }
      });
    };
    this.syncCards = sync;
    this.setup.subscribe(sync);
    this.userData.subscribe(sync);
    this.garage.subscribe((_, d) => {
      sync();
      if (d?.type === 'vehicle' && d.changed && this.garage.vehicle) this.toast.show(t('toast.truck', { vehicle: vehicleName(this.garage.vehicle) }), 'truck');
    });
    sync();
  }

  /** Keeps garage + setup with the account: restore on sign-in, snapshot on change. */
  bindAccountSync() {
    const snap = () => this.userData.snapshot(this.garage.toJSON(), this.setup.items);
    this.user.subscribe((_, { prev } = {}) => {
      this.userData.bindUser(this.user.user);
      if (this.user.user && !prev) {
        if (!this.garage.vehicleId && this.userData.data.garage) this.garage.load(this.userData.data.garage);
        if (!this.setup.count && this.userData.data.setup?.length) this.setup.load(this.userData.data.setup);
        snap();
      }
      this.syncCards?.();
    });
    this.garage.subscribe(snap);
    this.setup.subscribe(snap);
  }
}
