/**
 * Ouverture d'un cadeau : fenêtre modale + séquence animée + révélation.
 *
 * Séquence (cadeau normal) : fond assombri → cadeau au centre → tremblement →
 * ruban qui se détache → couvercle qui s'ouvre → lumière + confettis → révélation.
 * Le 24 décembre déclenche une version plus longue et plus spectaculaire.
 *
 * Un cadeau DÉJÀ ouvert est affiché directement (sans animation) ; un lien
 * permet de revoir l'ouverture à la demande.
 */
import { CONFIG, FINAL_MESSAGE, GIFTS } from '../data/gifts.js';
import { giftBoxSvg, productArt, themeFor } from './illustrations.js';
import { giftByDay, categoryEmoji } from './calendar.js';
import { prefersReducedMotion } from './effects.js';
import { longDate } from './date-utils.js';
import * as store from './storage.js';
import { $, h, trapFocus } from './ui.js';

const STITCH_SVG = '<svg viewBox="0 0 120 60" aria-hidden="true"><g><path d="M14 58C2 36 8 8 30 2c10 14 10 36 8 56z" fill="#3B82F6"/><path d="M22 50C14 34 16 16 28 10c6 12 6 26 4 40z" fill="#F9A8D4"/><path d="M106 58C118 36 112 8 90 2c-10 14-10 36-8 56z" fill="#3B82F6"/><path d="M98 50c8-16 6-34-6-40-6 12-6 26-4 40z" fill="#F9A8D4"/><path d="M34 58c0-22 10-34 26-34s26 12 26 34z" fill="#60A5FA"/><ellipse cx="48" cy="46" rx="5" ry="6.5" fill="#0f172a"/><ellipse cx="72" cy="46" rx="5" ry="6.5" fill="#0f172a"/><circle cx="49.5" cy="44" r="1.6" fill="#fff"/><circle cx="73.5" cy="44" r="1.6" fill="#fff"/></g></svg>';

