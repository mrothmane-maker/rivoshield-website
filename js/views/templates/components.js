/** Reusable content views (pure string templates). */
import { CONFIG } from '../../config.js';
import { VEHICLES, PAINTS, vehicleName } from '../../data/vehicles.js';
import { PRODUCTS, categoryById, productById, formatPrice } from '../../data/products.js';
import { renderTruck } from './truck.js';
import { vehicleVisual } from './vehicleVisual.js';
import { icon } from './icons.js';
import { esc, btn, sectionHead } from './layout.js';

const DEMO_VEHICLE = VEHICLES[0];

/** Parts drawn on the truck for a product (its own part + what it mounts on). */
export function partsFor(productIds) {
  const parts = new Set();
  productIds.forEach((id) => {
    const p = productById(id);
    if (!p) return;
    (p.requires || []).forEach((r) => { const rp = productById(r); if (rp?.acc) parts.add(rp.acc); });
    if (p.acc) parts.add(p.acc);
  });
  return [...parts];
}

export const img = (name, alt, { size = '', cls = '', lazy = true, w = 1600, h = 900 } = {}) =>
  `<img class="${cls}" src="/assets/img/products/${name}${size ? `-${size}` : ''}.jpg" alt="${esc(alt)}" width="${size === 'sm' ? 640 : w}" height="${size === 'sm' ? 360 : h}"${lazy ? ' loading="lazy" decoding="async"' : ''}>`;

export function productMedia(p, t, { vehicle = DEMO_VEHICLE, paint, uid, large = false } = {}) {
  if (p.images?.length) return img(p.images[0], `${t.pick(p.name)} RIVOSHIELD`, { size: large ? '' : 'sm' });
  if (!p.acc) {
    return `<div class="cad-placeholder" aria-hidden="true">${icon('cad')}<span>SolidWorks · CAD</span></div>`;
  }
  return renderTruck({ vehicle, paint: paint || 'grey', parts: partsFor([p.id]), highlight: p.acc, uid: uid || `pc-${p.id}`, label: `${t.pick(p.name)} – ${vehicleName(vehicle)}`, className: 'is-product' });
}

export function statusChip(p, t) {
  return `<span class="rs-chip status-chip status-chip--${p.status}">${p.status === 'available' ? icon('check') : ''}${esc(t(`status.${p.status}`))}</span>`;
}

export function productCard(p, t, { lazy = true } = {}) {
  const cat = categoryById(p.cat);
  const firstSpec = p.specs?.find(([, v]) => v);
  const href = t.url(`/products/${p.id}.html`);
  return `<article class="product-card rs-card rs-fasteners${p.featured ? ' is-featured' : ''}" data-product-card="${p.id}" data-cat="${p.cat}" data-status="${p.status}" data-interests="${p.interests.join(' ')}" data-reveal>
  <a class="product-card__media" href="${href}" tabindex="-1" aria-hidden="true">
    ${productMedia(p, t)}
    ${statusChip(p, t)}
    <span class="rs-chip fit-chip" data-fit-chip hidden></span>
  </a>
  <div class="product-card__body">
    <p class="product-card__cat">${esc(t.pick(cat?.short))}</p>
    <h3 class="product-card__name"><a href="${href}">${esc(t.pick(p.name))}</a></h3>
    <p class="product-card__short">${esc(t.pick(p.short))}</p>
    ${firstSpec ? `<p class="spec-line">${esc(t.pick(firstSpec[1]))}</p>` : ''}
    <footer class="product-card__foot">
      <span class="price${p.price ? ' price--fixed' : ''}">${esc(formatPrice(p, t.lang) || t('price.onQuote'))}</span>
      <span class="product-card__btns">
        <button type="button" class="icon-btn icon-btn--sm fav-btn" data-fav="${p.id}" aria-pressed="false" aria-label="${esc(t('btn.save'))}">${icon('heart')}</button>
        ${btn(t('btn.add'), '', { size: 'sm', attrs: `data-add="${p.id}" data-label-add="${esc(t('btn.add'))}" data-label-added="${esc(t('btn.added'))}"` })}
      </span>
    </footer>
  </div>
</article>`;
}

