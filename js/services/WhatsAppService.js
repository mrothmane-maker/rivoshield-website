import { CONFIG } from '../config.js';
import { VEHICLES, PAINTS, vehicleName } from '../data/vehicles.js';
import { productById } from '../data/products.js';

/** Builds WhatsApp quote messages and links. */
export const WhatsAppService = {
  url(text) { return `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`; },

  quoteMessage(t, { name = '', phone = '', city = '', truckId = '', paint = '', parts = [], notes = '' }) {
    const v = VEHICLES.find((x) => x.id === truckId);
    const truck = v ? `${vehicleName(v)} (${v.years})` : t('quote.other');
    const lines = [
      `*${t('quote.msgTitle')}*`,
      name && `• *${t('quote.name')}:* ${name}`,
      phone && `• *${t('quote.phone')}:* ${phone}`,
      city && `• *${t('quote.city')}:* ${city}`,
      `• *${t('quote.truck')}:* ${truck}`,
      paint && PAINTS[paint] && `• *${t('quote.msgColor')}:* ${t.pick(PAINTS[paint].label)}`,
      parts.length && `• *${t('quote.parts')}:*\n${parts.map((id) => `   – ${t.pick(productById(id)?.name)}`).join('\n')}`,
      notes && `• *${t('quote.notes')}:* ${notes}`,
      '',
      location.origin + t.url('/builder.html') + (v ? `?vehicle=${v.id}&parts=${parts.join(',')}${paint ? `&paint=${paint}` : ''}` : ''),
    ];
    return lines.filter((l) => l !== false && l !== null && l !== undefined && l !== 0 && l !== '').join('\n').replace(/\n\n(https)/, '\n\n$1');
  },

  open(url) {
    const w = window.open(url, '_blank', 'noopener');
    return !!w;
  },
};
