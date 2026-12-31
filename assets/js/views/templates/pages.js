/** Page bodies (pure string templates). Rendered by tools/build.mjs, enhanced by controllers. */
import { CONFIG } from '../../config.js';
import { VEHICLES, vehicleName, photoCreditUrl } from '../../data/vehicles.js';
import { PRODUCTS, CATEGORIES, INTERESTS, categoryById, canOrder, formatPrice } from '../../data/products.js';
import { LEGAL, LEGAL_PAGES, LEGAL_PATHS } from '../../data/legal.js';
import { renderTruck } from './truck.js';
import { vehicleVisual } from './vehicleVisual.js';
import { icon } from './icons.js';
import { esc, disp, btn, sectionHead } from './layout.js';
import { productCard, vehicleCard, proofStrip, processSteps, processDrawing, cutFrame, faqList, gallery, quoteSection, quoteForm, specTable, statusChip, img, partsFor, paintSwatches, builderStep1 } from './components.js';

const HERO_PARTS = ['rack', 'frontBumper', 'rearBumper', 'lightbar'];

function crumbs(t, items) {
  return `<nav class="crumbs container" aria-label="Breadcrumb"><ol>
    <li><a href="${t.url('/')}">${esc(t('nav.home'))}</a></li>
    ${items.map(([label, href]) => `<li>${href ? `<a href="${href}">${esc(label)}</a>` : `<span aria-current="page">${esc(label)}</span>`}</li>`).join('')}
  </ol></nav>`;
}

export function home(t, { shots = [] } = {}) {
  return `
<section class="hero" data-hero>
  <div class="hero__media" data-hero-media aria-hidden="true">
    ${CONFIG.heroClips ? `<img class="hero__poster" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="" width="1280" height="720" fetchpriority="high" decoding="async" data-hero-poster>
    <script>(function(){var n=${CONFIG.heroClips},i=Math.floor(Math.random()*n),s=matchMedia('(max-width: 760px)').matches?'-sm':'';window.__rsHeroFirst=i;document.currentScript.previousElementSibling.src='/assets/video/clips/'+String(i+1).padStart(2,'0')+s+'.jpg';})();</script>
    <noscript><img class="hero__poster" src="/assets/video/clips/01.jpg" alt="" width="1280" height="720"></noscript>`
      : `<img class="hero__poster" src="${CONFIG.heroPoster}" alt="" width="1600" height="900" fetchpriority="high">`}
  </div>
  <div class="hero__veil"></div>
  <div class="container hero__inner">
    <div class="hero__plate" data-cut="hero">
      ${cutFrame('hero')}
      <p class="rs-label hero__label">${t('hero.label').split(' · ').map((x) => `<span>${esc(x)}</span>`).join('<span class="hero__label-sep" aria-hidden="true"> · </span>')}</p>
      <h1 class="hero__title">${disp(t('hero.title'))}</h1>
      <p class="hero__sub">${esc(t('hero.sub'))}</p>
      <div class="hero__ctas">
        ${btn(t('hero.cta1'), '#picker', { ico: 'arrow', variant: 'blue', attrs: 'data-guide-stop' })}
        ${btn(t('hero.cta2'), t.url('/collections.html'), { variant: 'outline' }).replace('rs-btn--outline', 'rs-btn--outline rs-btn--on-photo')}
      </div>
    </div>
  </div>
  <div class="container hero__foot">
    <span class="hero__coord" dir="ltr">32.24° N · 7.95° W</span>
    <span class="hero__caption">${esc(t('hero.where'))}</span>
    <button type="button" class="icon-btn hero__pause" data-hero-pause aria-label="${esc(t('hero.pause'))}" data-label-play="${esc(t('hero.play'))}" data-label-pause="${esc(t('hero.pause'))}">${icon('pause')}</button>
  </div>
</section>

<section class="section section--picker" id="picker">
  <div class="container">
    ${sectionHead(t('picker.label'), t('picker.title'), t('picker.intro'))}
    <div class="vehicle-grid" data-vehicle-grid data-guide-stop>${VEHICLES.map((v) => vehicleCard(v, t)).join('')}</div>
    <div class="preview rs-card rs-fasteners" data-picker-preview hidden></div>
  </div>
</section>

<section class="section section--blueprint" id="products">
  <div class="container">
    <div class="section-head-row">
      ${sectionHead(t('products.label'), t('products.title'), t('products.intro'))}
      <a class="link-arrow" data-guide-stop href="${t.url('/collections.html')}">${esc(t('products.all'))}${icon('arrow')}</a>
    </div>
    <div class="cat-tabs" role="tablist" aria-label="${esc(t('collections.category'))}" data-cat-tabs>
      <button type="button" role="tab" aria-selected="true" data-cat-tab="all">${esc(t('collections.all'))}</button>
      ${CATEGORIES.map((c) => `<button type="button" role="tab" aria-selected="false" data-cat-tab="${c.id}">${icon(c.icon)}${esc(t.pick(c.short))}</button>`).join('')}
    </div>
    <p class="for-truck" data-for-truck hidden></p>
    <div class="product-grid" data-product-grid>${PRODUCTS.map((p) => productCard(p, t)).join('')}</div>
  </div>
</section>

<section class="section section--process" id="process">
  <div class="container">
    ${sectionHead(t('process.label'), t('process.title'), t('process.intro'))}
    ${processDrawing(t)}
    ${proofStrip(t)}
  </div>
</section>

<section class="section section--raised" id="gallery">
  <div class="container">${sectionHead(t('gallery.label'), t('gallery.title'))}</div>
  <div class="container container--bleed">${gallery(t, shots)}</div>
</section>

<section class="section" id="faq">
  <div class="container narrow">${sectionHead(t('faq.label'), t('faq.title'))}${faqList(t)}</div>
</section>

${quoteSection(t)}`;
}

