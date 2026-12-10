/**
 * PDF quote (devis) for an order, made in the browser with jsPDF (MIT, assets/js/vendor) and
 * Readex Pro (OFL, assets/fonts/pdf; Latin + Arabic, so Arabic names print correctly).
 * Language: English for orders placed on /en/, French otherwise (the usual language of a
 * Moroccan devis). Nothing is sent anywhere: the file is built and saved on the device.
 */
import { CONFIG } from '../config.js';
import { PHASE_LABEL, PAYMENTS } from '../data/orders.js';
import { formatDH } from '../data/products.js';

const L = {
  fr: {
    title: 'DEVIS', number: 'N°', date: 'Date', validity: 'Validité', days: '{n} jours', toFill: 'À compléter', status: 'Étape',
    from: 'Émetteur', to: 'Client', vehicle: 'Pick-up', color: 'Couleur', pay: 'Paiement', address: 'Livraison',
    item: 'Désignation', qty: 'Qté', unit: 'Prix unitaire', line: 'Montant', onQuote: 'Sur devis',
    total: 'Total', totalPending: 'Total : à fixer par l’atelier après vérification des cotes',
    terms: ['Paiement en espèces uniquement, à l’atelier ou à la livraison.', 'Fabrication sur commande : les cotes sont confirmées avec le client avant la découpe.', 'Prix en dirhams marocains (MAD). Conditions de vente : rivoshield.com/terms-of-sale.html'],
    notes: 'Remarques', legal: 'ICE {ice} · RC {rc} · IF {if} · Patente {patente}', sign: 'Bon pour accord (date et signature du client)',
    page: 'Page {n} / {total}', made: 'Conçu sur SolidWorks · Fabriqué au Maroc',
  },
  en: {
    title: 'QUOTE', number: 'No.', date: 'Date', validity: 'Valid for', days: '{n} days', toFill: 'To be completed', status: 'Step',
    from: 'From', to: 'Customer', vehicle: 'Pickup', color: 'Colour', pay: 'Payment', address: 'Delivery',
    item: 'Description', qty: 'Qty', unit: 'Unit price', line: 'Amount', onQuote: 'On quote',
    total: 'Total', totalPending: 'Total: set by the workshop after checking the measurements',
    terms: ['Cash payment only, at the workshop or on delivery.', 'Made to order: measurements are confirmed with the customer before cutting.', 'Prices in Moroccan dirhams (MAD). Terms of sale: rivoshield.com/terms-of-sale.html'],
    notes: 'Notes', legal: 'ICE {ice} · RC {rc} · IF {if} · Patente {patente}', sign: 'Approved (customer date and signature)',
    page: 'Page {n} / {total}', made: 'Designed in SolidWorks · Made in Morocco',
  },
};
const dh = (n) => formatDH(n, 'fr').replace(/\u202f/g, ' ');
const fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');

const INK = [11, 12, 14], MUTED = [92, 94, 99], LINE = [214, 214, 210], BRONZE = [168, 131, 76], PAPER = [246, 245, 242];

let libs = null;
function loadScript(src) {
  return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('load ' + src)); document.head.append(s); });
}
async function b64(url) {
  const buf = await (await fetch(url)).arrayBuffer();
  let s = ''; const u = new Uint8Array(buf);
  for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
  return btoa(s);
}
async function imageData(url) {
  const img = new Image(); img.src = url; await img.decode();
  const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
  c.getContext('2d').drawImage(img, 0, 0);
  return { data: c.toDataURL('image/png'), ratio: img.naturalWidth / img.naturalHeight };
}
async function load() {
  if (libs) return libs;
  if (!window.jspdf) await loadScript('/assets/js/vendor/jspdf.umd.min.js');
  const [r400, r600, logo] = await Promise.all([b64('/assets/fonts/pdf/ReadexPro-400.ttf'), b64('/assets/fonts/pdf/ReadexPro-600.ttf'), imageData('/assets/img/logo/rivoshield-logo-light-bg.png')]);
  libs = { jsPDF: window.jspdf.jsPDF, r400, r600, logo };
  return libs;
}

/** Arabic letters present: let jsPDF shape and order them right to left. */
const hasArabic = (s) => /[؀-ۿ]/.test(s || '');

