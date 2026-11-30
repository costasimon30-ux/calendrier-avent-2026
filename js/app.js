/**
 * Point d'entrée : assemble tous les modules du calendrier.
 */
import { CONFIG, INTRO } from '../data/gifts.js';
import * as store from './storage.js';
import { getStatus, setClock } from './date-utils.js';
import { createCalendar } from './calendar.js';
import { createProgress, honorificTitle } from './progress.js';
import { createOpening } from './animations.js';
import { createSnow, createConfetti, prefersReducedMotion } from './effects.js';
import { renderGarland, renderBranches } from './decor.js';
import { initEasterEggs } from './easter-eggs.js';
import { createAudio } from './audio.js';
import { createArchive } from './archive.js';
import { $, h, toast, trapFocus } from './ui.js';

/** Le mode test n'existe que sur localhost avec ?dev=1 (et le dossier dev/ n'est pas déployé). */
const DEV = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname) && new URLSearchParams(location.search).has('dev');

async function main() {
  if (DEV) store.useNamespace('test'); // progression de test séparée de la progression réelle
  const state = store.load();

  const snow = createSnow();
  const confetti = createConfetti();
  const audio = createAudio();
  const progress = createProgress();

  /* ------------------------------ décor ------------------------------ */
  renderGarland($('#garland'));
  renderBranches(document);
  let lastW = window.innerWidth;
  window.addEventListener('resize', () => {
    if (window.innerWidth !== lastW) { lastW = window.innerWidth; renderGarland($('#garland')); }
  });

  /* ------------------------------ composants ------------------------------ */
  const archive = createArchive({ onPick: (day) => opening.open(day) });
  const opening = createOpening({
    confetti,
    onOpened: handleOpened,
    onOpenArchive: () => archive.open(),
  });
  const calendar = createCalendar($('#calendar'), { onOpen: (day) => opening.open(day) });

  function handleOpened(day) {
    const before = honorificTitle(store.openedCount() - 1);
    refreshAll();
    const after = honorificTitle(store.openedCount());
    if (after && after !== before) setTimeout(() => toast(`👑 Nouveau titre débloqué : ${after} !`, 4600), 400);
    if (day === 23) setTimeout(() => toast('Un petit Stitch s\'est glissé dans ce cadeau… 💙', 3600), 900);
  }

  function refreshAll() {
    calendar.refresh();
    progress.renderStatic();
    progress.renderClock();
    const n = store.openedCount();
    $('#finale-banner').hidden = n < CONFIG.lastDay;
    $('#btn-archive').hidden = n < 1;
  }

  /* ------------------------------ barre d'outils ------------------------------ */
  const btnSnow = $('#btn-snow'); const btnSound = $('#btn-sound');
  function setSnow(on) {
    store.setSetting('snow', on);
    btnSnow.setAttribute('aria-pressed', String(on));
    btnSnow.title = on ? 'Désactiver la neige' : 'Activer la neige';
    snow.setEnabled(on);
  }
  btnSnow.addEventListener('click', () => setSnow(btnSnow.getAttribute('aria-pressed') !== 'true'));
  btnSound.addEventListener('click', () => {
    const on = btnSound.getAttribute('aria-pressed') !== 'true';
    if (on) { if (!audio.start()) { toast('Le son n\'est pas disponible sur cet appareil.'); return; } } else audio.stop();
    store.setSetting('sound', on);
    btnSound.setAttribute('aria-pressed', String(on));
    btnSound.title = on ? 'Couper la musique' : 'Activer la musique';
  });
  $('#btn-archive').addEventListener('click', () => archive.open());
  $('#btn-letter').addEventListener('click', () => opening.showLetter());
  $('#btn-archive-2').addEventListener('click', () => archive.open());
  $('#btn-share').addEventListener('click', async () => {
    const url = location.origin + location.pathname;
    const data = { title: CONFIG.shareTitle, text: '24 jours de gourmandises : un calendrier de l\'Avent croustillant 🎄', url };
    try {
      if (navigator.share) { await navigator.share(data); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(url); toast('Lien copié ! 🎄'); } catch { toast(url, 6000); }
  });
  $('#btn-intro').addEventListener('click', () => showIntro());

  /* ------------------------------ introduction ------------------------------ */
  const intro = $('#intro');
  function showIntro() {
    intro.hidden = false; document.body.classList.add('modal-open');
    intro.classList.remove('is-leaving'); void intro.offsetWidth; intro.classList.add('is-on');
    $('#intro-start').focus({ preventScroll: true });
  }
  function hideIntro() {
    store.setIntroSeen(true);
    intro.classList.add('is-leaving');
    setTimeout(() => { intro.hidden = true; intro.classList.remove('is-on', 'is-leaving'); document.body.classList.remove('modal-open'); $('#app-title').focus({ preventScroll: true }); }, prefersReducedMotion() ? 0 : 700);
    if (!prefersReducedMotion()) confetti.burst({ x: window.innerWidth / 2, y: window.innerHeight * 0.7, count: 70, power: 0.9, palette: 'gold', glow: true, spread: Math.PI * 0.9, shapes: ['star', 'circle'] });
  }
  $('#intro-title').textContent = INTRO.title;
  $('#intro-sub').textContent = INTRO.subtitle;
  $('#intro-text').replaceChildren(...INTRO.lines.map((l, i) => h('p', { style: `--d:${1.6 + i * 1.1}s`, text: l })));
  $('#intro-start').textContent = INTRO.button;
  $('#intro-start').style.setProperty('--d', `${1.6 + INTRO.lines.length * 1.1}s`);
  $('#intro-start').addEventListener('click', hideIntro);
  intro.addEventListener('keydown', (e) => trapFocus(intro, e));
  intro.addEventListener('click', (e) => { if (!e.target.closest('button')) intro.classList.add('fast'); }); // toucher l'écran accélère l'intro

  /* ------------------------------ initialisation ------------------------------ */
  btnSnow.setAttribute('aria-pressed', String(state.settings.snow));
  snow.setEnabled(state.settings.snow);
  initEasterEggs({ snow, isBusy: () => opening.isOpen() || archive.isOpen() || !intro.hidden });
  refreshAll();
  if (!store.isPersistent()) $('#storage-warning').hidden = false;

  // Tic-tac : compte à rebours + changement de journée (minuit à Paris)
  let lastUnlocked = getStatus().unlockedUpTo;
  setInterval(() => {
    const st = progress.renderClock();
    if (st.unlockedUpTo !== lastUnlocked) {
      const newDay = st.unlockedUpTo > lastUnlocked;
      lastUnlocked = st.unlockedUpTo; calendar.refresh();
      if (newDay && st.unlockedUpTo >= 1) toast(`🎁 Une nouvelle surprise vient d'arriver : la case du ${st.unlockedUpTo} !`, 5200);
    }
  }, 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { lastUnlocked = getStatus().unlockedUpTo; refreshAll(); } });

  // Fin du chargement
  const splash = $('#splash');
  document.body.classList.add('is-ready');
  setTimeout(() => splash.remove(), 700);
  if (!state.introSeen) showIntro();

  /* DEV:START */
  if (DEV) {
    const { initDevTools } = await import('../dev/dev-tools.js');
    initDevTools({ store, opening, calendar, refreshAll, setClock, confetti, archive, progress });
  }
  /* DEV:END */
}

main().catch((err) => {
  // Filet de sécurité : ne jamais laisser un écran de chargement bloqué.
  console.error('[calendrier] erreur au démarrage', err);
  document.getElementById('splash')?.remove();
  document.body.classList.add('is-ready');
});
