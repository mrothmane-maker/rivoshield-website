/** Reusable content views (pure string templates). */
import { CONFIG } from '../../config.js';
import { VEHICLES, PAINTS, vehicleName } from '../../data/vehicles.js';
import { PRODUCTS, categoryById, productById, canOrder, formatPrice, imgUrl } from '../../data/products.js';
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

// Built-in renders are JPEG; photos the owner uploads in /admin/ are synced as cloud/<id>.webp
export const img = (name, alt, { size = '', cls = '', lazy = true, w = 1600, h = 900 } = {}) => {
  const src = (s) => imgUrl(name, s);
  return `<img class="${cls}" src="${src(size)}"${size ? '' : ` srcset="${src('sm')} 640w, ${src('md')} 1080w, ${src('')} ${w}w" sizes="(max-width: 760px) calc(100vw - 32px), 50vw"`} alt="${esc(alt)}" width="${size === 'sm' ? 640 : w}" height="${size === 'sm' ? 360 : h}"${lazy ? ' loading="lazy" decoding="async"' : ' fetchpriority="high"'}>`;
};

// Where each part sits on the 640x260 truck drawing: product cards zoom onto it so ten
// accessories on the same truck do not read as ten identical pictures.
const FOCUS = {
  frontBumper: [86, 70, 1.6], rearBumper: [12, 70, 1.6], canopy: [34, 50, 1.3], rack: [34, 48, 1.3],
  lightbar: [46, 30, 1.7], tent: [34, 34, 1.6], jerrycan: [24, 50, 1.8], boards: [34, 44, 1.7],
  awning: [36, 42, 1.7], sliders: [50, 72, 1.5],
};

export function productMedia(p, t, { vehicle = DEMO_VEHICLE, paint, uid, large = false, lazy = true } = {}) {
  if (p.images?.length) return img(p.images[0], `${t.pick(p.name)} RIVOSHIELD`, { size: large ? '' : 'sm', lazy });
  if (!p.acc) {
    return `<div class="cad-placeholder" aria-hidden="true">${icon('cad')}<span>SolidWorks · CAD</span></div>`;
  }
  const svg = renderTruck({ vehicle, paint: paint || 'grey', parts: partsFor([p.id]), highlight: p.acc, uid: uid || `pc-${p.id}`, label: `${t.pick(p.name)}, ${vehicleName(vehicle)}`, className: 'is-product' });
  const f = !large && FOCUS[p.acc];
  return f ? `<span class="truck-focus" style="--fx:${f[0]}%;--fy:${f[1]}%;--fz:${f[2]}">${svg}</span>` : svg;
}

export function statusChip(p, t) {
  return `<span class="rs-chip status-chip status-chip--${p.status}">${p.status === 'available' ? icon('check') : ''}${esc(t(`status.${p.status}`))}</span>`;
}

export function productCard(p, t, { lazy = true, h = 3 } = {}) {
  const cat = categoryById(p.cat);
  const href = t.url(`/products/${p.id}.html`);
  return `<article class="product-card rs-card rs-fasteners${p.featured ? ' is-featured' : ''}" data-product-card="${p.id}" data-cat="${p.cat}" data-status="${p.status}" data-interests="${p.interests.join(' ')}" data-reveal>
  <a class="product-card__media" href="${href}" tabindex="-1" aria-hidden="true">
    ${productMedia(p, t, { lazy })}
    ${statusChip(p, t)}
    <span class="rs-chip fit-chip" data-fit-chip hidden></span>
  </a>
  <div class="product-card__body">
    <p class="product-card__cat">${esc(t.pick(cat?.short))}</p>
    <h${h} class="product-card__name"><a href="${href}">${esc(t.pick(p.name))}</a></h${h}>
    <p class="product-card__short">${esc(t.pick(p.short))}</p>
    <footer class="product-card__foot">
      <span class="price${p.price ? ' price--fixed' : ''}">${esc(formatPrice(p, t.lang) || t('price.onQuote'))}</span>
      <span class="product-card__btns">
        <button type="button" class="icon-btn icon-btn--sm fav-btn" data-fav="${p.id}" aria-pressed="false" aria-label="${esc(t('btn.save'))}">${icon('heart')}</button>
        ${canOrder(p) ? btn(t('btn.add'), '', { size: 'sm', variant: 'outline', attrs: `data-add="${p.id}" data-label-add="${esc(t('btn.add'))}" data-label-added="${esc(t('btn.added'))}"` }) : ''}
      </span>
    </footer>
  </div>
</article>`;
}