export function collections(t, { cat = null } = {}) {
  const c = cat ? categoryById(cat) : null;
  const title = c ? t.pick(c.name) : t('collections.title');
  return `
${crumbs(t, c ? [[t('collections.title'), t.url('/collections.html')], [title]] : [[title]])}
<section class="section section--top">
  <div class="container">
    <header class="page-head" data-reveal><p class="rs-label">${esc(t('collections.label'))}</p><h1 class="page-title">${disp(title)}</h1><p class="section-intro">${esc(t('collections.intro'))}</p></header>
    <div class="shop" data-shop data-preset-cat="${cat || ''}">
      <button type="button" class="shop__toggle rs-btn rs-btn--outline rs-btn--sm" data-filters-toggle aria-expanded="false" aria-controls="shop-filters">${icon('sliders')}<span data-filters-label>${esc(t('collections.filterBtn'))}</span></button>
      <aside class="shop__filters rs-card rs-fasteners" id="shop-filters" data-filters aria-label="${esc(t('collections.filters'))}">
        <div class="field"><label class="rs-field-label" for="f-vehicle">${esc(t('collections.vehicle'))}</label>
          <select class="rs-input" id="f-vehicle" data-filter="vehicle"><option value="">${esc(t('collections.anyVehicle'))}</option>${VEHICLES.map((v) => `<option value="${v.id}">${esc(vehicleName(v))}</option>`).join('')}</select></div>
        <fieldset class="field"><legend class="rs-field-label">${esc(t('collections.category'))}</legend><div class="chip-radios">
          <label class="chip-check"><input type="radio" name="cat" value="" data-filter="cat"${cat ? '' : ' checked'}><span class="rs-chip">${esc(t('collections.all'))}</span></label>
          ${CATEGORIES.map((x) => `<label class="chip-check"><input type="radio" name="cat" value="${x.id}" data-filter="cat"${cat === x.id ? ' checked' : ''}><span class="rs-chip">${esc(t.pick(x.short))}</span></label>`).join('')}</div></fieldset>
        <fieldset class="field"><legend class="rs-field-label">${esc(t('collections.interest'))}</legend><div class="chip-radios">
          <label class="chip-check"><input type="radio" name="interest" value="" data-filter="interest" checked><span class="rs-chip">${esc(t('collections.all'))}</span></label>
          ${INTERESTS.map((x) => `<label class="chip-check"><input type="radio" name="interest" value="${x.id}" data-filter="interest"><span class="rs-chip">${esc(t.pick(x.name))}</span></label>`).join('')}</div></fieldset>
        <fieldset class="field"><legend class="rs-field-label">${esc(t('collections.status'))}</legend><div class="chip-radios">
          <label class="chip-check"><input type="radio" name="status" value="" data-filter="status" checked><span class="rs-chip">${esc(t('collections.all'))}</span></label>
          ${['available', 'soon', 'request'].map((s) => `<label class="chip-check"><input type="radio" name="status" value="${s}" data-filter="status"><span class="rs-chip">${esc(t(`status.${s}`))}</span></label>`).join('')}</div></fieldset>
        <button type="button" class="link-arrow" data-filters-clear>${esc(t('btn.clear'))}</button>
      </aside>
      <div class="shop__main">
        <div class="shop__bar">
          <label class="shop__search">${icon('search')}<input type="search" data-filter="q" placeholder="${esc(t('header.searchHint'))}" aria-label="${esc(t('header.search'))}"></label>
          <p class="shop__count" data-count aria-live="polite">${esc(t('collections.results', { n: PRODUCTS.length }))}</p>
          <label class="shop__sort"><span class="sr-only">${esc(t('collections.sort'))}</span><select class="rs-input" data-filter="sort">
            <option value="featured">${esc(t('collections.sortFeatured'))}</option><option value="status">${esc(t('collections.sortStatus'))}</option><option value="name">${esc(t('collections.sortName'))}</option></select></label>
        </div>
        <div class="product-grid product-grid--shop" data-product-grid>${PRODUCTS.map((p, i) => productCard(p, t, { h: 2, lazy: i > 0 })).join('')}</div>
        <p class="empty" data-empty hidden>${esc(t('collections.none'))}</p>
      </div>
    </div>
  </div>
</section>`;
}

