import { renderTruck } from './templates/truck.js';

/**
 * Renders the truck into a container and animates what changed:
 * a new vehicle drives in, new parts drop onto the truck.
 */
export function mountTruck(el, { vehicle, paint, parts = [], uid = 'stage', label = '', ghost = false, drive = 'auto', highlight = null }) {
  if (!el) return;
  const prevVehicle = el.dataset.vehicle;
  const prevParts = new Set((el.dataset.parts || '').split(' ').filter(Boolean));
  const vid = vehicle?.id || '';
  el.innerHTML = renderTruck({ vehicle, paint, parts, uid, label, ghost, highlight });
  const shouldDrive = drive === true || (drive === 'auto' && vid && vid !== prevVehicle);
  if (shouldDrive) {
    el.classList.remove('is-driving'); void el.offsetWidth; el.classList.add('is-driving');
  } else if (prevVehicle === vid) {
    el.querySelectorAll('.rs-part').forEach((g) => { if (!prevParts.has(g.dataset.part)) g.classList.add('is-new'); });
  }
  el.dataset.vehicle = vid;
  el.dataset.parts = parts.join(' ');
}