export function vehicleCard(v, t, { tag = 'button', href = '', lazy = true, priority = false } = {}) {
  const inner = `<span class="vehicle-card__stage" aria-hidden="true">${vehicleVisual(v, { uid: `vc-${v.id}`, lazy, priority })}</span>
    <span class="vehicle-card__name">${esc(vehicleName(v))}</span>
    <span class="vehicle-card__years"><bdi dir="ltr">${esc(v.years)}</bdi>${v.fit === 'confirmed' ? ` · <span class="ok">${icon('check')}<span class="sr-only">${esc(t('picker.confirmed'))}</span></span>` : ''}</span>`;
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

/**
 * "The cut": an SVG outline laid over a plate. The motion module draws it (stroke-dashoffset) when
 * the plate enters the screen and again on hover; without motion it is simply a drawn outline.
 * The path is computed from the element's size at run time (assets/js/motion/cut.js).
 */
export const cutFrame = (kind = '') => `<svg class="cut-frame${kind ? ` cut-frame--${kind}` : ''}" aria-hidden="true" focusable="false"><path class="cut-frame__line"/></svg>`;

/**
 * Signature section, "du plan à la tôle": a plate drawn in SolidWorks style. While you scroll the
 * five steps, a laser head cuts its outline; each step lights up when the cut reaches it.
 * Static (no JS / reduced motion): the plate is fully cut and every step is shown.
 */
export function processDrawing(t) {
  const W = 600, H = 380, c = 44, m = 12;
  const outline = `M${c + m},${m} H${W - c - m} L${W - m},${c + m} V${H - c - m} L${W - c - m},${H - m} H${c + m} L${m},${H - c - m} V${c + m} Z`;
  const holes = [[72, 72], [W - 72, 72], [72, H - 72], [W - 72, H - 72]];
  const slot = `M${W / 2 - 70},${H / 2 - 16} H${W / 2 + 70} A16,16 0 0 1 ${W / 2 + 70},${H / 2 + 16} H${W / 2 - 70} A16,16 0 0 1 ${W / 2 - 70},${H / 2 - 16} Z`;
  return `<div class="cutline" data-cutline>
  <figure class="cutline__stage rs-card" aria-hidden="true">
    <svg class="cutline__svg" viewBox="0 0 ${W} ${H}" focusable="false">
      <g class="cutline__grid">${Array.from({ length: 11 }, (_, i) => `<line x1="${i * 60}" y1="0" x2="${i * 60}" y2="${H}"/>`).join('')}${Array.from({ length: 7 }, (_, i) => `<line x1="0" y1="${i * 60 + 10}" x2="${W}" y2="${i * 60 + 10}"/>`).join('')}</g>
      <path class="cutline__guide" d="${outline}"/>
      <g class="cutline__dims"><line x1="${c + m}" y1="${H + 0}" x2="${W - c - m}" y2="${H + 0}"/></g>
      <g class="cutline__holes">${holes.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13"/>`).join('')}<path d="${slot}"/></g>
      <path class="cutline__cut" d="${outline}" pathLength="1"/>
      <circle class="cutline__head" cx="${c + m}" cy="${m}" r="6"/>
    </svg>
    <figcaption class="cutline__readout"><span>${esc(t('process.plate'))}</span><span><b data-cutline-pct>100</b> %</span></figcaption>
  </figure>
  ${processSteps(t)}