export function product(t, p) {
  const cat = categoryById(p.cat);
  const related = PRODUCTS.filter((x) => x.id !== p.id && (x.requires?.includes(p.id) || p.requires?.includes(x.id) || x.cat !== p.cat)).slice(0, 3);
  const media = p.images?.length
    ? `<div class="pgallery" data-pgallery>
        <div class="pgallery__main rs-chamfer">${img(p.images[0], `${t.pick(p.name)} RIVOSHIELD`, { lazy: false, cls: 'pgallery__img' })}</div>
        <div class="pgallery__thumbs">${p.images.map((im, i) => `<button type="button" class="pgallery__thumb rs-chamfer" data-pgallery-thumb="${im}" aria-pressed="${i === 0}">${img(im, `${t.pick(p.name)} ${i + 1}`, { size: 'sm' })}</button>`).join('')}</div>
      </div>`
    : '';
  const verified = VEHICLES.filter((v) => v.fit === 'confirmed').map(vehicleName);
  const fitDefault = t('product.fitDefault', { list: verified.join(t.lang === 'ar' ? ' و' : t.lang === 'en' ? ' and ' : ' et ') });
  const stage = p.acc ? `<div class="pstage rs-card rs-fasteners" data-pstage data-parts="${partsFor([p.id]).join(' ')}" data-acc="${p.acc}">
      <div class="pstage__truck" data-pstage-truck>${renderTruck({ vehicle: VEHICLES[0], parts: partsFor([p.id]), highlight: p.acc, uid: 'ps', label: t.pick(p.name) })}</div>
      <p class="pstage__cap" data-pstage-cap>${esc(t('product.illustration', { vehicle: vehicleName(VEHICLES[0]) }))}</p>
      ${paintSwatches(t, VEHICLES[0].color)}
    </div>` : '';
  return `
${crumbs(t, [[t('collections.title'), t.url('/collections.html')], [t.pick(cat.name), t.url(`/${cat.slug}.html`)], [t.pick(p.name)]])}
<section class="section section--top" data-product-page="${p.id}">
  <div class="container product-layout">
    <div class="product-layout__media" data-reveal>${media}${stage}${!media && !stage ? `<div class="cad-placeholder cad-placeholder--lg rs-chamfer">${icon('cad')}<span>SolidWorks · CAD</span></div>` : ''}</div>
    <div class="product-layout__info" data-reveal>
      <p class="rs-label">${esc(t.pick(cat.name))}</p>
      <h1 class="page-title">${disp(t.pick(p.name))}</h1>
      <div class="product-meta">${statusChip(p, t)}<span class="price${p.price ? ' price--fixed' : ''}">${esc(formatPrice(p, t.lang) || t('price.onQuote'))}</span></div>
      <p class="lead">${esc(t.pick(p.short))}</p>
      <div class="fit-box rs-card" data-fit-box>
        <p class="fit-box__q">${icon('pickup')}<span>${esc(t('product.fitQ'))}</span></p>
        <label class="rs-field-label" for="fit-vehicle">${esc(t('product.fitOn'))}</label>
        <select class="rs-input" id="fit-vehicle" data-fit-select><option value="">${esc(t('header.chooseTruck'))}</option>${VEHICLES.map((v) => `<option value="${v.id}">${esc(vehicleName(v))} (${esc(v.years)})</option>`).join('')}</select>
        <p class="fit-box__result" data-fit-result data-default="${esc(fitDefault)}" aria-live="polite">${esc(fitDefault)}</p>
      </div>
      <div class="product-actions">
        ${canOrder(p) ? `<a class="rs-btn rs-btn--blue rs-fasteners" data-order-part="${p.id}" href="${t.url('/builder.html')}?add=${p.id}#send">${icon('bag')}${esc(t('product.quote'))}${icon('arrow')}</a>
        ${btn(t('btn.add'), '', { variant: 'outline', attrs: `data-add="${p.id}" data-label-add="${esc(t('btn.add'))}" data-label-added="${esc(t('btn.added'))}"`, ico: 'plus' })}` : `<p class="note">${esc(t('product.soonNote'))}</p>`}
        <button type="button" class="icon-btn fav-btn" data-fav="${p.id}" aria-pressed="false" aria-label="${esc(t('btn.save'))}">${icon('heart')}</button>
      </div>
      <p>${esc(t.pick(p.desc))}</p>
      ${p.requires?.length ? `<p class="note">${icon('rack')} ${esc(t('fit.requires'))}</p>` : ''}
      ${specTable(p, t)}
    </div>
  </div>
</section>
<section class="section section--raised">
  <div class="container">${sectionHead(t('product.label'), t('product.related'))}<div class="product-grid">${related.map((r) => productCard(r, t)).join('')}</div></div>
</section>`;
}