export function vehicleCard(v, t, { tag = 'button', href = '' } = {}) {
  const inner = `<span class="vehicle-card__stage">${vehicleVisual(v, { uid: `vc-${v.id}` })}</span>
    <span class="vehicle-card__name">${esc(vehicleName(v))}</span>
    <span class="vehicle-card__years">${esc(v.years)}${v.fit === 'confirmed' ? ` · <span class="ok">${icon('check')}</span>` : ''}</span>`;
  return tag === 'a'
    ? `<a class="vehicle-card" href="${href}" data-vehicle-card="${v.id}" data-reveal>${inner}</a>`
    : `<button type="button" class="vehicle-card" data-vehicle-card="${v.id}" aria-pressed="false" data-reveal>${inner}</button>`;
}

export function paintSwatches(t, current) {
  return `<div class="swatches" role="radiogroup" aria-label="${esc(t('picker.color'))}">${Object.entries(PAINTS).map(([id, p]) =>
    `<button type="button" class="swatch" role="radio" data-paint="${id}" aria-checked="${id === current}" style="--swatch:${p.hex}" title="${esc(t.pick(p.label))}"><span class="sr-only">${esc(t.pick(p.label))}</span></button>`).join('')}</div>`;
}

export function specTable(p, t, vehicle) {
  const rows = p.specs.map(([k, v]) => `<tr><th scope="row">${esc(t(`specs.${k}`))}</th><td${v ? '' : ' class="muted"'}>${esc(v ? t.pick(v) : t('specs.toConfirm'))}</td></tr>`).join('');
  return `<div class="spec-table rs-card rs-fasteners"><p class="rs-label">${esc(t('specs.title'))}</p><table><tbody>${rows}
    <tr class="is-fit"><th scope="row">${esc(t('specs.fits'))}</th><td data-spec-fit>${esc(vehicle ? vehicleName(vehicle) : VEHICLES.map((x) => x.model).join(', '))}</td></tr>
  </tbody></table></div>`;
}

export function proofStrip(t) {
  const items = [
    ['3.0', 'mm', t('proof.s1')],
    ['180', 'kg', t('proof.s2')],
    ['0', t('proof.holes'), t('proof.s3')],
    ['100', '%', t('proof.s4')],
  ];
  return `<div class="proof rs-card rs-fasteners" data-reveal>${items.map(([n, u, l]) =>
    `<div class="proof__item"><div class="proof__stat"><span data-count="${n}">${n}</span><small>${esc(u)}</small></div><div class="proof__lbl">${esc(l)}</div></div>`).join('')}</div>`;
}

export function processSteps(t) {
  return `<ol class="process" data-reveal>${[1, 2, 3, 4, 5].map((i) => `<li class="process__step" style="--i:${i}">
    <span class="process__num rs-chamfer">0${i}</span>
    <h3>${esc(t(`process.s${i}t`))}</h3><p>${esc(t(`process.s${i}p`))}</p><span class="process__dim">${esc(t(`process.s${i}d`))}</span></li>`).join('')}</ol>`;
}

export function faqList(t) {
  return `<div class="faq" data-reveal>${[1, 2, 3, 4, 5].map((i) => `<details class="faq__item"${i === 1 ? ' open' : ''}>
    <summary><span>${esc(t(`faq.q${i}`))}</span>${icon('plus')}</summary><p>${esc(t(`faq.a${i}`))}</p></details>`).join('')}</div>`;
}

export const FAQ_KEYS = [1, 2, 3, 4, 5];

