/**
 * RIVOSHIELD catalogue.
 * status: 'available' | 'soon' | 'request' ('soon' = shown on the site, cannot be ordered yet)
 * acc: which part of the truck illustration this product draws (see views/templates/truck.js)
 * requires: products that must be fitted first (the builder adds them automatically)
 * price: fixed price in MAD (dirhams), shown on the site; without it the product is "price on quote".
 * excludes: products that cannot be fitted at the same time (adding one removes the other).
 * A spec value of null is displayed as "to confirm" (TODO-VERIFY in README).
 */
import { CLOUD_PRODUCTS } from './cloud.js';

const P = (fr, en, ar) => ({ fr, en, ar });

export const CATEGORIES = [
  { id: 'racks',       slug: 'luggage-racks', icon: 'rack',   name: P('Galeries & racks de benne', 'Luggage & bed racks', 'حمالات الأمتعة'), short: P('Racks', 'Racks', 'حمالات') },
  { id: 'bumpers',     slug: 'bumpers',       icon: 'bumper', name: P('Pare-chocs acier', 'Steel bumpers', 'مصدات فولاذية'), short: P('Pare-chocs', 'Bumpers', 'مصدات') },
  { id: 'canopies',    slug: 'canopies',      icon: 'canopy', name: P('Hard-tops & canopies', 'Hard-top canopies', 'أغطية صلبة'), short: P('Hard-tops', 'Canopies', 'أغطية') },
  { id: 'accessories', slug: 'accessories',   icon: 'lightbar',   name: P('Accessoires de rack', 'Rack accessories', 'إكسسوارات'), short: P('Accessoires', 'Accessories', 'إكسسوارات') },
  { id: 'custom',      slug: 'custom-order',  icon: 'custom',    name: P('Sur mesure', 'Custom builds', 'حسب الطلب'), short: P('Sur mesure', 'Custom', 'حسب الطلب') },
];

export const INTERESTS = [
  { id: 'overland', name: P('Raid & bivouac', 'Overland & camping', 'رحلات وتخييم') },
  { id: 'desert',   name: P('Désert & dunes', 'Desert & dunes', 'الصحراء والكثبان') },
  { id: 'work',     name: P('Travail & chantier', 'Work & trade', 'العمل والورش') },
  { id: 'fishing',  name: P('Pêche & surf', 'Fishing & surf', 'الصيد وركوب الأمواج') },
];

const STEEL3 = P('Acier de construction découpé laser 3,0 mm', '3.0 mm laser-cut structural steel', 'فولاذ إنشائي مقطوع بالليزر 3.0 مم');
const BUMPER_STEEL = P('Acier haute résistance 4,0 et 6,0 mm', '4.0 and 6.0 mm high-tensile steel', 'فولاذ عالي المقاومة 4.0 و6.0 مم');
const ZINC = P('Primaire zinc + peinture poudre', 'Zinc primer + powder coat', 'طبقة زنك + طلاء بودرة');