export function vehicle(t, v) {
  const name = vehicleName(v);
  const bed = v.bed;
  return `
${crumbs(t, [[t('nav.vehicles'), t.url('/vehicles/')], [name]])}
<section class="section section--top vehicle-hero" data-vehicle-page="${v.id}">
  <div class="container vehicle-hero__grid">
    <div data-reveal>
      <p class="rs-label">${esc(t('vehicle.label'))} · ${esc(v.make)}</p>
      <h1 class="page-title">${disp(t('vehicle.title', { vehicle: name }))}</h1>
      <p class="section-intro">${esc(t('vehicle.intro', { vehicle: name, years: v.years }))}</p>
      <dl class="bed-specs">
        <div><dt>${esc(t('picker.length'))}</dt><dd>${bed ? `${esc(bed.length)} <small>mm</small>` : esc(t('specs.toConfirm'))}</dd></div>
        <div><dt>${esc(t('picker.width'))}</dt><dd>${bed ? `${esc(bed.width)} <small>mm</small>` : esc(t('specs.toConfirm'))}</dd></div>
        <div><dt>${esc(t('picker.depth'))}</dt><dd>${bed ? `${esc(bed.depth)} <small>mm</small>` : esc(t('specs.toConfirm'))}</dd></div>
      </dl>
      <p class="fit-status fit-status--${v.fit}">${icon(v.fit === 'confirmed' ? 'check' : 'cad')} ${esc(t(v.fit === 'confirmed' ? 'picker.confirmed' : 'picker.check'))}</p>
      <div class="hero__ctas">${btn(t('vehicle.build'), t.url(`/builder.html?vehicle=${v.id}`), { ico: 'arrow', variant: 'blue', attrs: `data-set-vehicle="${v.id}" data-guide-stop` })}</div>
    </div>
    <div class="vehicle-hero__stage" data-reveal>
      ${v.photo ? `${vehicleVisual(v, { size: '', lazy: false, cls: 'vstudio--hero' })}${v.credit ? `<p class="photo-credit">${esc(t('vehicle.photoCredit'))} <a href="${photoCreditUrl(v)}" target="_blank" rel="noopener nofollow">Wikimedia Commons</a></p>` : ''}` : `<div class="stage"><div class="stage__truck is-driving">${renderTruck({ vehicle: v, parts: HERO_PARTS, uid: 'vh', label: name })}</div></div>`}
    </div>
  </div>
</section>
<section class="section section--blueprint">
  <div class="container">${sectionHead(t('products.label'), t('vehicle.parts'))}<div class="product-grid">${PRODUCTS.map((p) => productCard(p, t)).join('')}</div></div>
</section>
<section class="section">
  <div class="container">${sectionHead(t('nav.vehicles'), t('vehicle.other'))}<div class="vehicle-grid">${VEHICLES.filter((x) => x.id !== v.id).map((x) => vehicleCard(x, t, { tag: 'a', href: t.url(`/vehicles/${x.id}.html`) })).join('')}</div></div>
</section>`;
}

