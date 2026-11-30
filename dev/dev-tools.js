/**
 * OUTILS DE TEST — jamais déployés (le dossier dev/ est exclu du build).
 * Activés uniquement sur localhost avec  ?dev=1  (voir README).
 * La progression utilisée ici est la progression de TEST (clé de stockage séparée).
 */
import { GIFTS, CONFIG } from '../data/gifts.js';
import { parisMidnight, parisParts, getStatus } from '../js/date-utils.js';

const CLOCK_KEY = 'avent2026:devclock';
const css = `
#devp{position:fixed;z-index:500;right:8px;bottom:8px;font:12px/1.35 system-ui,sans-serif;color:#eee}
#devp>button{width:44px;height:44px;border-radius:50%;border:2px solid #f90;background:#222;color:#f90;font-size:20px}
#devp .box{display:none;position:absolute;right:0;bottom:52px;width:min(92vw,340px);max-height:78vh;overflow:auto;padding:12px;border-radius:12px;background:#15151cf2;border:1px solid #f90}
#devp.open .box{display:block}
#devp h4{margin:10px 0 4px;color:#f90;font-size:12px;text-transform:uppercase;letter-spacing:.08em}
#devp .row{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0}
#devp .box button{padding:7px 9px;border-radius:8px;border:1px solid #666;background:#2a2a35;color:#eee;font-size:12px}
#devp input,#devp select{padding:6px;border-radius:6px;border:1px solid #666;background:#111;color:#eee;font-size:12px}
#devp pre{white-space:pre-wrap;margin:6px 0 0;padding:6px;background:#0008;border-radius:6px;max-height:160px;overflow:auto}
`;

export function initDevTools({ store, opening, refreshAll, setClock, calendar }) {
  const style = document.createElement('style'); style.textContent = css; document.head.append(style);
  const root = document.createElement('div'); root.id = 'devp';
  root.innerHTML = `<button type="button" aria-label="Outils de test">🛠</button><div class="box">
    <b>MODE TEST</b> — progression de test séparée<div id="dv-now"></div>
    <h4>Date simulée (heure de Paris)</h4>
    <div class="row"><input id="dv-dt" type="datetime-local"><button id="dv-apply">Appliquer</button><button id="dv-real">Heure réelle</button></div>
    <div class="row" id="dv-presets"></div>
    <h4>Cases</h4>
    <div class="row"><select id="dv-day"></select><button id="dv-open">Ouvrir (enregistre)</button><button id="dv-prev">Rejouer l'animation</button></div>
    <div class="row"><button id="dv-unlock">Tout déverrouiller (25 déc.)</button><button id="dv-all">Tout marquer ouvert</button><button id="dv-fin">Tester finale 24</button><button id="dv-letter">Message final</button></div>
    <h4>Progression de test</h4>
    <div class="row"><button id="dv-reset">Réinitialiser</button><button id="dv-intro">Ré-afficher l'intro</button></div>
    <h4>Contrôles</h4>
    <div class="row"><button id="dv-check">Vérifier données &amp; images</button></div><pre id="dv-out"></pre></div>`;
  document.body.append(root);
  const $ = (s) => root.querySelector(s);
  root.querySelector(':scope > button').addEventListener('click', () => root.classList.toggle('open'));

  const sel = $('#dv-day');
  for (const g of GIFTS) sel.add(new Option(`${g.day} — ${g.name}`, g.day));

  function setSim(ts) {
    if (ts == null) { localStorage.removeItem(CLOCK_KEY); setClock(null); }
    else {
      const realAt = Date.now();
      localStorage.setItem(CLOCK_KEY, JSON.stringify({ ts, realAt }));
      setClock(() => ts + (Date.now() - realAt));
    }
    refreshAll(); show();
  }
  const paris = (y, m, d, h = 0, mi = 0, s = 0) => parisMidnight(y, m, d) + ((h * 60 + mi) * 60 + s) * 1000;
  function show() {
    const st = getStatus(); const p = parisParts(Date.now() + 0);
    $('#dv-now').textContent = `Phase : ${st.phase} · cases ≤ ${st.unlockedUpTo} · ouvertes : ${store.openedCount()}/24 · jour réel ${p.d}/${p.m}`;
  }
  const presets = [['30/11 23:59:50', paris(2026, 11, 30, 23, 59, 50)], ['1/12 00:00', paris(2026, 12, 1)], ['5/12 12:00', paris(2026, 12, 5, 12)], ['23/12 23:59:50', paris(2026, 12, 23, 23, 59, 50)], ['24/12 09:00', paris(2026, 12, 24, 9)], ['27/12', paris(2026, 12, 27, 12)], ['2027', paris(2027, 3, 1, 12)]];
  for (const [label, ts] of presets) { const b = document.createElement('button'); b.textContent = label; b.onclick = () => setSim(ts); $('#dv-presets').append(b); }

  $('#dv-apply').onclick = () => {
    const v = $('#dv-dt').value; if (!v) return;
    const [d, t] = v.split('T'); const [y, m, dd] = d.split('-').map(Number); const [h, mi] = t.split(':').map(Number);
    setSim(paris(y, m, dd, h, mi));
  };
  $('#dv-real').onclick = () => setSim(null);
  $('#dv-open').onclick = () => { root.classList.remove('open'); opening.open(Number(sel.value)); };
  $('#dv-prev').onclick = () => { root.classList.remove('open'); opening.preview(Number(sel.value)); };
  $('#dv-fin').onclick = () => { root.classList.remove('open'); opening.preview(24); };
  $('#dv-letter').onclick = () => { root.classList.remove('open'); opening.showLetter(); };
  $('#dv-unlock').onclick = () => setSim(paris(2026, 12, 25, 12));
  $('#dv-all').onclick = () => { for (let d = 1; d <= 24; d++) store.markOpened(d); refreshAll(); show(); };
  $('#dv-reset').onclick = () => { store.reset(); refreshAll(); show(); };
  $('#dv-intro').onclick = () => { store.setIntroSeen(false); location.reload(); };

  $('#dv-check').onclick = async () => {
    const out = []; const days = new Set();
    if (GIFTS.length !== 24) out.push(`❌ ${GIFTS.length} cadeaux (attendu 24)`);
    for (const g of GIFTS) {
      if (days.has(g.day)) out.push(`❌ jour ${g.day} en double`); days.add(g.day);
      for (const k of ['id', 'name', 'category', 'message', 'emoji', 'image', 'art', 'anim']) if (!g[k]) out.push(`❌ jour ${g.day} : champ « ${k} » manquant`);
    }
    for (let d = 1; d <= CONFIG.lastDay; d++) if (!days.has(d)) out.push(`❌ jour ${d} absent`);
    let missing = 0;
    await Promise.all(GIFTS.map(async (g) => {
      try { const r = await fetch(g.image, { method: 'HEAD' }); if (!r.ok) { missing++; } } catch { missing++; }
    }));
    out.push(`Images produit absentes : ${missing}/24 (usePhotos = ${CONFIG.usePhotos})`);
    if (!out.some((l) => l.startsWith('❌'))) out.unshift('✅ 24 cadeaux, jours 1→24 uniques, champs complets');
    $('#dv-out').textContent = out.join('\n');
  };

  // restaure la date simulée après rechargement
  try {
    const saved = JSON.parse(localStorage.getItem(CLOCK_KEY) || 'null');
    if (saved && Number.isFinite(saved.ts)) { setClock(() => saved.ts + (Date.now() - saved.realAt)); refreshAll(); }
  } catch { /* ignoré */ }
  show();
}
