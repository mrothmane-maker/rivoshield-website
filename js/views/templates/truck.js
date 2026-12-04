/**
 * Truck view: draws a side-profile double-cab pickup as an SVG string,
 * with RIVOSHIELD parts on it. Pure function: used by the browser views
 * and by tools/build.mjs to pre-render pages.
 *
 * renderTruck({ vehicle, paint, parts: ['rack','canopy',...], highlight, ghost, uid, label })
 */
import { PAINTS } from '../../data/vehicles.js';

const STEEL = '#26231f';
const STEEL_2 = '#3a3530';
const BROWN = '#967969';

const n = (v) => Math.round(v * 10) / 10;

/** Darken / lighten a hex colour by amount (-1..1). */
function shade(hex, amt) {
  const h = hex.replace('#', '');
  const c = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  const out = c.map((v) => Math.max(0, Math.min(255, Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt))));
  return '#' + out.map((v) => v.toString(16).padStart(2, '0')).join('');
}

export function truckGeometry(shape = {}) {
  const g = {
    groundY: 238, rearX: 172, frontX: 484,
    wr: 38, bedRear: 44, bedTop: 128, cabBack: 268,
    roofY: 62, wsX: 470, hoodY: 124, noseX: 590, nose: 'round',
    ...shape,
  };
  g.axleY = g.groundY - g.wr;
  g.bottom = g.axleY - 2;          // sill line
  g.arch = g.wr + 9;               // wheel arch radius
  g.beltY = g.bedTop - 4;          // window bottom
  g.cabMid = Math.round((g.cabBack + g.wsX) / 2) - 8;
  g.roofRear = g.cabBack + 14;
  g.roofFront = g.wsX - 62;
  return g;
}

function bodyPath(g) {
  const r = g.nose === 'round' ? 16 : 7;
  return [
    `M${g.bedRear} ${g.bedTop}`,
    `L${g.cabBack} ${g.bedTop}`,
    `L${g.cabBack + 4} ${g.roofY + 12}`,
    `Q${g.cabBack + 6} ${g.roofY} ${g.roofRear + 6} ${g.roofY}`,
    `L${g.roofFront} ${g.roofY - 1}`,
    `Q${g.roofFront + 12} ${g.roofY - 1} ${g.roofFront + 18} ${g.roofY + 6}`,
    `L${g.wsX} ${g.hoodY - 6}`,
    `L${g.noseX - r} ${g.hoodY}`,
    `Q${g.noseX} ${g.hoodY + 1} ${g.noseX} ${g.hoodY + r}`,
    `L${g.noseX + 2} ${g.bottom - 6}`,
    `L${g.noseX - 6} ${g.bottom}`,
    `L${g.frontX + g.arch} ${g.bottom}`,
    `A${g.arch} ${g.arch} 0 0 0 ${g.frontX - g.arch} ${g.bottom}`,
    `L${g.rearX + g.arch} ${g.bottom}`,
    `A${g.arch} ${g.arch} 0 0 0 ${g.rearX - g.arch} ${g.bottom}`,
    `L${g.bedRear + 2} ${g.bottom}`,
    `L${g.bedRear - 2} ${g.bedTop + 8}`,
    'Z',
  ].join(' ');
}

function wheel(cx, cy, r, cls = 'rs-wheel') {
  const rim = r * 0.6;
  let spokes = '';
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i;
    spokes += `<line x1="${n(cx + Math.cos(a) * rim * 0.28)}" y1="${n(cy + Math.sin(a) * rim * 0.28)}" x2="${n(cx + Math.cos(a) * rim * 0.92)}" y2="${n(cy + Math.sin(a) * rim * 0.92)}"/>`;
  }
  return `<g class="${cls}" style="transform-origin:${cx}px ${cy}px">
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="#151413"/>
    <circle cx="${cx}" cy="${cy}" r="${n(r - 5)}" fill="none" stroke="#2c2a28" stroke-width="3" stroke-dasharray="4 5"/>
    <circle cx="${cx}" cy="${cy}" r="${n(rim)}" fill="#55524e"/>
    <g stroke="#2a2826" stroke-width="5" stroke-linecap="square">${spokes}</g>
    <circle cx="${cx}" cy="${cy}" r="${n(rim * 0.26)}" fill="#2a2826"/>
  </g>`;
}