export function vehiclesIndex(t) {
  return `
${crumbs(t, [[t('nav.vehicles')]])}
<section class="section section--top"><div class="container">
  <header class="page-head" data-reveal><p class="rs-label">${esc(t('nav.vehicles'))}</p><h1 class="page-title">${disp(t('mega.byVehicle'))}</h1><p class="section-intro">${esc(t('picker.intro'))}</p></header>
  <div class="vehicle-grid">${VEHICLES.map((v, i) => vehicleCard(v, t, { tag: 'a', href: t.url(`/vehicles/${v.id}.html`), lazy: i > 3, priority: i < 2 })).join('')}</div>
</div></section>`;
}

export function builder(t) {
  return `
<section class="section section--top builder-page">
  <div class="container">
    <header class="page-head" data-reveal><p class="rs-label">${esc(t('builder.label'))}</p><h1 class="page-title">${disp(t('builder.title'))}</h1><p class="section-intro">${esc(t('builder.intro'))}</p></header>
    <ol class="stepper" data-stepper>
      ${[1, 2, 3].map((i) => `<li><button type="button" data-step-btn="${i}"${i === 1 ? ' aria-current="step"' : ''}><span class="stepper__num rs-chamfer">${i}</span><span>${esc(t(`builder.s${i}`))}</span></button></li>`).join('')}
    </ol>
    <div class="builder" data-builder>
      <div class="builder__stage stage rs-card rs-fasteners" data-stage>
        <div class="stage__meta"><span class="stage__photo" data-stage-photo aria-hidden="true"></span><span class="rs-label" data-stage-name role="status" aria-live="polite">${esc(t('builder.pickFirst'))}</span><span class="stage__count" data-stage-count></span></div>
        <div class="stage__truck" data-stage-truck>${renderTruck({ vehicle: VEHICLES[0], ghost: true, uid: 'bs', label: '' })}</div>
        <div class="stage__ground" aria-hidden="true"></div>
      </div>
      <div class="builder__panel" data-builder-panel>${builderStep1(t)}</div>
    </div>
  </div>
</section>`;
}

