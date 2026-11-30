/**
 * Effets canvas légers : neige d'arrière-plan (+ pluie de chips) et confettis.
 * - Une seule boucle requestAnimationFrame par canvas, arrêtée dès qu'elle est inutile.
 * - Pause automatique quand l'onglet est masqué.
 * - Respect de prefers-reduced-motion (neige figée, confettis désactivés).
 */

const mqReduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
export const prefersReducedMotion = () => !!(mqReduce && mqReduce.matches);

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

function makeCanvas(zIndex) {
  const c = document.createElement('canvas');
  c.className = 'fx-canvas';
  c.setAttribute('aria-hidden', 'true');
  c.style.zIndex = zIndex;
  document.body.appendChild(c);
  const ctx = c.getContext('2d');
  const api = { c, ctx, w: 0, h: 0, dpr: 1 };
  api.resize = () => {
    api.dpr = Math.min(window.devicePixelRatio || 1, 2);
    api.w = window.innerWidth; api.h = window.innerHeight;
    c.width = Math.round(api.w * api.dpr); c.height = Math.round(api.h * api.dpr);
    ctx.setTransform(api.dpr, 0, 0, api.dpr, 0, 0);
  };
  api.resize();
  return api;
}

/* ------------------------------ Neige ------------------------------ */

export function createSnow() {
  const cv = makeCanvas(1);
  let flakes = []; let chips = []; let running = false; let enabled = true; let last = 0; let raf = 0;
  let chipUntil = 0;

  const target = () => Math.round(Math.min(110, Math.max(36, cv.w / 9)));
  const newFlake = (anywhere) => ({
    x: rand(0, cv.w), y: anywhere ? rand(0, cv.h) : rand(-20, -4),
    r: rand(1, 3.4), vy: rand(14, 42), amp: rand(6, 24), ph: rand(0, 6.28), f: rand(0.4, 1.2), o: rand(0.45, 0.95),
  });
  function fill() { while (flakes.length < target()) flakes.push(newFlake(true)); flakes.length = Math.min(flakes.length, target()); }

  function drawFlake(f) {
    cv.ctx.globalAlpha = f.o;
    cv.ctx.beginPath(); cv.ctx.arc(f.x + Math.sin(f.ph) * f.amp, f.y, f.r, 0, 6.283); cv.ctx.fill();
  }
  function drawChip(p) {
    const x = cv.ctx;
    x.save(); x.translate(p.x, p.y); x.rotate(p.rot); x.globalAlpha = 1;
    x.fillStyle = '#E0A93A'; x.beginPath(); x.ellipse(0, 0, p.s, p.s * 0.68, 0, 0, 6.283); x.fill();
    x.fillStyle = '#F6D27A'; x.beginPath(); x.ellipse(-p.s * 0.12, -p.s * 0.14, p.s * 0.72, p.s * 0.42, 0, 0, 6.283); x.fill();
    x.restore();
  }

  function frame(t) {
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t;
    cv.ctx.clearRect(0, 0, cv.w, cv.h);
    cv.ctx.fillStyle = '#fff';
    for (const f of flakes) {
      f.y += f.vy * dt; f.ph += f.f * dt;
      if (f.y > cv.h + 6) Object.assign(f, newFlake(false));
      drawFlake(f);
    }
    cv.ctx.globalAlpha = 1;
    if (chipUntil > t && chips.length < 60 && Math.random() < 0.55) {
      chips.push({ x: rand(0, cv.w), y: -20, s: rand(9, 17), vy: rand(120, 230), vr: rand(-3, 3), rot: rand(0, 6.28) });
    }
    for (const p of chips) { p.y += p.vy * dt; p.rot += p.vr * dt; drawChip(p); }
    chips = chips.filter((p) => p.y < cv.h + 30);
    if (running && (enabled || chips.length || chipUntil > t)) raf = requestAnimationFrame(frame);
    else running = false;
  }

  function start() {
    if (running || document.hidden) return;
    if (prefersReducedMotion()) { drawStatic(); return; }
    running = true; last = performance.now(); raf = requestAnimationFrame(frame);
  }
  function drawStatic() {
    cv.ctx.clearRect(0, 0, cv.w, cv.h);
    if (!enabled) return;
    cv.ctx.fillStyle = '#fff';
    fill(); for (const f of flakes) drawFlake(f);
  }
  function stop() { running = false; cancelAnimationFrame(raf); }

  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else if (enabled || chips.length) start(); });
  let rt = 0;
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { cv.resize(); fill(); if (!running) drawStatic(); }, 150); });

  fill();
  return {
    setEnabled(v) {
      enabled = !!v;
      if (enabled) { fill(); start(); } else if (!chips.length) { stop(); cv.ctx.clearRect(0, 0, cv.w, cv.h); }
    },
    /** Quelques secondes de chips à la place des flocons. */
    chipRain(ms = 6000) {
      if (prefersReducedMotion()) return false;
      chipUntil = performance.now() + ms; start(); return true;
    },
    start,
  };
}

/* ------------------------------ Confettis ------------------------------ */