export function gallery(t, shots = []) {
  const renders = PRODUCTS.find((p) => p.id === 'luggage-rack').images;
  const items = [
    ...shots.map((s) => ({ src: s.src, thumb: s.thumb || s.src, alt: s.alt || t('gallery.shots'), tag: t('gallery.shots') })),
    ...renders.map((r, i) => ({ src: `/assets/img/products/${r}.jpg`, thumb: `/assets/img/products/${r}-sm.jpg`, alt: `${t.pick(PRODUCTS[0].name)} RIVOSHIELD ${i + 1}`, tag: `${String(i + 1).padStart(2, '0')} / ${String(renders.length).padStart(2, '0')}` })),
  ];
  return `<div class="gallery" data-gallery>
    <div class="gallery__track" data-gallery-track>${items.map((it, i) => `<figure class="gallery__item rs-chamfer" data-reveal style="--i:${i % 6}">
      <button type="button" data-lightbox="${esc(it.src)}" aria-label="${esc(it.alt)}"><img src="${esc(it.thumb)}" alt="${esc(it.alt)}" loading="lazy" decoding="async" width="640" height="360"></button>
      <figcaption>${esc(it.tag)}</figcaption></figure>`).join('')}</div>
    <div class="gallery__nav"><button type="button" class="icon-btn" data-gallery-prev aria-label="Previous">${icon('chevron')}</button><button type="button" class="icon-btn" data-gallery-next aria-label="Next">${icon('chevron')}</button></div>
  </div>`;
}

export function quoteForm(t, { id = 'quote' } = {}) {
  const parts = PRODUCTS;
  return `<form class="quote-form rs-card rs-fasteners" data-quote-form novalidate>
  <div class="form-grid">
    <div class="field"><label class="rs-field-label" for="${id}-name">${esc(t('quote.name'))}</label><input class="rs-input" id="${id}-name" name="name" autocomplete="name" required placeholder="${esc(t('quote.namePh'))}"><p class="field__err" hidden></p></div>
    <div class="field"><label class="rs-field-label" for="${id}-phone">${esc(t('quote.phone'))}</label><input class="rs-input" id="${id}-phone" name="phone" type="tel" autocomplete="tel" required placeholder="${esc(t('quote.phonePh'))}" dir="ltr"><p class="field__err" hidden></p></div>
    <div class="field"><label class="rs-field-label" for="${id}-truck">${esc(t('quote.truck'))}</label><select class="rs-input" id="${id}-truck" name="truck" required>
      ${VEHICLES.map((v) => `<option value="${v.id}">${esc(vehicleName(v))} (${esc(v.years)})</option>`).join('')}<option value="other">${esc(t('quote.other'))}</option></select></div>
    <div class="field"><label class="rs-field-label" for="${id}-city">${esc(t('quote.city'))}</label><input class="rs-input" id="${id}-city" name="city" autocomplete="address-level2" placeholder="${esc(t('quote.cityPh'))}"></div>
  </div>
  <fieldset class="field chips-field"><legend class="rs-field-label">${esc(t('quote.parts'))}</legend>
    <div class="chip-checks">${parts.map((p) => `<label class="chip-check"><input type="checkbox" name="parts" value="${p.id}"><span class="rs-chip">${esc(t.pick(p.name))}</span></label>`).join('')}</div></fieldset>
  <div class="field"><label class="rs-field-label" for="${id}-notes">${esc(t('quote.notes'))}</label><textarea class="rs-input" id="${id}-notes" name="notes" rows="3" placeholder="${esc(t('quote.notesPh'))}"></textarea></div>
  <div class="quote-form__foot">
    <button type="submit" class="rs-btn rs-btn--blue rs-fasteners">${icon('whatsapp')} ${esc(t('quote.send'))}</button>
    <p class="quote-form__reassure">${esc(t('quote.reassure'))}</p>
  </div>
  <div class="quote-form__feedback" data-quote-feedback aria-live="polite"></div>
</form>`;
}

export function quoteSection(t) {
  return `<section class="section section--quote" id="quote">
  <div class="container quote-layout">
    <div>${sectionHead(t('quote.label'), t('quote.title'), t('quote.intro'))}
      <ul class="contact-list" data-reveal>
        <li><a href="https://wa.me/${CONFIG.whatsapp}" target="_blank" rel="noopener">${icon('whatsapp')}<span><small>${esc(t('contact.whatsapp'))}</small>${esc(CONFIG.whatsappDisplay)}</span></a></li>
        <li><a href="mailto:${CONFIG.email}">${icon('mail')}<span><small>${esc(t('contact.email'))}</small>${esc(CONFIG.email)}</span></a></li>
        <li><span>${icon('pin')}<span><small>${esc(t('contact.where'))}</small>${esc(t('contact.hours'))}</span></span></li>
      </ul>
    </div>
    ${quoteForm(t)}
  </div>
</section>`;
}
