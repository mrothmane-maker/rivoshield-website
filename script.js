// ─────────────────────────────────────────────
// 1. Pickup data (double-cab load bays, mm, approximate)
//    "confirmed" = fit verified by RIVOSHIELD; "check" = we confirm before order
// ─────────────────────────────────────────────
const PICKUPS = [
  { id: 'hilux',    make: 'Toyota',     model: 'Hilux',       length: '1525–1570 mm', width: '1645 mm',   depth: '481 mm', fit: 'confirmed' },
  { id: 'ranger',   make: 'Ford',       model: 'Ranger',      length: '1547–1613 mm', width: '1584 mm',   depth: '529 mm', fit: 'check' },
  { id: 'dmax',     make: 'Isuzu',      model: 'D-Max',       length: '1520–1570 mm', width: '1530 mm',   depth: '490 mm', fit: 'check' },
  { id: 'triton',   make: 'Mitsubishi', model: 'Triton',      length: '1520–1555 mm', width: '1470 mm',   depth: '475 mm', fit: 'check' },
  { id: 'navara',   make: 'Nissan',     model: 'Navara',      length: '1578 mm',      width: '1560 mm',   depth: '474 mm', fit: 'check' },
  { id: 'amarok',   make: 'Volkswagen', model: 'Amarok',      length: '1555 mm',      width: '1620 mm',   depth: '508 mm', fit: 'check' },
  { id: 'bt50',     make: 'Mazda',      model: 'BT-50',       length: '≈1570 mm',     width: '≈1530 mm',  depth: '≈490 mm', fit: 'check' },
  { id: 'titano',   make: 'Fiat',       model: 'Titano',      length: null,           width: null,       depth: null,     fit: 'confirmed' },
];

// ─────────────────────────────────────────────
// 2. Build the pickup selector
// ─────────────────────────────────────────────
const pickupGrid = document.getElementById('pickup-grid');
const pickupDetail = document.getElementById('pickup-detail');
const vehicleSelect = document.getElementById('vehicle-model');
let selectedId = null;

PICKUPS.forEach((p) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'pickup-card';
  btn.dataset.id = p.id;
  btn.innerHTML = `
    <div class="make">${p.make}</div>
    <div class="model">${p.model}</div>
    <div class="size">${p.length ? 'Bed ' + p.length : 'Measurements to confirm'}</div>
  `;
  btn.addEventListener('click', () => selectPickup(p.id));
  pickupGrid.appendChild(btn);

  const opt = document.createElement('option');
  opt.value = `${p.make} ${p.model} (Double Cab)`;
  opt.textContent = `${p.make} ${p.model} (Double Cab)`;
  vehicleSelect.appendChild(opt);
});

const otherOpt = document.createElement('option');
otherOpt.value = 'Other / custom pickup';
otherOpt.textContent = 'Other / custom pickup';
vehicleSelect.appendChild(otherOpt);

// ─────────────────────────────────────────────
// 3. Select a pickup: show its bed, filter products, pre-fill quote
// ─────────────────────────────────────────────
function selectPickup(id) {
  const p = PICKUPS.find((x) => x.id === id);
  if (!p) return;
  selectedId = id;

  // Highlight the chosen card
  document.querySelectorAll('.pickup-card').forEach((c) => {
    c.classList.toggle('selected', c.dataset.id === id);
  });

  // Bed details
  document.getElementById('detail-name').textContent = `${p.make} ${p.model} — Double Cab`;
  document.getElementById('detail-length').textContent = p.length || 'To confirm';
  document.getElementById('detail-width').textContent = p.width || 'To confirm';
  document.getElementById('detail-depth').textContent = p.depth || 'To confirm';

  const status = document.getElementById('detail-status');
  const note = document.getElementById('detail-note');
  if (p.fit === 'confirmed') {
    status.textContent = 'Fit confirmed for RS-Cage Bed Rack';
    note.textContent = 'Measurements are approximate and taken from manufacturer data. We confirm the final fit before production.';
  } else {
    status.textContent = 'Fit to be confirmed by RIVOSHIELD before order';
    note.textContent = 'Measurements are approximate and taken from manufacturer data. Send us your truck details and we confirm the fit before production.';
  }
  pickupDetail.hidden = false;

  // Products: mark which items suit this pickup
  const hint = document.getElementById('products-hint');
  hint.textContent = `Showing products for the ${p.make} ${p.model}.`;
  document.querySelectorAll('.product').forEach((card) => {
    const isRack = card.dataset.product === 'RS-Cage Bed Rack';
    card.classList.toggle('dimmed', !isRack && !card.classList.contains('coming'));
    const line = card.querySelector('[data-fit-line]');
    if (line) {
      line.textContent = p.fit === 'confirmed'
        ? `Fits your ${p.model}`
        : `Fit to confirm for your ${p.model}`;
      line.className = `fit-line ${p.fit === 'confirmed' ? 'confirmed' : 'check'}`;
    }
  });

  // Pre-select this pickup in the quote form
  vehicleSelect.value = `${p.make} ${p.model} (Double Cab)`;
}

// ─────────────────────────────────────────────
// 4. Featured gallery
// ─────────────────────────────────────────────
const mainImage = document.getElementById('current-render');
const captionText = document.getElementById('render-caption');
const thumbnails = document.querySelectorAll('.thumb');

thumbnails.forEach((thumb) => {
  thumb.addEventListener('click', () => {
    mainImage.src = thumb.src;
    captionText.textContent = thumb.dataset.caption;
    thumbnails.forEach((t) => t.classList.remove('active'));
    thumb.classList.add('active');
  });
});

// ─────────────────────────────────────────────
// 5. Quote form -> WhatsApp
// ─────────────────────────────────────────────
const quoteForm = document.getElementById('quote-form');
const feedback = document.getElementById('form-feedback');

// Your business WhatsApp number (country code, no +)
const RIVOSHIELD_WHATSAPP = '212625028762';

quoteForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const name = document.getElementById('client-name').value.trim();
  const phone = document.getElementById('client-phone').value.trim();
  const vehicle = vehicleSelect.value;
  const product = document.getElementById('product-select').value;
  const notes = document.getElementById('notes').value.trim();

  const message =
    `*RIVOSHIELD — New quote request*\n` +
    `• *Client:* ${name}\n` +
    `• *Contact:* ${phone}\n` +
    `• *Pickup:* ${vehicle}\n` +
    `• *Product:* ${product}\n` +
    (notes ? `• *Notes:* ${notes}` : '');

  const whatsappURL = `https://wa.me/${RIVOSHIELD_WHATSAPP}?text=${encodeURIComponent(message)}`;

  feedback.innerHTML = `
    <div class="notice">
      <strong>Opening WhatsApp…</strong><br>
      If it didn't open, <a href="${whatsappURL}" target="_blank" rel="noopener">tap here to send your quote</a>.
    </div>
  `;

  window.open(whatsappURL, '_blank', 'noopener');
  quoteForm.reset();
  if (selectedId) {
    const p = PICKUPS.find((x) => x.id === selectedId);
    vehicleSelect.value = `${p.make} ${p.model} (Double Cab)`;
  }
});
