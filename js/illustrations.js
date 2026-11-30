/**
 * Illustrations vectorielles (SVG inline) :
 *  - giftBoxSvg()  : les cadeaux emballés du calendrier
 *  - productArt()  : illustrations de secours des produits (avant les vraies photos)
 * Aucune ressource externe : tout est dessiné ici.
 */

let uidCounter = 0;
const uid = (p) => `${p}${++uidCounter}`;

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&#39;' }[c]));
}

/** Éclaircit (amt>0) ou assombrit (amt<0) une couleur #rrggbb. */
export function shade(hex, amt) {
  const n = parseInt(hex.replace('#', ''), 16);
  const f = (v) => Math.max(0, Math.min(255, Math.round(amt >= 0 ? v + (255 - v) * amt : v * (1 + amt))));
  const r = f(n >> 16); const g = f((n >> 8) & 255); const b = f(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

/* ------------------------------------------------------------------ */
/*  Cadeaux emballés                                                   */
/* ------------------------------------------------------------------ */

export const GIFT_THEMES = [
  { body: '#8F2436', rib: '#EAC77B', pat: 'stripes', cross: false },
  { body: '#1E5A45', rib: '#C8374B', pat: 'dots', cross: true },
  { body: '#F2E6D0', rib: '#8F2436', pat: 'holly', cross: false },
  { body: '#2C4A7A', rib: '#EAC77B', pat: 'stars', cross: true },
  { body: '#B8324A', rib: '#FFF8EE', pat: 'snow', cross: false },
  { body: '#D2A94F', rib: '#8F2436', pat: 'diamonds', cross: true },
  { body: '#2F6F5B', rib: '#FFF8EE', pat: 'stripes', cross: false },
  { body: '#5B2333', rib: '#EAC77B', pat: 'dots', cross: true },
];

/** Thème (couleurs, motif) d'un jour — varié mais déterministe. */
export function themeFor(day) { return GIFT_THEMES[((day - 1) * 3 + Math.floor((day - 1) / 8)) % GIFT_THEMES.length]; }

function patternDef(id, kind) {
  const w = 'rgba(255,255,255,.2)';
  switch (kind) {
    case 'dots': return `<pattern id="${id}" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r="2.2" fill="${w}"/></pattern>`;
    case 'stars': return `<pattern id="${id}" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M9 3l1.6 3.6 3.9.4-2.9 2.6.8 3.8L9 11.4 5.6 13.4l.8-3.8L3.5 7l3.9-.4z" fill="${w}"/></pattern>`;
    case 'snow': return `<pattern id="${id}" width="18" height="18" patternUnits="userSpaceOnUse"><g stroke="${w}" stroke-width="1.3" stroke-linecap="round"><path d="M9 4v10M4.7 6.5l8.6 5M4.7 11.5l8.6-5"/></g></pattern>`;
    case 'diamonds': return `<pattern id="${id}" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M8 2l5 6-5 6-5-6z" fill="none" stroke="${w}" stroke-width="1.4"/></pattern>`;
    case 'holly': return `<pattern id="${id}" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M10 8c-3-3-6-1-5 2 3 1 4 0 5-2zm0 0c3-3 6-1 5 2-3 1-4 0-5-2z" fill="rgba(30,90,69,.55)"/><circle cx="10" cy="10" r="1.7" fill="rgba(143,36,54,.7)"/></pattern>`;
    default: return `<pattern id="${id}" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="14" fill="${w}"/></pattern>`;
  }
}

function bowPath(rib, dark) {
  return `
    <path class="bow-l" d="M0 0C-8-24-38-22-32-5 -28 7-9 5 0 0Z" fill="${rib}" stroke="${dark}" stroke-width="1.2"/>
    <path class="bow-r" d="M0 0C8-24 38-22 32-5 28 7 9 5 0 0Z" fill="${rib}" stroke="${dark}" stroke-width="1.2"/>
    <path d="M-4 3L-16 20 -8 19 -3 12Z M4 3L16 20 8 19 3 12Z" fill="${dark}" opacity=".85"/>
    <ellipse cx="0" cy="-1" rx="6.5" ry="5.5" fill="${rib}" stroke="${dark}" stroke-width="1.2"/>`;
}

/**
 * Cadeau emballé en SVG. Les parties portent des classes (g-lid, g-bow, rib-v,
 * rib-h, g-emoji…) pour être animées en CSS selon l'état de la case.
 */
export function giftBoxSvg({ theme, emoji = '', gold = false, cls = '' }) {
  const b = uid('b'); const r = uid('r'); const p = uid('p'); const gl = uid('s');
  const body = gold ? '#EAC77B' : theme.body;
  const rib = gold ? '#8F2436' : theme.rib;
  const bodyHi = shade(body, 0.22); const bodyLo = shade(body, -0.28);
  const ribHi = shade(rib, 0.25); const ribLo = shade(rib, -0.3);
  const pat = gold ? 'diamonds' : theme.pat;
  const cross = gold ? true : theme.cross;
  return `<svg class="gift-svg ${cls}" viewBox="0 0 120 128" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="${b}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${bodyHi}"/><stop offset=".5" stop-color="${body}"/><stop offset="1" stop-color="${bodyLo}"/></linearGradient>
    <linearGradient id="${r}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${ribLo}"/><stop offset=".45" stop-color="${ribHi}"/><stop offset="1" stop-color="${ribLo}"/></linearGradient>
    <radialGradient id="${gl}"><stop offset="0" stop-color="#FFF3C4" stop-opacity=".95"/><stop offset="1" stop-color="#EAC77B" stop-opacity="0"/></radialGradient>
    ${patternDef(p, pat)}
  </defs>
  <ellipse class="g-shadow" cx="60" cy="118" rx="46" ry="6" fill="rgba(0,0,0,.38)"/>
  <circle class="g-glow" cx="60" cy="48" r="38" fill="url(#${gl})"/>
  <text class="g-emoji" x="60" y="66" text-anchor="middle" font-size="34">${esc(emoji)}</text>
  <g class="g-box">
    <rect x="14" y="54" width="92" height="62" rx="6" fill="url(#${b})"/>
    <rect x="14" y="54" width="92" height="62" rx="6" fill="url(#${p})"/>
    <rect x="14" y="54" width="92" height="9" fill="rgba(0,0,0,.25)" class="g-inner"/>
    ${cross ? `<rect class="rib-h" x="14" y="82" width="92" height="13" style="fill:url(#${r})"/>` : ''}
    <rect class="rib-v" x="52" y="54" width="16" height="62" fill="url(#${r})" style="fill:url(#${r})"/>
    <rect x="14" y="54" width="7" height="62" rx="3" fill="rgba(255,255,255,.12)"/>
  </g>
  <g class="g-lid">
    <rect x="8" y="36" width="104" height="22" rx="5" fill="url(#${b})"/>
    <rect x="8" y="36" width="104" height="22" rx="5" fill="url(#${p})"/>
    <rect x="8" y="55" width="104" height="3" fill="rgba(0,0,0,.22)"/>
    <rect class="rib-v" x="52" y="36" width="16" height="22" style="fill:url(#${r})"/>
    <g transform="translate(60 35)"><g class="g-bow">${bowPath(`url(#${r})`, ribLo)}</g></g>
    ${gold ? '<path class="g-star" d="M60 4l4.2 9.2 10 1-7.5 6.7 2.2 9.8L60 25.4 51.1 30.7l2.2-9.8-7.5-6.7 10-1z" fill="#FFF3C4" stroke="#C99A3E" stroke-width="1.2" transform="translate(0 -8)"/>' : ''}
  </g>
</svg>`;
}

/* ------------------------------------------------------------------ */
/*  Illustrations de produits (fallback sans photo)                    */
/* ------------------------------------------------------------------ */

function label(text, x, y, maxW, color, weight = 700) {
  const len = Math.max(4, text.length);
  const fs = Math.min(9, maxW / (len * 0.58));
  return `<text x="${x}" y="${y}" text-anchor="middle" font-size="${fs.toFixed(1)}" font-weight="${weight}" fill="${color}" font-family="system-ui,-apple-system,sans-serif">${esc(text)}</text>`;
}

const chipShape = (cx, cy, fill, rot = -20) =>
  `<g transform="rotate(${rot} ${cx} ${cy})"><ellipse cx="${cx}" cy="${cy}" rx="9" ry="6" fill="${fill}" stroke="rgba(0,0,0,.25)" stroke-width=".8"/><ellipse cx="${cx - 1.5}" cy="${cy - 1.5}" rx="5" ry="2.5" fill="rgba(255,255,255,.35)"/></g>`;

/** Illustration SVG d'un produit (viewBox 100 × 130). */
export function productArt(art = {}, extraClass = '') {
  const { kind = 'bag', color = '#C8102E', accent = '#FFF8EE', label: txt = '', big = false } = art;
  const g = uid('pg'); const hi = shade(color, 0.3); const lo = shade(color, -0.3);
  const dark = shade(color, -0.55);
  const lum = (() => { const n = parseInt(accent.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)); })();
  const ink = lum > 140 ? '#2a1a14' : '#fff';
  const defs = `<defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${lo}"/><stop offset=".35" stop-color="${hi}"/><stop offset=".7" stop-color="${color}"/><stop offset="1" stop-color="${lo}"/></linearGradient></defs>`;
  let inner = '';
  switch (kind) {
    case 'tube':
      inner = `<ellipse cx="50" cy="122" rx="26" ry="4" fill="rgba(0,0,0,.3)"/>
        <rect x="27" y="22" width="46" height="96" rx="6" fill="url(#${g})"/>
        <rect x="25" y="9" width="50" height="16" rx="5" fill="${big ? '#FFF3C4' : '#f4efe6'}" stroke="rgba(0,0,0,.2)"/>
        <rect x="27" y="52" width="46" height="34" fill="${accent}" opacity=".95"/>
        ${chipShape(50, 40, shade(accent, -0.05))}
        ${label(txt, 50, 73, 40, ink)}
        <rect x="31" y="24" width="4" height="92" rx="2" fill="rgba(255,255,255,.28)"/>`;
      break;
    case 'bottle':
      inner = `<ellipse cx="50" cy="122" rx="26" ry="4" fill="rgba(0,0,0,.3)"/>
        <rect x="42" y="6" width="16" height="9" rx="2" fill="${dark}"/>
        <path d="M43 15h14v14c0 6 14 8 14 22v57c0 6-4 10-10 10H39c-6 0-10-4-10-10V51c0-14 14-16 14-22z" fill="url(#${g})"/>
        <rect x="29" y="58" width="42" height="34" fill="${accent}" opacity=".92"/>
        ${label(txt, 50, 78, 38, ink)}
        <rect x="34" y="34" width="4" height="78" rx="2" fill="rgba(255,255,255,.3)"/>`;
      break;
    case 'can':
      inner = `<ellipse cx="50" cy="122" rx="26" ry="4" fill="rgba(0,0,0,.3)"/>
        <rect x="28" y="20" width="44" height="96" rx="5" fill="url(#${g})"/>
        <ellipse cx="50" cy="20" rx="22" ry="5" fill="#cfd4d8" stroke="rgba(0,0,0,.25)"/>
        <ellipse cx="50" cy="19" rx="9" ry="2.5" fill="#9aa1a6"/>
        <path d="M28 70c10-10 34 10 44 0v20c-10 10-34-10-44 0z" fill="${accent}" opacity=".95"/>
        ${label(txt, 50, 86, 38, ink)}
        <rect x="32" y="24" width="4" height="88" rx="2" fill="rgba(255,255,255,.3)"/>`;
      break;
    case 'bag':
      inner = `<ellipse cx="50" cy="123" rx="32" ry="4" fill="rgba(0,0,0,.3)"/>
        <path d="M20 14h60c5 30 7 62 0 100H20c-7-38-5-70 0-100z" fill="url(#${g})"/>
        <path d="M20 14h60v7l-4 3 4 3-4 3 4 3-4 3 4 3v2H20v-2l4-3-4-3 4-3-4-3 4-3-4-3z" fill="${lo}" opacity=".85"/>
        <path d="M20 107l4 3-4 3 4 3-4 2h60l-4-2 4-3-4-3 4-3z" fill="${lo}" opacity=".85"/>
        <ellipse cx="50" cy="66" rx="25" ry="22" fill="${accent}" opacity=".96"/>
        ${chipShape(50, 56, shade(color, 0.1), -15)}
        ${label(txt, 50, 78, 42, ink)}
        <path d="M26 30c-3 24-3 50 0 76" stroke="rgba(255,255,255,.25)" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      break;
    case 'stick':
      inner = `<ellipse cx="50" cy="104" rx="38" ry="4" fill="rgba(0,0,0,.28)"/>
        <g transform="rotate(-24 50 64)">
          <rect x="8" y="50" width="84" height="26" rx="13" fill="url(#${g})" stroke="${dark}" stroke-width="1"/>
          <rect x="34" y="48" width="32" height="30" fill="${accent}" opacity=".95"/>
          <path d="M8 63h0" stroke="${dark}"/>
          <circle cx="12" cy="63" r="2.2" fill="${dark}"/><circle cx="88" cy="63" r="2.2" fill="${dark}"/>
          ${label(txt, 50, 66, 28, ink)}
          <rect x="16" y="54" width="68" height="4" rx="2" fill="rgba(255,255,255,.3)"/>
        </g>`;
      break;
    case 'pot':
      inner = `<ellipse cx="50" cy="118" rx="28" ry="4" fill="rgba(0,0,0,.3)"/>
        <g stroke="#e8c58a" stroke-width="4" stroke-linecap="round"><path d="M38 40L34 12M50 40V8M62 40l4-28"/></g>
        <rect x="26" y="44" width="48" height="70" rx="9" fill="url(#${g})"/>
        <rect x="24" y="34" width="52" height="16" rx="5" fill="${accent}"/>
        <ellipse cx="50" cy="82" rx="19" ry="17" fill="#fff8ee"/>
        ${label(txt, 50, 85, 32, '#8a1c1c')}
        <rect x="30" y="52" width="4" height="56" rx="2" fill="rgba(255,255,255,.25)"/>`;
      break;
    case 'pen':
      inner = `<ellipse cx="50" cy="112" rx="34" ry="4" fill="rgba(0,0,0,.25)"/>
        <g transform="rotate(35 50 64)">
          <rect x="43" y="20" width="14" height="82" rx="5" fill="url(#${g})"/>
          <path d="M43 100h14l-7 18z" fill="#f2e6d0"/><path d="M47.5 112h5l-2.5 6z" fill="#2a1a14"/>
          <rect x="55" y="26" width="3" height="30" rx="1.5" fill="${accent}"/>
          <ellipse cx="38" cy="18" rx="9" ry="13" fill="${color}" transform="rotate(-25 38 18)"/><ellipse cx="38" cy="19" rx="4.5" ry="8" fill="${accent}" transform="rotate(-25 38 19)"/>
          <ellipse cx="62" cy="18" rx="9" ry="13" fill="${color}" transform="rotate(25 62 18)"/><ellipse cx="62" cy="19" rx="4.5" ry="8" fill="${accent}" transform="rotate(25 62 19)"/>
          <circle cx="50" cy="38" r="3" fill="#1e3a8a"/>
        </g>`;
      break;
    default:
      inner = `<circle cx="50" cy="64" r="34" fill="url(#${g})"/>`;
  }
  return `<svg class="product-svg ${extraClass}" viewBox="0 0 100 130" aria-hidden="true" focusable="false">${defs}${inner}</svg>`;
}
