import { Observable } from '../core/Observable.js';
import { storage } from '../core/storage.js';

/**
 * Data that belongs to the signed-in account (or to the guest on this device):
 * saved parts (favourites), quote history, and a copy of garage + setup.
 */
export class UserDataModel extends Observable {
  constructor() {
    super();
    this.key = 'rs-user-guest';
    this.data = this.#read();
  }
  bindUser(user) {
    this.key = user ? `rs-user-${user.uid}` : 'rs-user-guest';
    this.data = this.#read();
    this.emit({ type: 'user' });
  }
  #read() { return { favorites: [], quotes: [], garage: null, setup: [], ...(storage.get(this.key, {}) || {}) }; }
  #save() { storage.set(this.key, this.data); this.emit({ type: 'change' }); }

  isFav(id) { return this.data.favorites.includes(id); }
  toggleFav(id) {
    const f = this.data.favorites;
    this.data.favorites = f.includes(id) ? f.filter((x) => x !== id) : [...f, id];
    this.#save();
    return this.isFav(id);
  }
  addQuote(q) { this.data.quotes = [{ ...q, date: new Date().toISOString() }, ...this.data.quotes].slice(0, 30); this.#save(); }
  snapshot(garage, setup) { this.data.garage = garage; this.data.setup = setup; storage.set(this.key, this.data); }
}
