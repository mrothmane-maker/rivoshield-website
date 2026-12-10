/**
 * Orders: phases the customer sees, payment modes, price states.
 * An order moves forward through PHASES; 'cancelled' can happen while it is still 'received'
 * (by the customer) or at any time (by the workshop).
 */
const P = (fr, en, ar) => ({ fr, en, ar });

export const PHASES = ['received', 'confirmed', 'production', 'finished', 'delivered'];
export const CANCELLED = 'cancelled';

export const PHASE_LABEL = {
  received: P('Reçue', 'Received', 'تم الاستلام'),
  confirmed: P('Confirmée', 'Confirmed', 'مؤكدة'),
  production: P('En fabrication', 'In production', 'قيد التصنيع'),
  finished: P('Terminée', 'Finished', 'جاهزة'),
  delivered: P('Livrée', 'Delivered', 'تم التسليم'),
  cancelled: P('Annulée', 'Cancelled', 'ملغاة'),
};
export const PHASE_HINT = {
  received: P('L’atelier a bien reçu votre commande et la vérifie.', 'The workshop has your order and is checking it.', 'توصلت الورشة بطلبك وهي تراجعه.'),
  confirmed: P('Prix et cotes validés. La pièce entre dans le planning de l’atelier.', 'Price and measurements agreed. The part is in the workshop schedule.', 'تم الاتفاق على السعر والمقاسات. القطعة في جدول الورشة.'),
  production: P('Découpe laser, pliage et soudure en cours.', 'Laser cutting, bending and welding under way.', 'القطع بالليزر والطي واللحام جارٍ.'),
  finished: P('La pièce est finie et prête pour la livraison ou la pose.', 'The part is finished and ready for delivery or fitting.', 'القطعة جاهزة للتسليم أو التركيب.'),
  delivered: P('Livrée ou posée. Merci pour votre confiance.', 'Delivered or fitted. Thank you for your trust.', 'تم التسليم أو التركيب. شكراً لثقتك.'),
  cancelled: P('Cette commande a été annulée.', 'This order was cancelled.', 'تم إلغاء هذا الطلب.'),
};

/** Cash only: at the workshop in Ben Guerir, or on delivery. */
export const PAYMENTS = {
  workshop: P('Espèces à l’atelier (Ben Guerir)', 'Cash at the workshop (Ben Guerir)', 'نقداً في الورشة (بن جرير)'),
  delivery: P('Espèces à la livraison', 'Cash on delivery', 'نقداً عند التسليم'),
};

/**
 * priceState:
 *  fixed    every part has a price set by the workshop, the total is known
 *  pending  at least one part is "price on quote": the workshop will send the price
 *  quoted   the workshop has set the prices; the customer has to accept
 *  accepted the customer accepted the quoted price
 */
export const PRICE_STATES = ['fixed', 'pending', 'quoted', 'accepted'];

/** Human order number: RS-YYMMDD-XXXX (no 0/O/1/I to avoid misreading on the phone). */
export function orderNumber(d = new Date()) {
  const A = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  const r = crypto.getRandomValues(new Uint8Array(4));
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  return `RS-${ymd}-${[...r].map((x) => A[x % A.length]).join('')}`;
}

/** Sum of line totals, or null while any price is unknown. */
export function orderTotal(items) {
  if (!items?.length || items.some((i) => i.price == null)) return null;
  return items.reduce((s, i) => s + i.price * (i.qty || 1), 0);
}