export function about(t, { shots = [] } = {}) {
  return `
${crumbs(t, [[t('nav.workshop')]])}
<section class="section section--top">
  <div class="container about-grid">
    <div data-reveal><p class="rs-label">${esc(t('about.label'))}</p><h1 class="page-title">${disp(t('about.title'))}</h1>
      <p class="lead">${esc(t('about.p1'))}</p><p>${esc(t('about.p2'))}</p>
      <div class="hero__ctas">${btn(t('hero.cta1'), t.url('/builder.html'), { ico: 'arrow', variant: 'blue', attrs: 'data-guide-stop' })}</div></div>
    <figure class="about-figure rs-chamfer" data-reveal>${img('rack-9', 'RIVOSHIELD luggage rack fitted on a pickup', { lazy: false, w: 1600, h: 1235 })}</figure>
  </div>
</section>
<section class="section section--blueprint">
  <div class="container">${sectionHead(t('about.label'), t('about.values'))}
    <div class="values">${[1, 2, 3].map((i) => `<article class="value rs-card rs-fasteners" data-reveal><span class="value__num">0${i}</span><h3>${esc(t(`about.v${i}t`))}</h3><p>${esc(t(`about.v${i}p`))}</p></article>`).join('')}</div>
  </div>
</section>
<section class="section"><div class="container visit">
  <div data-reveal>${sectionHead(t('about.visitLabel'), t('about.visitT'), t('about.visitP'))}
    <a class="link-arrow" href="${t.url('/')}#process">${esc(t('about.visitProcess'))} →</a></div>
  <div class="visit__facts rs-card rs-fasteners" data-cut>
    <dl>
      <div><dt>${esc(t('contact.where'))}</dt><dd>${esc(t('hero.where'))}</dd></div>
      <div><dt>${esc(t('about.visitCoords'))}</dt><dd dir="ltr">32.24° N · 7.95° W</dd></div>
      <div><dt>${esc(t('about.visitHours'))}</dt><dd>${esc(t('contact.hours'))}</dd></div>
    </dl>
    <a class="rs-btn rs-btn--blue rs-fasteners" href="https://wa.me/${CONFIG.whatsapp}" target="_blank" rel="noopener">${icon('whatsapp')}${esc(t('about.visitCall'))}</a>
  </div>
</div></section>`;
}

export function contact(t) {
  return `
${crumbs(t, [[t('nav.contact')]])}
<section class="section section--top section--quote" id="quote">
  <div class="container quote-layout">
    <div>
      <header class="page-head" data-reveal><p class="rs-label">${esc(t('contact.label'))}</p><h1 class="page-title">${disp(t('contact.title'))}</h1><p class="section-intro">${esc(t('quote.intro'))}</p></header>
      <ul class="contact-list" data-reveal>
        <li><a href="https://wa.me/${CONFIG.whatsapp}" target="_blank" rel="noopener">${icon('whatsapp')}<span><small>${esc(t('contact.whatsapp'))}</small>${esc(CONFIG.whatsappDisplay)}</span></a></li>
        <li><a href="mailto:${CONFIG.email}">${icon('mail')}<span><small>${esc(t('contact.email'))}</small>${esc(CONFIG.email)}</span></a></li>
        ${CONFIG.instagram ? `<li><a href="${CONFIG.instagram}" target="_blank" rel="noopener">${icon('instagram')}<span><small>${esc(t('contact.instagram'))}</small>@rivoshield</span></a></li>` : ''}
        ${CONFIG.facebook ? `<li><a href="${CONFIG.facebook}" target="_blank" rel="noopener">${icon('facebook')}<span><small>${esc(t('contact.facebook'))}</small>RIVOSHIELD</span></a></li>` : ''}
        <li><span>${icon('pin')}<span><small>${esc(t('contact.where'))}</small>${esc(t('contact.hours'))}</span></span></li>
      </ul>
    </div>
    ${quoteForm(t, { id: 'contact' })}
  </div>
</section>
<section class="section section--raised" id="faq"><div class="container narrow">${sectionHead(t('faq.label'), t('faq.title'))}${faqList(t)}</div></section>`;
}