/* ---------- RIVOSHIELD parts ---------- */
const PARTS = {
  rack(g, uid) {
    const top = g.roofY + 2;
    const xs = [g.bedRear + 6, Math.round((g.bedRear + g.cabBack) / 2), g.cabBack - 12];
    const posts = xs.map((x) => `<rect x="${x}" y="${top}" width="8" height="${g.bedTop - top}" fill="${STEEL}"/>`).join('');
    const panelY = g.bedTop - 44;
    return `<defs><pattern id="perf-${uid}" width="12" height="10" patternUnits="userSpaceOnUse">
        <rect width="12" height="10" fill="${STEEL_2}"/><rect x="3" y="2.5" width="6" height="5" fill="#8f8a84"/></pattern></defs>
      <g>${posts}
      <rect x="${g.bedRear}" y="${top - 6}" width="${g.cabBack - g.bedRear + 22}" height="8" fill="${STEEL}"/>
      <rect x="${g.bedRear + 4}" y="${top + 4}" width="${g.cabBack - g.bedRear - 8}" height="4" fill="${STEEL_2}"/>
      <rect x="${xs[0] + 8}" y="${panelY}" width="${xs[2] - xs[0] - 8}" height="30" fill="url(#perf-${uid})" stroke="${STEEL}" stroke-width="3"/>
      <path d="M${xs[1] + 4} ${top + 2} L${xs[1] - 26} ${panelY}" stroke="${STEEL}" stroke-width="4"/>
      </g>`;
  },
  canopy(g, uid, paint) {
    const top = g.roofY + 3;
    const body = shade(paint, -0.08);
    return `<g>
      <path d="M${g.bedRear - 1} ${g.bedTop} L${g.bedRear + 4} ${top + 6} Q${g.bedRear + 6} ${top} ${g.bedRear + 14} ${top} L${g.cabBack - 2} ${top} L${g.cabBack + 1} ${g.bedTop} Z" fill="${body}" stroke="${shade(paint, -0.35)}" stroke-width="1.5"/>
      <path d="M${g.bedRear + 18} ${top + 10} L${g.cabBack - 14} ${top + 10} L${g.cabBack - 14} ${g.bedTop - 14} L${g.bedRear + 16} ${g.bedTop - 14} Z" fill="#1d2023" opacity=".92"/>
      <line x1="${Math.round((g.bedRear + g.cabBack) / 2)}" y1="${top + 10}" x2="${Math.round((g.bedRear + g.cabBack) / 2)}" y2="${g.bedTop - 14}" stroke="${body}" stroke-width="4"/>
      <rect x="${g.bedRear + 10}" y="${top - 6}" width="${g.cabBack - g.bedRear - 20}" height="5" fill="${STEEL}"/>
    </g>`;
  },
  frontBumper(g) {
    const x = g.noseX, b = g.bottom;
    return `<g>
      <path d="M${x - 46} ${b - 34} L${x + 10} ${b - 34} L${x + 16} ${b - 22} L${x + 14} ${b + 4} L${x - 4} ${b + 10} L${x - 40} ${b + 10} Z" fill="${STEEL}"/>
      <path d="M${x - 40} ${b - 22} L${x + 6} ${b - 22}" stroke="#4b4540" stroke-width="2"/>
      <path d="M${x + 2} ${b - 34} L${x + 8} ${g.hoodY + 4} L${x - 26} ${g.hoodY - 6}" fill="none" stroke="${STEEL}" stroke-width="6" stroke-linejoin="bevel"/>
      <rect x="${x - 18}" y="${b - 30}" width="22" height="14" fill="#141312"/>
      <circle cx="${x + 9}" cy="${b + 2}" r="5" fill="none" stroke="${BROWN}" stroke-width="3"/>
      <rect x="${x - 2}" y="${g.hoodY - 4}" width="12" height="5" fill="#f4eadc"/>
    </g>`;
  },
  rearBumper(g) {
    const x = g.bedRear, b = g.bottom;
    return `<g>
      <path d="M${x - 16} ${b - 26} L${x + 44} ${b - 26} L${x + 44} ${b + 8} L${x - 6} ${b + 8} L${x - 16} ${b - 4} Z" fill="${STEEL}"/>
      <rect x="${x - 16}" y="${b - 30}" width="40" height="5" fill="#5a544e"/>
      <circle cx="${x - 8}" cy="${b + 4}" r="5" fill="none" stroke="${BROWN}" stroke-width="3"/>
    </g>`;
  },
  lightbar(g) {
    const top = g.roofY - 4, x = g.cabBack - 20;
    let leds = '';
    for (let i = 0; i < 6; i++) leds += `<rect x="${x + 4 + i * 9}" y="${top - 9}" width="6" height="5" fill="#f4eadc"/>`;
    return `<g><rect x="${x}" y="${top - 12}" width="60" height="11" fill="${STEEL}"/>${leds}
      <rect x="${x + 10}" y="${top - 2}" width="4" height="6" fill="${STEEL}"/><rect x="${x + 46}" y="${top - 2}" width="4" height="6" fill="${STEEL}"/></g>`;
  },
  tent(g) {
    const top = g.roofY - 4;
    return `<g><rect x="${g.bedRear + 8}" y="${top - 26}" width="${g.cabBack - g.bedRear - 6}" height="24" fill="#3b3631"/>
      <rect x="${g.bedRear + 8}" y="${top - 26}" width="${g.cabBack - g.bedRear - 6}" height="5" fill="${STEEL}"/>
      <line x1="${g.bedRear + 60}" y1="${top - 21}" x2="${g.bedRear + 60}" y2="${top - 2}" stroke="${BROWN}" stroke-width="3"/>
      <line x1="${g.cabBack - 50}" y1="${top - 21}" x2="${g.cabBack - 50}" y2="${top - 2}" stroke="${BROWN}" stroke-width="3"/></g>`;
  },
  jerrycan(g) {
    const x = g.bedRear + 20, y = g.bedTop - 50;
    return `<g><rect x="${x}" y="${y}" width="26" height="36" fill="#55503f" stroke="${STEEL}" stroke-width="2"/>
      <path d="M${x + 4} ${y + 6} L${x + 22} ${y + 30} M${x + 22} ${y + 6} L${x + 4} ${y + 30}" stroke="#3e3a2e" stroke-width="3"/>
      <rect x="${x + 6}" y="${y - 6}" width="8" height="6" fill="${STEEL}"/></g>`;
  },
  boards(g) {
    const x = g.bedRear + 54, y = g.bedTop - 48, w = g.cabBack - g.bedRear - 84;
    let rungs = '';
    for (let i = 8; i < w; i += 14) rungs += `<rect x="${x + i}" y="${y + 6}" width="7" height="12" fill="${shade(BROWN, -0.3)}"/>`;
    return `<g><rect x="${x}" y="${y}" width="${w}" height="24" fill="${BROWN}"/>${rungs}</g>`;
  },
  awning(g) {
    const top = g.roofY - 2;
    return `<g><rect x="${g.bedRear + 12}" y="${top + 6}" width="${g.cabBack - g.bedRear - 16}" height="11" fill="#4a453f"/>
      <rect x="${g.bedRear + 12}" y="${top + 6}" width="10" height="11" fill="${STEEL}"/><rect x="${g.cabBack - 14}" y="${top + 6}" width="10" height="11" fill="${STEEL}"/></g>`;
  },
  sliders(g) {
    const y = g.bottom - 6;
    return `<g><rect x="${g.rearX + g.arch + 6}" y="${y}" width="${g.frontX - g.rearX - g.arch * 2 - 12}" height="12" fill="${STEEL}"/>
      <rect x="${g.rearX + g.arch + 6}" y="${y}" width="${g.frontX - g.rearX - g.arch * 2 - 12}" height="3" fill="#5a544e"/></g>`;
  },
};

