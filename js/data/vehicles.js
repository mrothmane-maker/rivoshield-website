/**
 * Pickups sold in Morocco (double cab).
 * bed: load bay in mm, approximate, from manufacturer data. null = to measure.
 * fit: 'confirmed' = fit checked by RIVOSHIELD on a real truck; 'check' = confirmed before production.
 * credit: Wikimedia Commons source file of the photo (author + licence on its page; background removed, recoloured studio).
 * photo: studio cut-out in /assets/img/vehicles/<id>.webp (+ -sm). logo: simple-icons slug in /assets/img/brands, null = wordmark.
 * shape: proportions for the side-view illustration (js/views/templates/truck.js).
 */
export const VEHICLES = [
  { id: 'toyota-hilux', photo: true, credit: '2016_Toyota_HiLux_Invincible_D-4D_4WD_2.4_Front.jpg', logo: 'toyota', make: 'Toyota', model: 'Hilux', years: '2016+', fit: 'confirmed', popular: true,
    bed: { length: '1525–1570', width: '1645', depth: '481' }, color: 'white',
    shape: { roofY: 62, hoodY: 124, wsX: 470, noseX: 590, wr: 38, nose: 'round' } },
  { id: 'toyota-lc79', photo: true, credit: 'Toyota_Land_Cruiser_16.09.20_JM_(3)_(cropped).jpg', logo: 'toyota', make: 'Toyota', model: 'Land Cruiser 79', years: '2007+', fit: 'check', popular: true,
    bed: null, color: 'sand',
    shape: { roofY: 54, hoodY: 120, wsX: 476, noseX: 586, wr: 38, nose: 'square' } },
  { id: 'ford-ranger', photo: true, credit: 'Ford_Ranger_2.0_EcoBlue_4WD_Wildtrak_X_(IV)_–_f_12102024.jpg', logo: 'ford', make: 'Ford', model: 'Ranger', years: '2023+', fit: 'check', popular: true,
    bed: { length: '1547–1613', width: '1584', depth: '529' }, color: 'grey',
    shape: { roofY: 58, hoodY: 118, wsX: 468, noseX: 594, wr: 40, nose: 'square' } },
  { id: 'isuzu-dmax', photo: true, credit: 'Isuzu_D-Max_(third_generation)_autoMOBIL_Tübingen_2025_DSC_2758.jpg', logo: null, make: 'Isuzu', model: 'D-Max', years: '2021+', fit: 'check', popular: true,
    bed: { length: '1520–1570', width: '1530', depth: '490' }, color: 'silver',
    shape: { roofY: 64, hoodY: 126, wsX: 476, noseX: 590, wr: 38, nose: 'square' } },
  { id: 'mitsubishi-l200', photo: true, credit: 'Mitsubishi_Triton_LC_2.4_GLS_2WD_Blade_Silver_Metallic_(cropped).jpg', logo: 'mitsubishi', make: 'Mitsubishi', model: 'L200 / Triton', years: '2016+', fit: 'check', popular: true,
    bed: { length: '1520–1555', width: '1470', depth: '475' }, color: 'black',
    shape: { roofY: 64, hoodY: 122, wsX: 472, noseX: 588, wr: 38, nose: 'square' } },
  { id: 'nissan-navara', photo: true, credit: '2021_Nissan_Navara_facelift_(cropped).jpg', logo: 'nissan', make: 'Nissan', model: 'Navara', years: '2015+', fit: 'check', popular: true,
    bed: { length: '1578', width: '1560', depth: '474' }, color: 'red',
    shape: { roofY: 64, hoodY: 126, wsX: 474, noseX: 588, wr: 38, nose: 'round' } },
  { id: 'volkswagen-amarok', photo: true, credit: 'VW_Amarok_3.0_TDI_4Motion_Style_(II)_–_f_05072025.jpg', logo: 'volkswagen', make: 'Volkswagen', model: 'Amarok', years: '2011+', fit: 'check',
    bed: { length: '1555', width: '1620', depth: '508' }, color: 'sand',
    shape: { roofY: 58, hoodY: 118, wsX: 466, noseX: 594, wr: 41, nose: 'square' } },
  { id: 'mazda-bt50', photo: true, credit: '2022_Mazda_BT-50_3.0d_Turbo_4x4_(Chile)_front_view.jpg', logo: 'mazda', make: 'Mazda', model: 'BT-50', years: '2021+', fit: 'check',
    bed: { length: '1570', width: '1530', depth: '490' }, color: 'grey',
    shape: { roofY: 66, hoodY: 128, wsX: 478, noseX: 590, wr: 38, nose: 'round' } },
  { id: 'peugeot-landtrek', photo: true, credit: 'Peugeot_Landtrek_1.9d_Turbo_Active_2023.jpg', logo: 'peugeot', make: 'Peugeot', model: 'Landtrek', years: '2021+', fit: 'check',
    bed: null, color: 'olive',
    shape: { roofY: 60, hoodY: 120, wsX: 470, noseX: 592, wr: 39, nose: 'square' } },
  { id: 'gwm-poer', photo: true, credit: 'Great_Wall_Pao_IMG001.jpg', logo: null, make: 'GWM', model: 'Poer / Cannon', years: '2021+', fit: 'check',
    bed: null, color: 'silver',
    shape: { roofY: 60, hoodY: 120, wsX: 470, noseX: 594, wr: 39, nose: 'square', bedRear: 36 } },
  { id: 'kia-tasman', photo: true, credit: '2025_Kia_Tasman_front.jpg', logo: 'kia', make: 'KIA', model: 'Tasman', years: '2025+', fit: 'check',
    bed: null, color: 'sand',
    shape: { roofY: 58, hoodY: 114, wsX: 466, noseX: 596, wr: 40, nose: 'square' } },
  { id: 'byd-shark', photo: true, credit: '2025_BYD_Shark_6_front.jpg', logo: null, make: 'BYD', model: 'Shark 6', years: '2025+', fit: 'check',
    bed: null, color: 'white',
    shape: { roofY: 58, hoodY: 114, wsX: 466, noseX: 596, wr: 40, nose: 'square' } },
  { id: 'jac-t8', photo: true, credit: 'JAC_Frison.jpg', logo: null, make: 'JAC', model: 'T8', years: '2018+', fit: 'check',
    bed: null, color: 'red',
    shape: { roofY: 62, hoodY: 124, wsX: 472, noseX: 590, wr: 38, nose: 'square' } },
  { id: 'ldv-t60', photo: true, credit: 'Maxus_T60_GLX_2018_(30991213787).jpg', logo: null, make: 'LDV', model: 'T60', years: '2017+', fit: 'check',
    bed: null, color: 'silver',
    shape: { roofY: 60, hoodY: 120, wsX: 470, noseX: 592, wr: 39, nose: 'square' } },
  { id: 'ram-1500', photo: true, credit: '2017_Ram_1500_Express_Crew_Cab,_front_left,_09-02-2022.jpg', logo: 'ram', make: 'RAM', model: '1500', years: '2019+', fit: 'check',
    bed: null, color: 'grey',
    shape: { roofY: 54, hoodY: 108, wsX: 462, noseX: 600, wr: 44, nose: 'square', bedRear: 30 } },
  { id: 'ford-f150', photo: true, credit: '2018_Ford_F-150_XLT_Crew_Cab,_front_11.10.19.jpg', logo: 'ford', make: 'Ford', model: 'F-150', years: '2015+', fit: 'check',
    bed: null, color: 'grey',
    shape: { roofY: 54, hoodY: 108, wsX: 462, noseX: 600, wr: 44, nose: 'square', bedRear: 30 } },
  { id: 'chevrolet-silverado', photo: true, credit: '2022_Chevrolet_Silverado_2500HD_High_Country,_Front_Left,_11-21-2021.jpg', logo: 'chevrolet', make: 'Chevrolet', model: 'Silverado', years: '2019+', fit: 'check',
    bed: null, color: 'black',
    shape: { roofY: 52, hoodY: 104, wsX: 462, noseX: 602, wr: 44, nose: 'square', bedRear: 30 } },
  { id: 'fiat-titano', photo: false, logo: 'fiat', make: 'Fiat', model: 'Titano', years: '2024+', fit: 'confirmed',
    bed: null, color: 'white',
    shape: { roofY: 62, hoodY: 122, wsX: 472, noseX: 590, wr: 38, nose: 'square' } },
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

/** Studio photo path, or '' when the vehicle has none (the SVG illustration is used instead). */
export const vehiclePhoto = (v, size = '') => (v && v.photo ? `/assets/img/vehicles/${v.id}${size ? `-${size}` : ''}.webp` : '');

/** Link to the Commons page of the source photo (attribution). */
export const photoCreditUrl = (v) => (v && v.credit ? `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(v.credit)}` : '');
