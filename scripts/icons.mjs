// Génère les icônes PNG et l'image Open Graph à partir de favicon.svg (Playwright/Chromium requis).
// Usage : node scripts/icons.mjs
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const svg = readFileSync(join(root, 'assets/icons/favicon.svg'), 'utf8');
const out = (f) => join(root, 'assets/icons', f);
const browser = await chromium.launch();
const page = await browser.newPage();

async function png(file, w, h, html) {
  await page.setViewportSize({ width: w, height: h });
  await page.setContent(`<style>html,body{margin:0;width:${w}px;height:${h}px;overflow:hidden}</style>${html}`);
  await page.screenshot({ path: out(file), omitBackground: false });
}
const icon = (size, pad = 0) => `<div style="width:${size}px;height:${size}px;background:#102D24;display:grid;place-items:center"><div style="width:${size - pad * 2}px;height:${size - pad * 2}px">${svg.replace('<svg ', '<svg width="100%" height="100%" ')}</div></div>`;

await png('icon-192.png', 192, 192, icon(192));
await png('icon-512.png', 512, 512, icon(512));
await png('icon-maskable-512.png', 512, 512, icon(512, 70));
await png('apple-touch-icon.png', 180, 180, icon(180));
await png('favicon-32.png', 32, 32, icon(32));
await png('og-image.png', 1200, 630, `
<div style="width:1200px;height:630px;display:flex;align-items:center;justify-content:center;gap:56px;color:#FFF8EE;font-family:Georgia,serif;
 background:radial-gradient(90% 80% at 50% 0%,rgba(234,199,123,.35),transparent 60%),linear-gradient(180deg,#14402f,#0a1f18)">
 <div style="width:300px;height:300px;filter:drop-shadow(0 20px 30px rgba(0,0,0,.5))">${svg.replace('<svg ', '<svg width="100%" height="100%" ')}</div>
 <div><div style="font-size:30px;letter-spacing:.3em;text-transform:uppercase;color:#EAC77B">Décembre 2026</div>
 <div style="font-size:84px;font-weight:700;line-height:1.05;margin-top:12px;color:#FFF3C4">24 jours de<br>gourmandises</div>
 <div style="font-size:36px;font-style:italic;margin-top:18px;color:#EAC77B">Un jour, une surprise ❤️</div></div></div>`);
await browser.close();
console.log('Icônes générées.');
