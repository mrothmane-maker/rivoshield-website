/** Minimal observable base class for models. */
export class Observable {
  #listeners = new Set();
  subscribe(fn) { this.#listeners.add(fn); return () => this.#listeners.delete(fn); }
  emit(detail) { this.#listeners.forEach((fn) => { try { fn(this, detail); } catch (e) { console.error(e); } }); }
}
