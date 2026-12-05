import { PRODUCTS, CATEGORIES, categoryById } from '../data/products.js';
import { VEHICLES, vehicleName } from '../data/vehicles.js';

const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const STATUS_RANK = { available: 0, soon: 1, request: 2 };

/** Catalogue queries: filtering, sorting, fitment and search. */
export const CatalogModel = {
  /** 'ok' = fit checked, 'check' = confirmed before production, null = no truck */
  fitFor(product, vehicle) {
    if (!vehicle) return null;
    if (product.cat === 'custom') return 'check';
    return vehicle.fit === 'confirmed' && product.status === 'available' ? 'ok' : 'check';
  },

  filter({ vehicle = '', cat = '', interest = '', status = '', q = '', sort = 'featured' } = {}, t) {
    const query = norm(q);
    let list = PRODUCTS.filter((p) =>
      (!cat || p.cat === cat) &&
      (!interest || p.interests.includes(interest)) &&
      (!status || p.status === status) &&
      (!query || ['fr', 'en', 'ar'].some((l) => norm(p.name[l]).includes(query) || norm(p.short[l]).includes(query)) || norm(categoryById(p.cat)?.name[t.lang]).includes(query)));
    if (sort === 'name') list = [...list].sort((a, b) => t.pick(a.name).localeCompare(t.pick(b.name), t.lang));
    else if (sort === 'status') list = [...list].sort((a, b) => STATUS_RANK[a.status] - STATUS_RANK[b.status]);
    else list = [...list].sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    // vehicle filter never hides parts (all are made to fit); it is used for fit chips.
    return list;
  },

  /** Global search across products, categories and vehicles. */
  search(q, t) {
    const query = norm(q).trim();
    if (!query) {
      return [
        ...PRODUCTS.filter((p) => p.featured).map((p) => ({ type: 'product', item: p })),
        ...VEHICLES.filter((v) => v.popular).slice(0, 3).map((v) => ({ type: 'vehicle', item: v })),
      ];
    }
    const words = query.split(/\s+/);
    const match = (text) => words.every((w) => norm(text).includes(w));
    const products = PRODUCTS.filter((p) => match(`${p.name.fr} ${p.name.en} ${p.name.ar} ${p.short[t.lang]} ${categoryById(p.cat).name[t.lang]} ${p.id}`)).map((p) => ({ type: 'product', item: p }));
    const vehicles = VEHICLES.filter((v) => match(`${vehicleName(v)} ${v.years} pickup pick-up`)).map((v) => ({ type: 'vehicle', item: v }));
    const cats = CATEGORIES.filter((c) => match(`${c.name.fr} ${c.name.en} ${c.name.ar} ${c.slug}`)).map((c) => ({ type: 'category', item: c }));
    return [...cats, ...products, ...vehicles].slice(0, 12);
  },
};