const PALETTES = {
  classic: ['#EAC77B', '#C8374B', '#FFF8EE', '#2E8B57', '#F3D58E', '#8F2436'],
  fire: ['#FF6B3D', '#FDBA3B', '#EAC77B', '#C8374B', '#FFF8EE'],
  hearts: ['#E5486B', '#FF8FA3', '#EAC77B', '#FFF8EE', '#C8374B'],
  stitch: ['#3B82F6', '#93C5FD', '#F9A8D4', '#EAC77B', '#FFF8EE'],
  gold: ['#EAC77B', '#F5DC9B', '#C99A3E', '#FFF3C4', '#FFFFFF', '#B8862B'],
  finale: ['#EAC77B', '#F5DC9B', '#C99A3E', '#FFF3C4', '#E5486B', '#8F2436'],
};

function heartPath(x, s) {
  x.beginPath(); x.moveTo(0, s * 0.35);
  x.bezierCurveTo(-s, -s * 0.2, -s * 0.5, -s * 0.9, 0, -s * 0.35);
  x.bezierCurveTo(s * 0.5, -s * 0.9, s, -s * 0.2, 0, s * 0.35); x.closePath();
}
function starPath(x, s) {
  x.beginPath();
  for (let i = 0; i < 10; i++) { const r = i % 2 ? s * 0.42 : s; const a = -Math.PI / 2 + (i * Math.PI) / 5; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  x.closePath();
}

export function createConfetti() {
  const cv = makeCanvas(90);
  let parts = []; let running = false; let last = 0; let raf = 0; let rainUntil = 0; let rainOpts = null;
  const MAX = 420;

  function spawn(o) {
    const shapes = o.shapes || ['rect', 'rect', 'circle', 'star'];
    const colors = PALETTES[o.palette] || PALETTES.classic;
    return {
      x: o.x, y: o.y, vx: o.vx, vy: o.vy, g: o.g ?? 520, drag: o.drag ?? 0.992,
      s: rand(5, 10) * (o.size || 1), color: pick(colors), shape: pick(shapes),
      rot: rand(0, 6.28), vr: rand(-8, 8), tilt: rand(0, 6.28), vt: rand(4, 11),
      life: 0, max: o.life ?? rand(2.4, 4), glow: !!o.glow,
    };
  }

  /** Explosion depuis un point (coordonnées écran). */
  function burst({ x, y, count = 110, power = 1, palette = 'classic', shapes, spread = Math.PI * 2, angle = -Math.PI / 2, glow = false, size = 1 }) {
    if (prefersReducedMotion()) return;
    const n = Math.min(count, MAX - parts.length);
    for (let i = 0; i < n; i++) {
      const a = angle + rand(-spread / 2, spread / 2); const v = rand(180, 620) * power;
      parts.push(spawn({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, palette, shapes, glow, size }));
    }
    kick();
  }
  /** Pluie continue depuis le haut de l'écran. */
  function rain({ ms = 4000, palette = 'classic', shapes, rate = 5, glow = false, size = 1 }) {
    if (prefersReducedMotion()) return;
    rainUntil = performance.now() + ms; rainOpts = { palette, shapes, rate, glow, size }; kick();
  }
  function kick() { if (!running) { running = true; last = performance.now(); raf = requestAnimationFrame(frame); } }
  function stopNow() { running = false; cancelAnimationFrame(raf); parts = []; rainUntil = 0; cv.ctx.clearRect(0, 0, cv.w, cv.h); }

  function draw(p) {
    const x = cv.ctx; const k = 1 - Math.max(0, (p.life - (p.max - 0.7)) / 0.7);
    x.save(); x.translate(p.x, p.y); x.rotate(p.rot); x.globalAlpha = Math.max(0, k);
    x.fillStyle = p.color;
    if (p.glow) { x.shadowColor = p.color; x.shadowBlur = 10; }
    switch (p.shape) {
      case 'circle': x.beginPath(); x.arc(0, 0, p.s * 0.45, 0, 6.283); x.fill(); break;
      case 'heart': heartPath(x, p.s); x.fill(); break;
      case 'star': starPath(x, p.s * 0.8); x.fill(); break;
      case 'chip': x.beginPath(); x.ellipse(0, 0, p.s * 0.9, p.s * 0.6, 0, 0, 6.283); x.fill(); break;
      default: x.scale(1, Math.cos(p.tilt)); x.fillRect(-p.s / 2, -p.s * 0.3, p.s, p.s * 0.6);
    }
    x.restore();
  }

  function frame(t) {
    const dt = Math.min(0.04, (t - last) / 1000 || 0.016); last = t;
    if (rainUntil > t && parts.length < MAX) {
      for (let i = 0; i < rainOpts.rate; i++) {
        parts.push(spawn({ x: rand(0, cv.w), y: -12, vx: rand(-40, 40), vy: rand(80, 240), g: 160, drag: 0.999, life: rand(3, 5.2), ...rainOpts }));
      }
    }
    cv.ctx.clearRect(0, 0, cv.w, cv.h);
    for (const p of parts) {
      p.life += dt; p.vy += p.g * dt; p.vx *= p.drag; p.vy *= p.drag;
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; p.tilt += p.vt * dt;
      draw(p);
    }
    parts = parts.filter((p) => p.life < p.max && p.y < cv.h + 40);
    if (parts.length || rainUntil > t) raf = requestAnimationFrame(frame);
    else { running = false; cv.ctx.clearRect(0, 0, cv.w, cv.h); }
  }

  document.addEventListener('visibilitychange', () => { if (document.hidden) stopNow(); });
  window.addEventListener('resize', () => cv.resize());
  return { burst, rain, clear: stopNow, palettes: Object.keys(PALETTES) };
}