const BASE = [
  {
    id: 'luggage-rack', cat: 'racks', status: 'available', acc: 'rack', featured: true, price: 6740, excludes: ['hard-top-canopy'],
    interests: ['overland', 'desert', 'work', 'fishing'],
    images: ['rack-1', 'rack-2', 'rack-8', 'rack-9', 'rack-3', 'rack-4', 'rack-5', 'rack-6', 'rack-7'],
    name: P('Galerie de benne modulaire', 'Modular luggage rack', 'حمالة أمتعة معيارية'),
    short: P('Rack de benne pour tente de toit, plaques de désensablement et éclairage.', 'Bed rack for rooftop tents, recovery boards and lighting.', 'حمالة للصندوق الخلفي للخيمة العلوية وألواح الإنقاذ والإضاءة.'),
    desc: P(
      'Cage en acier découpé laser 3,0 mm, panneaux latéraux perforés pour fixer jerrycans, plaques et sangles. Se boulonne sur les rebords de benne, sans perçage. Hauteur alignée sur le toit pour porter une tente de toit, un auvent ou une rampe LED.',
      'A 3.0 mm laser-cut steel cage with perforated side panels to strap jerry cans, boards and gear. Bolts to the bed rails with no drilling. Its height lines up with the roof to carry a rooftop tent, an awning or a light bar.',
      'هيكل من الفولاذ المقطوع بالليزر بسمك 3.0 مم مع ألواح جانبية مثقبة لتثبيت الجراكن والألواح والأحزمة. يُثبت بالبراغي على حواف الصندوق دون ثقب، وارتفاعه موازٍ للسقف لحمل خيمة علوية أو مظلة أو إضاءة LED.'),
    specs: [
      ['material', STEEL3],
      ['finish', P('Noir texturé', 'Textured black', 'أسود محبب')],
      ['load', P('180 kg dynamique / 400 kg statique', '180 kg dynamic / 400 kg static', '180 كغ ديناميكي / 400 كغ ثابت')],
      ['mounting', P('Boulonné sur rebords de benne, sans perçage', 'Bolted to the bed rails, no drilling', 'تثبيت بالبراغي على حواف الصندوق دون ثقب')],
      ['weight', null],
      ['leadTime', null],
    ],
  },
  {
    id: 'front-bumper', cat: 'bumpers', status: 'soon', acc: 'frontBumper', featured: true,
    interests: ['overland', 'desert', 'work'],
    name: P('Pare-choc avant acier', 'Steel front bumper', 'مصد أمامي فولاذي'),
    short: P('Protection avant avec platine de treuil et points de remorquage.', 'Front protection with winch plate and recovery points.', 'حماية أمامية مع قاعدة ونش ونقاط سحب.'),
    desc: P(
      'Pare-choc avant en acier haute résistance avec platine de treuil intégrée, arceau et deux points de remorquage. Conçu sur SolidWorks pour garder les capteurs et les feux d’origine.',
      'High-tensile steel front bumper with an integrated winch plate, hoop and two recovery points. Designed in SolidWorks to keep the factory sensors and lights.',
      'مصد أمامي من الفولاذ عالي المقاومة مع قاعدة ونش مدمجة وقوس ونقطتي سحب. مصمم على SolidWorks للحفاظ على الحساسات والأضواء الأصلية.'),
    specs: [
      ['material', BUMPER_STEEL],
      ['finish', ZINC],
      ['load', P('Treuil jusqu’à 5 400 kg', 'Winch rated to 5,400 kg', 'ونش حتى 5400 كغ')],
      ['mounting', P('Sur points châssis d’origine', 'Factory chassis points', 'على نقاط الهيكل الأصلية')],
      ['weight', null],
      ['leadTime', null],
    ],
  },
  {
    id: 'rear-bumper', cat: 'bumpers', status: 'soon', acc: 'rearBumper',
    interests: ['overland', 'desert', 'work'],
    name: P('Pare-choc arrière acier', 'Steel rear bumper', 'مصد خلفي فولاذي'),
    short: P('Marchepied, points de remorquage et attelage prévus.', 'Step, recovery points and tow provision.', 'درجة ونقاط سحب وتجهيز للقطر.'),
    desc: P(
      'Pare-choc arrière en acier avec marchepied antidérapant, deux points de remorquage et passage pour l’attelage.',
      'Steel rear bumper with an anti-slip step, two recovery points and room for the tow hitch.',
      'مصد خلفي فولاذي مع درجة مانعة للانزلاق ونقطتي سحب ومكان لخطاف القطر.'),
    specs: [
      ['material', BUMPER_STEEL],
      ['finish', ZINC],
      ['load', null],
      ['mounting', P('Sur points châssis d’origine', 'Factory chassis points', 'على نقاط الهيكل الأصلية')],
      ['weight', null],
      ['leadTime', null],
    ],
  },
  {
    id: 'hard-top-canopy', cat: 'canopies', status: 'soon', acc: 'canopy', featured: true, excludes: ['luggage-rack'],
    interests: ['overland', 'work', 'fishing'],
    name: P('Hard-top canopy acier', 'Steel hard-top canopy', 'غطاء صلب للصندوق'),
    short: P('Benne fermée, étanche, avec portes latérales et barres de toit.', 'Sealed, lockable bed with side doors and roof bars.', 'صندوق مغلق ومحكم مع أبواب جانبية وقضبان سقف.'),
    desc: P(
      'Canopy rigide en acier galvanisé ou aluminium AlMg3, peinture poudre noir mat, joints étanches à la poussière et à l’eau. Le toit porte une tente ou une galerie.',
      'Rigid canopy in galvanised steel or AlMg3 aluminium, matte black powder coat, dust and water seals. The roof carries a tent or a rack.',
      'غطاء صلب من الفولاذ المجلفن أو الألمنيوم AlMg3 بطلاء بودرة أسود مطفي، مع عوازل للغبار والماء. يحمل السقف خيمة أو حمالة.'),
    specs: [
      ['material', P('Acier galvanisé 2,0 mm / AlMg3 3,0 mm', '2.0 mm galvanised steel / 3.0 mm AlMg3', 'فولاذ مجلفن 2.0 مم / AlMg3 3.0 مم')],
      ['finish', P('Peinture poudre noir mat', 'Matte black powder coat', 'طلاء بودرة أسود مطفي')],
      ['load', P('150 kg dynamique / 350 kg statique', '150 kg dynamic / 350 kg static', '150 كغ ديناميكي / 350 كغ ثابت')],
      ['mounting', P('Serré sur rebords de benne', 'Clamped to the bed rails', 'مثبت على حواف الصندوق')],
      ['weight', null],
      ['leadTime', null],
    ],
  },
  {
    id: 'light-bar-mount', cat: 'accessories', status: 'soon', acc: 'lightbar', requires: ['luggage-rack'],
    interests: ['overland', 'desert'],
    name: P('Support de rampe LED', 'Light bar mount', 'حامل إضاءة LED'),
    short: P('Platine acier pour rampe LED à l’avant du rack.', 'Steel bracket for an LED bar at the front of the rack.', 'دعامة فولاذية لإضاءة LED في مقدمة الحمالة.'),
    desc: P('Platine découpée laser qui se boulonne sur la traverse avant de la galerie.', 'Laser-cut bracket that bolts to the front cross bar of the rack.', 'دعامة مقطوعة بالليزر تُثبت على العارضة الأمامية للحمالة.'),
    specs: [['material', STEEL3], ['mounting', P('Sur galerie RIVOSHIELD', 'On the RIVOSHIELD rack', 'على حمالة RIVOSHIELD')], ['weight', null]],
  },
  {
    id: 'rooftop-tent-kit', cat: 'accessories', status: 'soon', acc: 'tent', requires: ['luggage-rack'],
    interests: ['overland', 'desert', 'fishing'],
    name: P('Kit de fixation tente de toit', 'Rooftop tent mounting kit', 'طقم تثبيت خيمة السقف'),
    short: P('Rails et platines pour poser votre tente sur la galerie.', 'Rails and plates to fit your tent on the rack.', 'قضبان وصفائح لتثبيت خيمتك على الحمالة.'),
    desc: P('Kit de rails pour les tentes de toit courantes. Dites-nous votre modèle de tente sur WhatsApp.', 'Rail kit for common rooftop tents. Tell us your tent model on WhatsApp.', 'طقم قضبان لخيام السقف الشائعة. أخبرنا بطراز خيمتك عبر واتساب.'),
    specs: [['material', STEEL3], ['mounting', P('Sur galerie RIVOSHIELD', 'On the RIVOSHIELD rack', 'على حمالة RIVOSHIELD')], ['weight', null]],
  },
  {
    id: 'jerrycan-holder', cat: 'accessories', status: 'soon', acc: 'jerrycan', requires: ['luggage-rack'],
    interests: ['overland', 'desert'],
    name: P('Support jerrycan', 'Jerry can holder', 'حامل جركن'),
    short: P('Pour un jerrycan 20 L, verrouillable, sur panneau latéral.', 'Holds one 20 L can, lockable, on the side panel.', 'يحمل جركن 20 لتر، قابل للقفل، على اللوح الجانبي.'),
    desc: P('Berceau en acier qui se boulonne dans les perforations du panneau latéral.', 'Steel cradle that bolts through the side-panel perforations.', 'مهد فولاذي يُثبت عبر ثقوب اللوح الجانبي.'),
    specs: [['material', STEEL3], ['mounting', P('Panneau latéral de galerie', 'Rack side panel', 'اللوح الجانبي للحمالة')], ['weight', null]],
  },
  {
    id: 'recovery-board-mount', cat: 'accessories', status: 'soon', acc: 'boards', requires: ['luggage-rack'],
    interests: ['desert', 'overland'],
    name: P('Support plaques de désensablement', 'Recovery board mount', 'حامل ألواح الإنقاذ'),
    short: P('Deux plaques à portée de main pour les dunes.', 'Two boards within reach for the dunes.', 'لوحان في المتناول للكثبان.'),
    desc: P('Pions et écrous papillon pour fixer deux plaques sur le panneau latéral.', 'Pins and wing nuts to hold two boards on the side panel.', 'مسامير وصواميل لتثبيت لوحين على اللوح الجانبي.'),
    specs: [['material', STEEL3], ['mounting', P('Panneau latéral de galerie', 'Rack side panel', 'اللوح الجانبي للحمالة')], ['weight', null]],
  },
  {
    id: 'awning-bracket', cat: 'accessories', status: 'soon', acc: 'awning', requires: ['luggage-rack'],
    interests: ['overland', 'fishing'],
    name: P('Équerres d’auvent', 'Awning brackets', 'دعامات المظلة'),
    short: P('Fixation latérale pour auvent 2 à 2,5 m.', 'Side mount for a 2 to 2.5 m awning.', 'تثبيت جانبي لمظلة من 2 إلى 2.5 م.'),
    desc: P('Paire d’équerres pour monter un auvent sur le côté de la galerie.', 'A pair of brackets to fit an awning along the side of the rack.', 'زوج من الدعامات لتركيب مظلة على جانب الحمالة.'),
    specs: [['material', STEEL3], ['mounting', P('Sur galerie RIVOSHIELD', 'On the RIVOSHIELD rack', 'على حمالة RIVOSHIELD')], ['weight', null]],
  },
  {
    id: 'rock-sliders', cat: 'accessories', status: 'soon', acc: 'sliders',
    interests: ['overland', 'desert'],
    name: P('Protections de bas de caisse', 'Rock sliders', 'واقيات جانبية'),
    short: P('Tube acier sous les portes, sert aussi de marchepied.', 'Steel tube under the doors that doubles as a step.', 'أنبوب فولاذي أسفل الأبواب يعمل كدرجة أيضاً.'),
    desc: P('Protège les bas de caisse sur les pistes rocailleuses et sert de marchepied.', 'Protects the sills on rocky pistes and works as a side step.', 'يحمي أسفل الهيكل في المسالك الصخرية ويعمل كدرجة جانبية.'),
    specs: [['material', BUMPER_STEEL], ['finish', ZINC], ['mounting', P('Sur châssis', 'Chassis mounted', 'على الهيكل')], ['weight', null]],
  },
  {
    id: 'custom-order', cat: 'custom', status: 'request', acc: null,
    interests: ['overland', 'desert', 'work', 'fishing'],
    name: P('Projet sur mesure', 'Custom order', 'طلب حسب المقاس'),
    short: P('Une idée ? On la dessine sur SolidWorks et on la fabrique.', 'Got an idea? We draw it in SolidWorks and build it.', 'لديك فكرة؟ نصممها على SolidWorks ونصنعها.'),
    desc: P('Envoyez une photo de votre pickup et votre besoin sur WhatsApp. Nous revenons avec un plan 3D et un devis.', 'Send a photo of your pickup and what you need on WhatsApp. We come back with a 3D drawing and a quote.', 'أرسل صورة سيارتك وما تحتاجه عبر واتساب. نعود إليك بتصميم ثلاثي الأبعاد وعرض سعر.'),
    specs: [['material', P('Selon le projet', 'Depends on the project', 'حسب المشروع')], ['leadTime', null]],
  },
];

