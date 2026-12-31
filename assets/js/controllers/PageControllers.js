/**
 * One controller per page type (body[data-page]). Each wires the page's views to the models.
 */
import { qs, qsa } from '../core/dom.js';
import { HeroView } from '../views/HeroView.js';
import { PickerView } from '../views/PickerView.js';
import { ShopView } from '../views/ShopView.js';
import { ProductPageView } from '../views/ProductPageView.js';
import { BuilderView, applyBuilderParams } from '../views/BuilderView.js';
import { AccountView } from '../views/AccountView.js';

function HomeController(app, m) {
  const hero = qs('[data-hero]');
  if (hero) new HeroView(hero);
  const picker = qs('#picker');
  if (picker) {
    const view = new PickerView(picker, app.t, m);
    view.onTogglePart = (id) => app.togglePart(id);
  }
  // the parts drawing pulses only while it is on screen
  const still = new IntersectionObserver((entries) => entries.forEach((e) => e.target.classList.toggle('is-offscreen', !e.isIntersecting)));
  new Set(qsa('.rs-part.is-highlight').map((p) => p.closest('svg'))).forEach((svg) => still.observe(svg));
  // Category tabs filter the home product grid
  const tabs = qsa('[data-cat-tab]');
  const cards = qsa('[data-product-grid] [data-product-card]');
  const forTruck = qs('[data-for-truck]');
  tabs.forEach((tab) => tab.addEventListener('click', () => {
    tabs.forEach((x) => x.setAttribute('aria-selected', String(x === tab)));
    let i = 0;
    cards.forEach((c) => {
      const show = tab.dataset.catTab === 'all' || c.dataset.cat === tab.dataset.catTab;
      c.classList.toggle('is-filtered-out', !show);
      if (show) { c.classList.remove('is-entering'); void c.offsetWidth; c.style.setProperty('--i', i++); c.classList.add('is-entering', 'is-visible'); }
    });
  }));
  const renderFor = () => {
    const v = m.garage.vehicle;
    if (!forTruck) return;
    forTruck.hidden = !v;
    if (v) forTruck.textContent = `✓ ${app.t('products.forTruck', { vehicle: `${v.make} ${v.model}` })}`;
  };
  m.garage.subscribe(renderFor); renderFor();
}

function ShopController(app, m) {
  const root = qs('[data-shop]');
  if (root) new ShopView(root, app.t, m);
}

function ProductController(app, m) {
  const root = qs('[data-product-page]');
  if (root) new ProductPageView(root, app.t, m);
}

function VehicleController(app, m) {
  const id = document.body.dataset.vehicle;
  qsa('[data-set-vehicle]').forEach((a) => a.addEventListener('click', () => m.garage.setVehicle(a.dataset.setVehicle, { silent: true })));
  // Visiting a truck page with no truck chosen yet: remember it
  if (id && !m.garage.vehicleId) m.garage.setVehicle(id, { silent: true });
}

function BuilderController(app, m) {
  applyBuilderParams(m);
  const root = qs('[data-builder]');
  if (!root) return;
  const view = new BuilderView(root, app.t, m);
  view.onTogglePart = (id) => app.togglePart(id);
  view.onNeedTruck = () => app.toast.show(app.t('builder.pickFirst'), 'truck');
  view.onQuoteForm = (form) => form && app.quoteForm(form);
  // opened straight on the send step (#send): its form was drawn before this handler existed
  if (view.step === 3) view.onQuoteForm(root.querySelector('[data-quote-form]'));
  view.onShare = async (url) => {
    try { await navigator.clipboard.writeText(url); app.toast.show(app.t('toast.copied'), 'copy'); }
    catch { prompt(app.t('btn.share'), url); }
  };
}

function AccountController(app, m) {
  const root = qs('[data-account]');
  if (!root) return;
  const view = new AccountView(root, app.t, m);
  view.onSignedIn = (u) => u && app.toast.show(app.t('auth.welcome', { name: u.name }), 'user');
  view.onSignOut = async () => { await m.user.signOut(); app.toast.show(app.t('auth.bye'), 'logout'); };
  view.onRendered = (el) => { app.syncCards?.(); app.reveal.observe(el); };
  view.onToast = (msg, ico) => app.toast.show(msg, ico);
}

function OrderController(app, m) {
  const root = qs('[data-order-page]');
  if (root) import('../views/OrderPageView.js').then(({ OrderPageView }) => new OrderPageView(root, app.t, { user: m.user, toast: app.toast, openAuth: (mode) => app.auth.open(mode) }));
}

function AdminController(app, m) {
  const root = qs('[data-admin]');
  if (root) import('../views/AdminView.js').then(({ AdminView }) => new AdminView(root, app.t, { user: m.user, toast: app.toast, openAuth: (mode) => app.auth.open(mode) }));
}

export const PAGE_CONTROLLERS = {
  order: OrderController,
  admin: AdminController,
  home: HomeController,
  collections: ShopController,
  product: ProductController,
  vehicle: VehicleController,
  vehicles: () => {},
  builder: BuilderController,
  account: AccountController,
};