export function createOpening({ confetti, onOpened, onOpenArchive }) {
  const modal = $('#gift-modal');
  const stage = $('#stage');
  const stageGift = $('#stage-gift');
  const reveal = $('#reveal');
  const letter = $('#letter');
  const closeBtn = $('.modal-close', modal);
  const skipBtn = $('#skip');

  let token = 0;          // invalide les séquences en cours
  let lastFocus = null;
  let current = null;     // { gift }
  let isOpen = false;

  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const centerOf = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * 0.4 }; };

  /* ------------------------------ ouverture / fermeture ------------------------------ */

  function showModal() {
    if (isOpen) return;
    isOpen = true;
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.classList.add('modal-open');
    requestAnimationFrame(() => modal.classList.add('is-visible'));
  }

  function close() {
    if (!isOpen) return;
    isOpen = false; token++;
    confetti.clear();
    modal.classList.remove('is-visible');
    document.body.classList.remove('modal-open');
    setTimeout(() => { if (!isOpen) { modal.hidden = true; stage.className = 'stage'; } }, 320);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  modal.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.stopPropagation(); close(); } else trapFocus(modal, e);
  });
  closeBtn.addEventListener('click', close);
  $('.modal-backdrop', modal).addEventListener('click', () => { if (!stage.hidden) return; close(); });

  /* ------------------------------ visuel du produit ------------------------------ */

  function productVisual(gift) {
    const wrap = h('div', { class: `visual${gift.day === CONFIG.lastDay ? ' visual-final' : ''}` });
    wrap.innerHTML = productArt(gift.art);
    wrap.append(h('span', { class: 'visual-badge', 'aria-hidden': 'true', text: categoryEmoji(gift) }));
    if (CONFIG.usePhotos && gift.image) {
      const img = new Image();
      img.alt = gift.name; img.decoding = 'async'; img.className = 'visual-photo';
      img.onload = () => { wrap.querySelector('.product-svg')?.replaceWith(img); };
      img.onerror = () => { /* on garde l'illustration de secours */ };
      img.src = gift.image;
    }
    return wrap;
  }

  /* ------------------------------ révélation ------------------------------ */

  function buildReveal(gift) {
    const day = gift.day;
    const final = day === CONFIG.lastDay;
    reveal.className = `reveal${final ? ' reveal-final' : ''}`;
    reveal.replaceChildren(...[
      day === 23 ? Object.assign(h('div', { class: 'stitch-peek', 'aria-hidden': 'true' }), { innerHTML: STITCH_SVG }) : null,
      h('p', { class: 'reveal-kicker', text: `Surprise du ${longDate(day)}` }),
      productVisual(gift),
      h('h2', { id: 'reveal-title', text: gift.name }),
      h('p', { class: 'reveal-quote', text: `« ${gift.message} »` }),
      h('p', { class: 'reveal-pill', text: `🎁 Récupère ton cadeau physique numéro ${day}.` }),
    ].filter(Boolean));
    const actions = h('div', { class: 'reveal-actions' });
    if (final) {
      actions.append(h('button', { class: 'btn btn-gold', type: 'button', id: 'reveal-primary', onclick: () => showLetter(true) }, 'Lire mon message 💌'));
    } else {
      actions.append(h('button', { class: 'btn btn-gold', type: 'button', id: 'reveal-primary', onclick: close }, day === 23 ? 'Ohana ! 💙' : 'Miam, merci ❤️'));
    }
    reveal.append(actions);
    reveal.append(h('button', { class: 'link-btn', type: 'button', onclick: () => play(gift, { mark: false }) }, '✨ Revoir l\'ouverture'));
  }

  function showReveal(gift, { mark, burst }) {
    if (!isOpen) return;
    if (mark && !store.isOpened(gift.day)) { store.markOpened(gift.day); onOpened(gift.day); }
    letter.hidden = true;
    stage.hidden = true;
    reveal.hidden = false;
    reveal.classList.remove('reveal-in'); void reveal.offsetWidth; reveal.classList.add('reveal-in');
    reveal.scrollTop = 0;
    if (burst && !prefersReducedMotion()) {
      const r = reveal.getBoundingClientRect();
      confetti.burst({ x: r.left + r.width / 2, y: r.top + 60, count: 50, power: 0.7, palette: 'gold', glow: true, spread: Math.PI });
    }
    $('#reveal-primary')?.focus({ preventScroll: true });
  }

  /* ------------------------------ séquence animée ------------------------------ */

  async function play(gift, { mark }) {
    const myToken = ++token;
    const final = gift.day === CONFIG.lastDay;
    const alive = () => isOpen && myToken === token;
    current = { gift };
    confetti.clear();
    buildReveal(gift);
    showModal();

    if (prefersReducedMotion()) { showReveal(gift, { mark, burst: false }); return; }

    reveal.hidden = true; letter.hidden = true;
    stage.hidden = false;
    stage.className = `stage${final ? ' stage-final' : ''}`;
    stageGift.innerHTML = giftBoxSvg({ theme: themeFor(gift.day), emoji: gift.emoji, gold: final, cls: 'stage-svg' });
    skipBtn.hidden = false;
    closeBtn.focus({ preventScroll: true });

    const skip = () => { if (!alive()) return; token++; showReveal(gift, { mark, burst: true }); };
    skipBtn.onclick = skip;

    await wait(final ? 700 : 520); if (!alive()) return;
    stage.classList.add(final ? 'do-shake-hard' : 'do-shake');
    await wait(final ? 1900 : 1050); if (!alive()) return;
    stage.classList.add('do-untie');
    if (navigator.vibrate) { try { navigator.vibrate(30); } catch { /* ignoré */ } }
    await wait(final ? 950 : 800); if (!alive()) return;
    stage.classList.add('do-open');
    const c = centerOf(stageGift);
    const pal = (gift.anim && gift.anim.confetti) || 'classic';
    if (final) {
      confetti.burst({ x: c.x, y: c.y, count: 150, power: 1.25, palette: 'gold', glow: true, shapes: ['rect', 'star', 'circle', 'star'] });
      await wait(450); if (!alive()) return;
      confetti.burst({ x: c.x, y: c.y, count: 90, power: 1.1, palette: 'finale', shapes: ['heart', 'heart', 'star'], glow: true });
      confetti.rain({ ms: 5200, palette: 'gold', rate: 4, glow: true, shapes: ['rect', 'star', 'circle'] });
      await wait(900); if (!alive()) return;
      confetti.burst({ x: c.x - 90, y: c.y + 30, count: 50, palette: 'hearts', shapes: ['heart'], power: 0.9 });
      confetti.burst({ x: c.x + 90, y: c.y + 30, count: 50, palette: 'hearts', shapes: ['heart'], power: 0.9 });
      await wait(1500);
    } else {
      confetti.burst({ x: c.x, y: c.y, count: 90, power: 1, palette: pal === 'hearts' ? 'hearts' : pal, shapes: pal === 'hearts' ? ['heart', 'heart', 'circle'] : undefined });
      confetti.burst({ x: c.x, y: c.y, count: 36, power: 0.7, palette: 'gold', glow: true, shapes: ['star', 'circle'] });
      await wait(1450);
    }
    if (!alive()) return;
    skipBtn.hidden = true;
    showReveal(gift, { mark, burst: false });
  }

  /* ------------------------------ message final ------------------------------ */

  function showLetter(withFx) {
    showModal();
    stage.hidden = true; reveal.hidden = true; skipBtn.hidden = true;
    letter.hidden = false;
    letter.replaceChildren(
      h('div', { class: 'letter-hearts', 'aria-hidden': 'true' }, ...Array.from({ length: 9 }, (_, i) => h('span', { style: `--k:${i}`, text: i % 3 === 0 ? '✨' : '❤' }))),
      h('p', { class: 'letter-kicker', text: 'Pour toi, mon amour' }),
      h('h2', { id: 'reveal-title', class: 'letter-title', text: 'Joyeux Noël' }),
      ...FINAL_MESSAGE.map((line, i) => h('p', { class: `letter-line${i >= FINAL_MESSAGE.length - 2 ? ' letter-strong' : ''}`, style: `--d:${0.5 + i * 0.9}s`, text: line })),
      h('div', { class: 'reveal-actions', style: `--d:${0.5 + FINAL_MESSAGE.length * 0.9}s` },
        h('button', { class: 'btn btn-gold', type: 'button', id: 'letter-primary', onclick: () => { close(); setTimeout(onOpenArchive, 360); } }, 'Revoir toutes mes surprises'),
        h('button', { class: 'link-btn', type: 'button', onclick: close }, 'Fermer')),
    );
    letter.scrollTop = 0;
    if (withFx && !prefersReducedMotion()) {
      confetti.rain({ ms: 4500, palette: 'finale', rate: 3, glow: true, shapes: ['heart', 'star', 'circle'] });
    }
    $('#letter-primary')?.focus({ preventScroll: true });
  }

  /* ------------------------------ API publique ------------------------------ */

  return {
    /** Ouvre la case d'un jour (animation complète si pas encore ouverte). */
    open(day) {
      const gift = giftByDay(day);
      if (!gift) return;
      if (store.isOpened(day)) {
        ++token; current = { gift };
        buildReveal(gift); showModal(); showReveal(gift, { mark: false, burst: false });
      } else {
        play(gift, { mark: true });
      }
    },
    /** Rejoue la séquence sans modifier la progression (outil de test). */
    preview(day) { const gift = giftByDay(day); if (gift) play(gift, { mark: false }); },
    showLetter: () => showLetter(true),
    close,
    isOpen: () => isOpen,
    get total() { return GIFTS.length; },
  };
}
