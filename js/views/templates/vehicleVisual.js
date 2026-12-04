/**
 * Vehicle visuals: black-and-white studio photo (black studio baked into the image, like a showroom shot)
 * with the brand logo top right. Falls back to the SVG illustration when no photo exists.
 */
import { vehicleName, vehiclePhoto } from '../../data/vehicles.js';
import { renderTruck } from './truck.js';

const escA = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Brand logo (simple-icons SVG used as a mask so it follows the theme colour), or a text wordmark. */
export function brandMark(v, cls = '') {
  if (!v) return '';
  return v.logo
    ? `<span class="brand-mark ${cls}" style="--logo:url(/assets/img/brands/${v.logo}.svg)" role="img" aria-label="${escA(v.make)}"></span>`
    : `<span class="brand-mark brand-mark--text ${cls}" aria-label="${escA(v.make)}">${escA(v.make)}</span>`;
}

/**
 * size: '' (1200x900) or 'sm' (600x450); photos are B&W on a black studio, baked in. lazy: lazy-load below the fold.
 * withBrand: draw the logo top right. Extra attributes go on the wrapper.
 */
export function vehicleVisual(v, { size = 'sm', lazy = true, withBrand = true, uid = '', cls = '' } = {}) {
  const name = vehicleName(v);
  const media = v && v.photo
    ? `<img class="vstudio__img" src="${vehiclePhoto(v, size)}" alt="${escA(name)}" width="${size === 'sm' ? 600 : 1200}" height="${size === 'sm' ? 450 : 900}"${lazy ? ' loading="lazy" decoding="async"' : ''}>`
    : `<span class="vstudio__svg">${renderTruck({ vehicle: v, uid: uid || `vv-${v?.id}`, label: name })}</span>`;
  return `<span class="vstudio ${cls}">${media}${withBrand ? brandMark(v, 'vstudio__brand') : ''}</span>`;
}
