/**
 * Décors vectoriels générés en JS : guirlande lumineuse (qui s'adapte à la
 * largeur de l'écran) et branches de sapin décoratives.
 */

const BULBS = ['#FF5C7A', '#EAC77B', '#4CD39A', '#FFF3C4', '#6FB7FF', '#FF9A4D'];

function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

/** Guirlande : fil en demi-cercles + ampoules qui clignotent doucement. */
export function renderGarland(el) {
  const W = Math.max(320, el.clientWidth || window.innerWidth);
  const seg = Math.max(78, Math.round(W / Math.round(W / 104)));
  const n = Math.ceil(W / seg);
  const sag = 20; const top = 6;
  let wire = `M-4 ${top}`; let bulbs = '';
  let idx = 0;
  for (let i = 0; i < n; i++) {
    const x0 = i * seg; const x1 = (i + 1) * seg; const xm = (x0 + x1) / 2;
    wire += ` Q${xm} ${top + sag * 2} ${x1} ${top}`;
    for (let k = 1; k <= 3; k++) {
      const t = k / 4;
      // point sur la courbe de Bézier quadratique
      const bx = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * xm + t * t * x1;
      const by = (1 - t) * (1 - t) * top + 2 * (1 - t) * t * (top + sag * 2) + t * t * top;
      const col = BULBS[idx % BULBS.length];
      bulbs += `<g class="bulb b${idx % 4}" transform="translate(${bx.toFixed(1)} ${by.toFixed(1)})" style="color:${col}"><rect x="-2.2" y="-1" width="4.4" height="5" rx="1" fill="#2b2b2b"/><path d="M-4.2 3.5c0 7 2.2 11 4.2 11s4.2-4 4.2-11z" fill="currentColor"/><ellipse cx="-1.4" cy="8" rx="1" ry="2.4" fill="rgba(255,255,255,.55)"/></g>`;
      idx++;
    }
  }
  el.innerHTML = `<svg viewBox="0 0 ${W} 64" width="${W}" height="64" preserveAspectRatio="xMidYMin slice" aria-hidden="true" focusable="false"><path d="${wire}" fill="none" stroke="#0b1d17" stroke-width="2.2"/>${bulbs}</svg>`;
}

/** Branche de sapin avec boules dorées et baies rouges. */
export function firBranchSvg(seed = 1) {
  const r = rng(seed);
  const greens = ['#0f3d2e', '#1b5c44', '#277a58', '#164a37', '#33905f'];
  const P0 = [0, 18]; const P1 = [110, 6]; const P2 = [210, 150];
  const pt = (t) => [(1 - t) ** 2 * P0[0] + 2 * (1 - t) * t * P1[0] + t * t * P2[0], (1 - t) ** 2 * P0[1] + 2 * (1 - t) * t * P1[1] + t * t * P2[1]];
  const tan = (t) => { const dx = 2 * (1 - t) * (P1[0] - P0[0]) + 2 * t * (P2[0] - P1[0]); const dy = 2 * (1 - t) * (P1[1] - P0[1]) + 2 * t * (P2[1] - P1[1]); const l = Math.hypot(dx, dy); return [dx / l, dy / l]; };
  let s = `<path d="M${P0} Q${P1} ${P2}" stroke="#3a2415" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
  const steps = 20;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps; const [x, y] = pt(t); const [tx, ty] = tan(t);
    const len = 54 * (1 - t * 0.62) + 8;
    for (const side of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        const a = side * (0.75 + k * 0.28 + r() * 0.12);
        const c = Math.cos(a); const sn = Math.sin(a);
        const dx = tx * c - ty * sn; const dy = tx * sn + ty * c;
        const l = len * (1 - k * 0.12) * (0.85 + r() * 0.25);
        s += `<path d="M${x.toFixed(1)} ${y.toFixed(1)}l${(dx * l).toFixed(1)} ${(dy * l).toFixed(1)}" stroke="${greens[Math.floor(r() * greens.length)]}" stroke-width="${(3.6 - t * 1.6).toFixed(1)}" stroke-linecap="round" fill="none"/>`;
      }
    }
  }
  // décorations
  for (const [t, kind] of [[0.28, 'gold'], [0.5, 'red'], [0.7, 'gold'], [0.86, 'red']]) {
    const [x, y] = pt(t); const oy = (kind === 'gold' ? 16 : 12);
    const fill = kind === 'gold' ? 'url(#fg${seed})' : 'url(#fr${seed})';
    s += `<g transform="translate(${x.toFixed(1)} ${(y + oy).toFixed(1)})"><rect x="-1.5" y="-9" width="3" height="4" fill="#C99A3E"/><circle r="${kind === 'gold' ? 8 : 6}" fill="${fill}"/><circle cx="-2.5" cy="-2.5" r="2" fill="rgba(255,255,255,.55)"/></g>`;
  }
  for (let i = 0; i < 5; i++) { const [x, y] = pt(0.2 + r() * 0.7); s += `<circle cx="${(x + r() * 8).toFixed(1)}" cy="${(y - 6 - r() * 8).toFixed(1)}" r="2.6" fill="#D3283F"/>`; }
  return `<svg viewBox="0 0 230 190" aria-hidden="true" focusable="false"><defs><radialGradient id="fg${seed}" cx=".35" cy=".3"><stop offset="0" stop-color="#FFF3C4"/><stop offset=".6" stop-color="#EAC77B"/><stop offset="1" stop-color="#B8862B"/></radialGradient><radialGradient id="fr${seed}" cx=".35" cy=".3"><stop offset="0" stop-color="#FF8FA3"/><stop offset=".6" stop-color="#A32038"/><stop offset="1" stop-color="#6E1626"/></radialGradient></defs>${s}</svg>`;
}

export function renderBranches(root) {
  root.querySelectorAll('[data-fir]').forEach((el, i) => { el.innerHTML = firBranchSvg(7 + i * 13); });
}
