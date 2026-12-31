import { Observable } from '../core/Observable.js';
import { storage } from '../core/storage.js';
import { productById, canOrder, PRODUCTS } from '../data/products.js';

/** The visitor's setup: the parts they want on their truck (acts as the quote basket). */
export class SetupModel extends Observable {
  constructor() {
    super();
    this.items = (storage.get('rs-setup', []) || []).filter((id) => canOrder(productById(id)));
  }
  has(id) { return this.items.includes(id); }
  get count() { return this.items.length; }
  get products() { return this.items.map(productById).filter(Boolean); }

  /** Adds a product and what it mounts on. Returns the ids added automatically. */
  add(id) {
    const p = productById(id);
    if (!canOrder(p) || this.has(id)) return [];
    const auto = (p.requires || []).filter((r) => !this.has(r) && canOrder(productById(r)));
    // Parts that cannot share the truck with what is being added (e.g. rack vs canopy)
    const excluded = new Set([id, ...auto].flatMap((x) => productById(x)?.excludes || []).filter((x) => this.has(x)));
    const dependents = PRODUCTS.filter((q) => q.requires?.some((r) => excluded.has(r))).map((q) => q.id);
    const replaced = this.items.filter((x) => excluded.has(x) || dependents.includes(x));
    this.items = this.items.filter((x) => !replaced.includes(x));
    this.items.push(...auto, id);
    this.#save();
    this.emit({ type: 'add', id, auto, replaced });
    this.lastReplaced = replaced;
    return auto;
  }
  /** Removes a product and the parts that need it. */
  remove(id) {
    if (!this.has(id)) return;
    const dependents = PRODUCTS.filter((p) => p.requires?.includes(id)).map((p) => p.id);
    this.items = this.items.filter((x) => x !== id && !dependents.includes(x));
    this.#save();
    this.emit({ type: 'remove', id });
  }
  toggle(id) { if (this.has(id)) { this.remove(id); return false; } this.add(id); return true; }
  clear() { this.items = []; this.#save(); this.emit({ type: 'clear' }); }
  load(items) { if (Array.isArray(items) && items.length) { this.items = items.filter((id) => canOrder(productById(id))); this.#save(); this.emit({ type: 'load' }); } }
  #save() { storage.set('rs-setup', this.items); }
}