/** Part keys in drawing order (back to front). */
export const PART_ORDER = ['canopy', 'rack', 'tent', 'awning', 'lightbar', 'boards', 'jerrycan', 'sliders', 'rearBumper', 'frontBumper'];

export function renderTruck({ vehicle, paint, parts = [], highlight = null, ghost = false, uid = 't', label = '', className = '' } = {}) {
  const g = truckGeometry(vehicle?.shape);
  const color = ghost ? '#6f655d' : (PAINTS[paint]?.hex || PAINTS[vehicle?.color]?.hex || PAINTS.white.hex);
  const lum = (() => { const h = color.replace('#', ''); const [r, g2, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); return (0.299 * r + 0.587 * g2 + 0.114 * b) / 255; })();
  const dark = lum < 0.2 ? shade(color, 0.28) : shade(color, -0.32);
  const lower = shade(color, -0.14);
  const glass = '#1c2227';
  const has = new Set(parts);
  const hasFront = has.has('frontBumper');
  const hasRear = has.has('rearBumper');

  const partsSvg = PART_ORDER.filter((k) => has.has(k) && PARTS[k]).map((k) => {
    const hl = highlight === k ? ' is-highlight' : '';
    return `<g class="rs-part rs-part--${k}${hl}" data-part="${k}">${PARTS[k](g, uid, color)}</g>`;
  });
  const behind = partsSvg.filter((s) => /rs-part--(canopy|rack|tent|awning|lightbar|boards|jerrycan)/.test(s) && !/rs-part--(boards|jerrycan)/.test(s)).join('');
  const front = partsSvg.filter((s) => !/rs-part--(canopy|rack|tent|awning|lightbar)\b/.test(s)).join('');

  const winX1 = g.cabBack + 16, winX2 = g.cabMid - 3, winX3 = g.cabMid + 5;
  const topW = g.roofY + 9;
  const frontWin = `M${winX3} ${topW} L${g.roofFront + 6} ${topW} L${g.wsX - 16} ${g.beltY - 2} L${winX3} ${g.beltY - 2} Z`;
  const rearWin = `M${winX1} ${topW} L${winX2} ${topW} L${winX2} ${g.beltY - 2} L${g.cabBack + 10} ${g.beltY - 2} Z`;

  return `<svg class="rs-truck ${className}" viewBox="0 0 640 260" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">
  <ellipse class="rs-truck__shadow" cx="330" cy="${g.groundY + 2}" rx="300" ry="10" fill="#000" opacity=".28"/>
  <g class="rs-truck__body${ghost ? ' is-ghost' : ''}">
    ${behind}
    <path d="${bodyPath(g)}" fill="${color}" stroke="${dark}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M${g.bedRear + 2} ${g.bottom - 26} L${g.noseX - 2} ${g.bottom - 26} L${g.noseX - 6} ${g.bottom} L${g.frontX + g.arch} ${g.bottom} A${g.arch} ${g.arch} 0 0 0 ${g.frontX - g.arch} ${g.bottom} L${g.rearX + g.arch} ${g.bottom} A${g.arch} ${g.arch} 0 0 0 ${g.rearX - g.arch} ${g.bottom} L${g.bedRear + 2} ${g.bottom} Z" fill="${lower}" opacity=".55"/>
    <path d="${rearWin}" fill="${glass}"/><path d="${frontWin}" fill="${glass}"/>
    <rect x="${winX2}" y="${topW - 2}" width="${winX3 - winX2}" height="${g.beltY - topW + 2}" fill="${dark}"/>
    <path d="M${g.cabBack + 2} ${g.bedTop + 2} L${g.cabBack + 2} ${g.bottom - 4} M${g.cabMid + 1} ${g.beltY} L${g.cabMid + 1} ${g.bottom - 4} M${g.frontX - g.arch - 6} ${g.beltY + 2} L${g.frontX - g.arch - 6} ${g.bottom - 10}" stroke="${dark}" stroke-width="1.4" fill="none"/>
    <rect x="${g.cabMid - 26}" y="${g.beltY + 12}" width="14" height="3.5" fill="${dark}"/><rect x="${g.frontX - g.arch - 34}" y="${g.beltY + 12}" width="14" height="3.5" fill="${dark}"/>
    <path d="M${g.wsX - 22} ${g.beltY - 6} l12 -2 l3 9 l-14 1 z" fill="${dark}"/>
    <path d="M${g.bedRear - 1} ${g.bedTop + 6} L${g.bedRear + 7} ${g.bedTop + 6} L${g.bedRear + 8} ${g.bedTop + 34} L${g.bedRear} ${g.bedTop + 34} Z" fill="#a3302a"/>
    <path d="M${g.noseX - 34} ${g.hoodY + 5} L${g.noseX - 2} ${g.hoodY + 6} L${g.noseX} ${g.hoodY + 18} L${g.noseX - 26} ${g.hoodY + 16} Z" fill="#f1ece4" stroke="${dark}" stroke-width="1"/>
    <path d="M${g.rearX - g.arch - 4} ${g.bottom + 1} A${g.arch + 4} ${g.arch + 4} 0 0 1 ${g.rearX + g.arch + 4} ${g.bottom + 1}" fill="none" stroke="#2a2724" stroke-width="5"/>
    <path d="M${g.frontX - g.arch - 4} ${g.bottom + 1} A${g.arch + 4} ${g.arch + 4} 0 0 1 ${g.frontX + g.arch + 4} ${g.bottom + 1}" fill="none" stroke="#2a2724" stroke-width="5"/>
    ${hasFront ? '' : `<path d="M${g.noseX - 30} ${g.bottom - 22} L${g.noseX + 3} ${g.bottom - 22} L${g.noseX - 2} ${g.bottom + 2} L${g.noseX - 30} ${g.bottom + 2} Z" fill="#3b3937"/>`}
    ${hasRear ? '' : `<rect x="${g.bedRear - 6}" y="${g.bottom - 12}" width="34" height="10" fill="#8d8a86"/>`}
    ${wheel(g.rearX, g.axleY, g.wr)}${wheel(g.frontX, g.axleY, g.wr)}
    ${front}
  </g>
</svg>`;
}