/** Legal pages (privacy, terms, sale, notice, cookies, accessibility), from data/legal.js. */
export function legal(t, key) {
  const L = LEGAL[t.lang] || LEGAL.fr;
  const doc = L[key];
  const fill = (s) => esc(s.replace(/\{email\}/g, CONFIG.email).replace(/\{phone\}/g, CONFIG.whatsappDisplay).replace(/\{site\}/g, CONFIG.siteUrl.replace('https://', '')))
    .replace(/\[\[(.+?)\]\]/g, (_, x) => `<mark class="legal-todo"><span>${esc(L.todo)}${t.lang === 'fr' ? '&nbsp;:' : ':'}</span> ${x}</mark>`);
  const body = doc.sections.map((sec) => `<section class="legal__sec" id="${sec.id}" aria-labelledby="h-${sec.id}">
      <h2 id="h-${sec.id}">${esc(sec.h)}</h2>
      ${(sec.lead || []).map((x) => `<p>${fill(x)}</p>`).join('')}
      ${sec.ul ? (sec.ul.every((x) => /^\d+\.\s/.test(x))
    ? `<ol>${sec.ul.map((x) => `<li>${fill(x.replace(/^\d+\.\s/, ''))}</li>`).join('')}</ol>`
    : `<ul>${sec.ul.map((x) => `<li>${fill(x)}</li>`).join('')}</ul>`) : ''}
      ${(sec.p || []).map((x) => `<p>${fill(x)}</p>`).join('')}
    </section>`).join('');
  return `
${crumbs(t, [[doc.label]])}
<section class="section section--top legal">
  <div class="container">
    <header class="page-head legal__head"><p class="rs-label">${esc(L.others)}</p><h1 class="page-title">${disp(doc.title)}</h1><p class="legal__date">${esc(L.updated)}</p><p class="section-intro">${fill(doc.intro)}</p></header>
    <div class="legal__grid">
      <nav class="legal__toc" aria-label="${esc(L.toc)}"><p class="legal__toc-h">${esc(L.toc)}</p><ol>${doc.sections.map((sec) => `<li><a href="#${sec.id}">${esc(sec.h)}</a></li>`).join('')}</ol></nav>
      <div class="prose legal__body">${body}</div>
    </div>
    <nav class="legal__others" aria-label="${esc(L.more)}"><p class="legal__toc-h">${esc(L.more)}</p><ul>${LEGAL_PAGES.map((k) => `<li><a href="${t.url(LEGAL_PATHS[k])}"${k === key ? ' aria-current="page"' : ''}>${esc(L[k].label)}</a></li>`).join('')}</ul></nav>
  </div>
</section>`;
}

export function account(t) {
  return `
<section class="section section--top account-page">
  <div class="container">
    <header class="page-head"><p class="rs-label">${esc(t('header.account'))}</p><h1 class="page-title" data-account-title>${esc(t('account.title'))}</h1></header>
    <div data-account><noscript>${esc(t('account.signInPrompt'))}</noscript></div>
  </div>
</section>`;
}

/** Order: confirmation right after ordering (?new=1) and tracking. Filled by OrderPageView. */
export function orderPage(t) {
  return `
<section class="section section--top order-page">
  <div class="container">
    <header class="page-head"><p class="rs-label">${esc(t('order.label'))}</p><h1 class="page-title" data-order-title>${esc(t('order.track'))}</h1></header>
    <div data-order-page aria-live="polite"><noscript>${esc(t('order.needSignIn'))}</noscript></div>
  </div>
</section>`;
}

/** Owner tools: orders, products, visitors. French only; filled by AdminView after an admin check. */
export function adminPage(t) {
  return `
<section class="section section--top admin-page">
  <div class="container container--wide">
    <header class="page-head"><p class="rs-label">${esc(t('admin.label'))}</p><h1 class="page-title">${esc(t('admin.title'))}</h1></header>
    <div data-admin><noscript>${esc(t('admin.noscript'))}</noscript></div>
  </div>
</section>`;
}

export function notFound(t) {
  return `
<section class="section section--top notfound">
  <div class="container notfound__grid">
    <div class="pk" aria-hidden="true"><span class="pk__top">RS</span><span class="pk__num">???<small>km</small></span></div>
    <div>
      <p class="rs-label">404 · ${esc(t('notFound.label'))}</p>
      <h1 class="page-title">${disp(t('notFound.title'))}</h1>
      <p class="section-intro">${esc(t('notFound.text'))}</p>
      <div class="notfound__ctas">${btn(t('notFound.home'), t.url('/'), { ico: 'arrow', variant: 'blue' })}${btn(t('notFound.products'), t.url('/collections.html'), { variant: 'outline' })}</div>
    </div>
  </div>
</section>`;
}
