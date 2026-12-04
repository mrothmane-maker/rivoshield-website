/**
 * Pickups sold in Morocco (double cab).
 * bed: load bay in mm, approximate, from manufacturer data. null = to measure.
 * fit: 'confirmed' = fit checked by RIVOSHIELD on a real truck; 'check' = confirmed before production.
 * shape: proportions for the side-view illustration (js/views/templates/truck.js).
 */
export const VEHICLES = [
  { id: 'toyota-hilux', make: 'Toyota', model: 'Hilux', years: '2016+', fit: 'confirmed', popular: true,
    bed: { length: '1525–1570', width: '1645', depth: '481' }, color: 'white',
    shape: { roofY: 62, hoodY: 124, wsX: 470, noseX: 590, wr: 38, nose: 'round' } },
  { id: 'ford-ranger', make: 'Ford', model: 'Ranger', years: '2023+', fit: 'check', popular: true,
    bed: { length: '1547–1613', width: '1584', depth: '529' }, color: 'grey',
    shape: { roofY: 58, hoodY: 118, wsX: 468, noseX: 594, wr: 40, nose: 'square' } },
  { id: 'isuzu-dmax', make: 'Isuzu', model: 'D-Max', years: '2021+', fit: 'check', popular: true,
    bed: { length: '1520–1570', width: '1530', depth: '490' }, color: 'silver',
    shape: { roofY: 64, hoodY: 126, wsX: 476, noseX: 590, wr: 38, nose: 'square' } },
  { id: 'mitsubishi-l200', make: 'Mitsubishi', model: 'L200 / Triton', years: '2016+', fit: 'check', popular: true,
    bed: { length: '1520–1555', width: '1470', depth: '475' }, color: 'black',
    shape: { roofY: 64, hoodY: 122, wsX: 472, noseX: 588, wr: 38, nose: 'square' } },
  { id: 'nissan-navara', make: 'Nissan', model: 'Navara', years: '2015+', fit: 'check', popular: true,
    bed: { length: '1578', width: '1560', depth: '474' }, color: 'red',
    shape: { roofY: 64, hoodY: 126, wsX: 474, noseX: 588, wr: 38, nose: 'round' } },
  { id: 'volkswagen-amarok', make: 'Volkswagen', model: 'Amarok', years: '2011+', fit: 'check',
    bed: { length: '1555', width: '1620', depth: '508' }, color: 'sand',
    shape: { roofY: 58, hoodY: 118, wsX: 466, noseX: 594, wr: 41, nose: 'square' } },
  { id: 'mazda-bt50', make: 'Mazda', model: 'BT-50', years: '2021+', fit: 'check',
    bed: { length: '1570', width: '1530', depth: '490' }, color: 'grey',
    shape: { roofY: 66, hoodY: 128, wsX: 478, noseX: 590, wr: 38, nose: 'round' } },
  { id: 'fiat-titano', make: 'Fiat', model: 'Titano', years: '2024+', fit: 'confirmed',
    bed: null, color: 'white',
    shape: { roofY: 62, hoodY: 122, wsX: 472, noseX: 590, wr: 38, nose: 'square' } },
  { id: 'peugeot-landtrek', make: 'Peugeot', model: 'Landtrek', years: '2021+', fit: 'check',
    bed: null, color: 'olive',
    shape: { roofY: 60, hoodY: 120, wsX: 470, noseX: 592, wr: 39, nose: 'square' } },
  { id: 'gwm-poer', make: 'GWM', model: 'Poer / Cannon', years: '2021+', fit: 'check',
    bed: null, color: 'silver',
    shape: { roofY: 60, hoodY: 120, wsX: 470, noseX: 594, wr: 39, nose: 'square', bedRear: 36 } },
  { id: 'kia-tasman', make: 'KIA', model: 'Tasman', years: '2025+', fit: 'check',
    bed: null, color: 'sand',
    shape: { roofY: 58, hoodY: 114, wsX: 466, noseX: 596, wr: 40, nose: 'square' } },
];

/** Paint colours offered in the builder (illustration only). */
export const PAINTS = {
  white:  { hex: '#e8e5df', label: { fr: 'Blanc', en: 'White', ar: 'أبيض' } },
  silver: { hex: '#b9bcbf', label: { fr: 'Argent', en: 'Silver', ar: 'فضي' } },
  grey:   { hex: '#6c6f72', label: { fr: 'Gris', en: 'Grey', ar: 'رمادي' } },
  black:  { hex: '#202124', label: { fr: 'Noir', en: 'Black', ar: 'أسود' } },
  red:    { hex: '#8c2a25', label: { fr: 'Rouge', en: 'Red', ar: 'أحمر' } },
  sand:   { hex: '#b39a77', label: { fr: 'Sable', en: 'Sand', ar: 'رملي' } },
  olive:  { hex: '#4f5a3e', label: { fr: 'Olive', en: 'Olive', ar: 'زيتوني' } },
};

export const vehicleName = (v) => (v ? `${v.make} ${v.model}` : '');