/**
 * Admin edits win over the built-in catalogue: price, status, texts and photos (shown first).
 * A product the owner added from /admin/ is new here; a hidden one leaves the site.
 */
const filled = (o) => o && Object.values(o).some(Boolean) ? o : null;
// one language is enough: an empty one shows the built-in text, then a language that is filled
const pick = (a, b) => (b && (b.fr || b.en || b.ar) ? { fr: b.fr || a?.fr || b.en || b.ar, en: b.en || b.fr || a?.en || b.ar, ar: b.ar || b.fr || a?.ar || b.en } : a);
function merge(base, cloud) {
  const out = base.map((p) => {
    const c = cloud.find((x) => x.id === p.id);
    if (!c) return p;
    return { ...p, cat: c.cat || p.cat, status: c.status || p.status, price: c.price ?? null, hidden: !!c.hidden,
      name: pick(p.name, filled(c.name)), short: pick(p.short, filled(c.short)), desc: pick(p.desc, filled(c.desc)),
      // once the owner has arranged the photos, their list is the whole gallery
      images: c.gallery ? (c.images || []) : [...(c.images || []), ...(p.images || [])] };
  });
  for (const c of cloud) {
    if (base.some((p) => p.id === c.id)) continue;
    out.push({ id: c.id, cat: c.cat || 'accessories', status: c.status || 'request', price: c.price ?? null, hidden: !!c.hidden,
      interests: [], specs: [], images: c.images || [], name: pick(null, c.name), short: pick(null, c.short) || P('', '', ''), desc: pick(null, c.desc) || P('', '', ''), cloud: true });
  }
  return out.filter((p) => !p.hidden);
}

export const PRODUCTS = merge(BASE, CLOUD_PRODUCTS);
/** The catalogue as written in this file, before admin edits (the admin page edits on top of it). */
export const BUILT_IN = BASE;

/** Can go in a setup or an order. The workshop does not make the "soon" ones yet. */
export const canOrder = (p) => !!p && p.status !== 'soon';

export const productById = (id) => PRODUCTS.find((p) => p.id === id);

/** "6 740 DH" style label, or '' when the product is quoted. */
export const formatPrice = (p, lang = 'fr') => (p?.price ? formatDH(p.price, lang) : '');
/** An amount in dirhams: "6 740 DH" / "6 740 درهم". */
export const formatDH = (n, lang = 'fr') => {
  if (n == null || n === '') return '';
  const num = String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');
  return lang === 'ar' ? `${num} درهم` : `${num} DH`;
};
/** URL of a product image: built-in renders are JPEG, admin photos (cloud/<id>) are WebP. */
export const imgUrl = (name, size = '') => `/assets/img/products/${name}${size ? `-${size}` : ''}.${name.startsWith('cloud/') ? 'webp' : 'jpg'}`;
export const categoryById = (id) => CATEGORIES.find((c) => c.id === id);