export const DevisService = {
  async download(order) {
    const { jsPDF, r400, r600, logo } = await load();
    const lang = order.lang === 'en' ? 'en' : 'fr';
    const T = L[lang];
    const B = CONFIG.business || {};
    const tf = (v) => v || T.toFill;
    const doc = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
    doc.addFileToVFS('rp400.ttf', r400); doc.addFont('rp400.ttf', 'Readex', 'normal');
    doc.addFileToVFS('rp600.ttf', r600); doc.addFont('rp600.ttf', 'Readex', 'bold');
    doc.setProperties({ title: `${T.title} ${order.number}`, subject: 'RIVOSHIELD', author: 'RIVOSHIELD', creator: 'rivoshield.com' });
    const W = 210, M = 16;
    const font = (w = 'normal', size = 9.5, color = INK) => { doc.setFont('Readex', w); doc.setFontSize(size); doc.setTextColor(...color); };
    const text = (s, x, y, o = {}) => doc.text(Array.isArray(s) ? s : String(s ?? ''), x, y, o);
    const date = (d) => (d ? new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(d) : '');

    /* header: logo left, bronze chamfered plate with the document title right */
    const lh = 15, lw = lh * logo.ratio;
    doc.addImage(logo.data, 'PNG', M, 14, Math.min(lw, 62), Math.min(lw, 62) / logo.ratio);
    const px = 120, py = 12, pw = W - M - px, ph = 26, c = 4;
    doc.setFillColor(...INK);
    doc.lines([[pw - 2 * c, 0], [c, c], [0, ph - 2 * c], [-c, c], [-(pw - 2 * c), 0], [-c, -c], [0, -(ph - 2 * c)], [c, -c]], px + c, py, [1, 1], 'F', true);
    doc.setFillColor(...BRONZE); doc.rect(px + c, py + ph - 1.2, pw - 2 * c, 1.2, 'F');
    font('bold', 16, [255, 255, 255]); text(T.title, px + 7, py + 10);
    font('normal', 8.5, [220, 220, 215]);
    text(`${T.number} ${order.number}`, px + 7, py + 16.5);
    text(`${T.date} ${date(order.createdAt || new Date())}`, px + 7, py + 21.5);
    font('normal', 8.5, [220, 220, 215]);
    text(`${T.validity} ${B.quoteValidityDays ? fill(T.days, { n: B.quoteValidityDays }) : T.toFill}`, px + pw - 7, py + 21.5, { align: 'right' });

    /* parties */
    let y = 50;
    const box = (x, w, title, lines) => {
      doc.setFillColor(...PAPER); doc.rect(x, y, w, 36, 'F');
      doc.setFillColor(...BRONZE); doc.rect(x, y, 1.2, 36, 'F');
      font('bold', 7.5, BRONZE); text(title.toUpperCase(), x + 5, y + 6.5, { charSpace: 0.6 });
      lines.filter(Boolean).forEach((l, i) => { font(i === 0 ? 'bold' : 'normal', i === 0 ? 10 : 8.8, i === 0 ? INK : MUTED); text(l, x + 5, y + 13 + i * 4.8, { maxWidth: w - 9 }); });
    };
    const half = (W - 2 * M - 6) / 2;
    box(M, half, T.from, [B.legalName || 'RIVOSHIELD', tf(B.address), `${CONFIG.whatsappDisplay} · ${CONFIG.email}`, 'rivoshield.com', `ICE ${tf(B.ice)}`]);
    const cu = order.customer || {};
    box(M + half + 6, half, T.to, [cu.name, cu.phone, [cu.city, cu.email].filter(Boolean).join(' · '), order.payment === 'delivery' && order.address ? `${T.address} : ${order.address}` : '', '']);

    /* order facts */
    y = 92;
    const facts = [[T.vehicle, order.vehicle?.name], [T.color, order.vehicle?.paint || '-'], [T.pay, PAYMENTS[order.payment]?.[lang] || ''], [T.status, PHASE_LABEL[order.status]?.[lang] || '']];
    const fw = (W - 2 * M) / facts.length;
    facts.forEach(([k, v], i) => {
      font('bold', 7, MUTED); text(k.toUpperCase(), M + i * fw, y, { charSpace: 0.5 });
      font('normal', 9, INK); text(v || '-', M + i * fw, y + 5, { maxWidth: fw - 4 });
    });

    /* items table */
    y = 106;
    const cols = [{ k: T.item, x: M + 3, w: 98 }, { k: T.qty, x: M + 110, w: 12, a: 'right' }, { k: T.unit, x: M + 146, w: 30, a: 'right' }, { k: T.line, x: W - M - 3, w: 30, a: 'right' }];
    doc.setFillColor(...INK); doc.rect(M, y, W - 2 * M, 9, 'F');
    font('bold', 7.8, [255, 255, 255]);
    cols.forEach((c) => text(c.k.toUpperCase(), c.x, y + 5.9, { align: c.a || 'left', charSpace: 0.5 }));
    y += 9;
    (order.items || []).forEach((it, i) => {
      const name = doc.splitTextToSize(String(it.name || it.id), cols[0].w);
      const h = Math.max(9, 4.6 * name.length + 4.4);
      if (i % 2) { doc.setFillColor(...PAPER); doc.rect(M, y, W - 2 * M, h, 'F'); }
      font('normal', 9.2, INK); text(name, cols[0].x, y + 6);
      text(String(it.qty || 1), cols[1].x, y + 6, { align: 'right' });
      const unit = it.price == null ? T.onQuote : dh(it.price);
      const line = it.price == null ? T.onQuote : dh(it.price * (it.qty || 1));
      font(it.price == null ? 'normal' : 'normal', 9.2, it.price == null ? BRONZE : INK);
      text(unit, cols[2].x, y + 6, { align: 'right' }); text(line, cols[3].x, y + 6, { align: 'right' });
      y += h;
      doc.setDrawColor(...LINE); doc.setLineWidth(0.2); doc.line(M, y, W - M, y);
    });

    /* total */
    y += 6;
    if (order.total != null) {
      const tw = 74, tx = W - M - tw;
      doc.setFillColor(...INK); doc.rect(tx, y, tw, 12, 'F');
      doc.setFillColor(...BRONZE); doc.rect(tx, y + 12, tw, 1, 'F');
      font('bold', 8, [220, 220, 215]); text(T.total.toUpperCase(), tx + 5, y + 7.6, { charSpace: 0.6 });
      font('bold', 13, [255, 255, 255]); text(dh(order.total), W - M - 5, y + 8.2, { align: 'right' });
      y += 20;
    } else {
      font('bold', 9.5, BRONZE); text(T.totalPending, W - M, y + 5, { align: 'right' });
      y += 12;
    }

    /* notes, terms, signature */
    if (order.notes) { font('bold', 7.5, MUTED); text(T.notes.toUpperCase(), M, y, { charSpace: 0.5 }); font('normal', 9, INK); const n = doc.splitTextToSize(order.notes, W - 2 * M); text(n, M, y + 5); y += 6 + n.length * 4.4; }
    y = Math.max(y + 4, 214);
    doc.setDrawColor(...LINE); doc.line(M, y, W - M, y);
    font('normal', 8.2, MUTED);
    let ty = y + 7;
    T.terms.forEach((l, i) => { const ls = doc.splitTextToSize(`${i + 1}. ${l}`, 108); text(ls, M, ty); ty += ls.length * 3.9 + 1.6; });
    const sx = W - M - 62;
    doc.setDrawColor(...BRONZE); doc.setLineWidth(0.3); doc.rect(sx, y + 4, 62, 30);
    font('normal', 7.5, MUTED); text(T.sign, sx + 3, y + 9, { maxWidth: 56 });

    /* footer on every page */
    const pages = doc.getNumberOfPages();
    for (let n = 1; n <= pages; n++) {
      doc.setPage(n);
      doc.setFillColor(...BRONZE); doc.rect(M, 279, W - 2 * M, 0.5, 'F');
      font('normal', 7.2, MUTED);
      text(fill(T.legal, { ice: tf(B.ice), rc: tf(B.rc), if: tf(B.if), patente: tf(B.patente) }), M, 284);
      text(T.made, M, 288);
      text(fill(T.page, { n, total: pages }), W - M, 288, { align: 'right' });
    }
    doc.save(`RIVOSHIELD-${T.title.toLowerCase()}-${order.number}.pdf`);
  },
};
