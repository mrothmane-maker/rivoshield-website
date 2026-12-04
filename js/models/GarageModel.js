import { Observable } from '../core/Observable.js';
import { storage } from '../core/storage.js';
import { VEHICLES } from '../data/vehicles.js';

/** The visitor's truck: model + paint colour. Drives fitment everywhere on the site. */
export class GarageModel extends Observable {
  constructor() {
    super();
    const saved = storage.get('rs-garage', {});
    this.vehicleId = VEHICLES.some((v) => v.id === saved.vehicleId) ? saved.vehicleId : null;
    this.paint = saved.paint || null;
  }
  get vehicle() { return VEHICLES.find((v) => v.id === this.vehicleId) || null; }
  get currentPaint() { return this.paint || this.vehicle?.color || 'white'; }
  setVehicle(id, { silent = false } = {}) {
    if (!VEHICLES.some((v) => v.id === id)) return;
    const changed = id !== this.vehicleId;
    this.vehicleId = id;
    if (changed) this.paint = null;
    this.#save();
    if (!silent) this.emit({ type: 'vehicle', changed });
  }
  setPaint(paint) { this.paint = paint; this.#save(); this.emit({ type: 'paint' }); }
  clear() { this.vehicleId = null; this.paint = null; this.#save(); this.emit({ type: 'vehicle', changed: true }); }
  toJSON() { return { vehicleId: this.vehicleId, paint: this.paint }; }
  load(data) { if (data?.vehicleId) { this.vehicleId = data.vehicleId; this.paint = data.paint || null; this.#save(); this.emit({ type: 'vehicle', changed: true }); } }
  #save() { storage.set('rs-garage', this.toJSON()); }
}