</div>`;
}

export function processSteps(t) {
  return `<ol class="process">${[1, 2, 3, 4, 5].map((i) => `<li class="process__step" style="--i:${i}" data-step="${i}">
    <span class="process__num rs-chamfer">${i}</span>
    <h3>${esc(t(`process.s${i}t`))}</h3><p>${esc(t(`process.s${i}p`))}</p><span class="process__dim">${esc(t(`process.s${i}d`))}</span></li>`).join('')}</ol>`;
}

export function faqList(t) {
  return `<div class="faq" data-reveal>${[1, 2, 3, 4, 5].map((i) => `<details class="faq__item"${i === 1 ? ' open' : ''}>
    <summary><span>${esc(t(`faq.q${i}`))}</span>${icon('plus')}</summary><p>${esc(t(`faq.a${i}`))}</p></details>`).join('')}</div>`;
}

export const FAQ_KEYS = [1, 2, 3, 4, 5];

export function gallery(t, shots = []) {
  // the first product with photos (the rack, unless the owner removed it in /admin/)
  const shown = PRODUCTS.find((p) => p.images?.length);
  const renders = shown?.images || [];
  const items = [
    ...shots.map((s) => ({ src: s.src, thumb: s.thumb || s.src, alt: s.alt || t('gallery.shots'), tag: t('gallery.shots') })),
    ...renders.map((r, i) => ({ src: imgUrl(r), thumb: imgUrl(r, 'sm'), alt: `${t.pick(shown.name)} RIVOSHIELD ${i + 1}`, tag: `${String(i + 1).padStart(2, '0')} / ${String(renders.length).padStart(2, '0')}` })),
  ];
  return `<div class="gallery" data-gallery>
    <div class="gallery__track" data-gallery-track>${items.map((it, i) => `<figure class="gallery__item rs-chamfer" data-reveal style="--i:${i % 6}">
      <button type="button" data-lightbox="${esc(it.src)}" aria-label="${esc(it.alt)}"><img src="${esc(it.thumb)}" alt="${esc(it.alt)}" loading="lazy" decoding="async" width="640" height="360"></button>
      <figcaption><bdi dir="ltr">${esc(it.tag)}</bdi></figcaption></figure>`).join('')}</div>
    <div class="gallery__nav"><button type="button" class="icon-btn" data-gallery-prev aria-label="${esc(t('btn.prev'))}">${icon('chevron')}</button><button type="button" class="icon-btn" data-gallery-next aria-label="${esc(t('btn.next'))}">${icon('chevron')}</button></div>
  </div>`;
}

export function quoteForm(t, { id = 'quote' } = {}) {
  const parts = PRODUCTS.filter(canOrder);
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
  <fieldset class="field pay-field"><legend class="rs-field-label">${esc(t('order.payment'))}</legend>
    <div class="chip-checks">
      <label class="chip-check"><input type="radio" name="payment" value="workshop" checked><span class="rs-chip">${esc(t('order.payWorkshop'))}</span></label>
      <label class="chip-check"><input type="radio" name="payment" value="delivery"><span class="rs-chip">${esc(t('order.payDelivery'))}</span></label>
    </div></fieldset>
  <div class="field" data-address hidden><label class="rs-field-label" for="${id}-address">${esc(t('order.address'))}</label><textarea class="rs-input" id="${id}-address" name="address" rows="2" autocomplete="street-address" placeholder="${esc(t('order.addressPh'))}"></textarea><p class="field__err" hidden></p></div>
  <div class="field"><label class="rs-field-label" for="${id}-notes">${esc(t('quote.notes'))}</label><textarea class="rs-input" id="${id}-notes" name="notes" rows="3" placeholder="${esc(t('quote.notesPh'))}"></textarea></div>
  <div class="quote-form__foot">
    <button type="submit" class="rs-btn rs-btn--blue rs-fasteners" data-guide-stop data-order-submit><span data-order-label>${esc(t('order.send'))}</span> ${icon('arrow')}</button>
    <p class="quote-form__reassure">${esc(t('order.reassure'))}</p>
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

/** Builder step 1 (truck + paint). Rendered into the page at build time and again by BuilderView. */
export function builderStep1(t) {
  return `<div class="builder__step">
        <h2 tabindex="-1">${esc(t('builder.s1t'))}</h2>
        <div class="builder__vehicles" data-builder-vehicles>${VEHICLES.map((v, i) => vehicleCard(v, t, { lazy: i > 5, priority: i < 2 })).join('')}</div>
        <button type="button" class="link-btn builder__change" data-change-truck>${icon('pickup')} ${esc(t('builder.change'))}</button>
        <p class="rs-field-label" style="margin-top:var(--space-4)">${esc(t('builder.colorT'))}</p>
        <div data-builder-swatches></div>
        <div class="builder__nav"><span></span>${btn(t('btn.next'), '', { ico: 'arrow', attrs: 'data-go="2"' })}</div>
      </div>`;
}
