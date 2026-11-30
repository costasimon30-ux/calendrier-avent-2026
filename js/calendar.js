/**
 * Grille du calendrier : 24 cadeaux, trois états (verrouillé / disponible / ouvert).
 * Les noms et illustrations des cadeaux futurs ne sont JAMAIS écrits dans le DOM.
 */
import { GIFTS, CATEGORIES, CONFIG, LOCKED_MESSAGES } from '../data/gifts.js';
import { giftBoxSvg, themeFor } from './illustrations.js';
import { getStatus, longDate } from './date-utils.js';
import * as store from './storage.js';
import { toast, h } from './ui.js';

const LOCK_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="#EAC77B" stroke="#8a6420"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="#EAC77B" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="15.5" r="1.5" fill="#5b3b0a"/></svg>';

export function giftByDay(day) { return GIFTS.find((g) => g.day === day); }
export function categoryEmoji(gift) { return (CATEGORIES[gift.category] || {}).emoji || gift.emoji; }

export function stateOf(day, status = getStatus()) {
  if (day > status.unlockedUpTo) return 'locked';
  return store.isOpened(day) ? 'opened' : 'available';
}

let lastLockedMsg = -1;
function nextLockedMessage() {
  let i;
  do { i = Math.floor(Math.random() * LOCKED_MESSAGES.length); } while (i === lastLockedMsg && LOCKED_MESSAGES.length > 1);
  lastLockedMsg = i;
  return LOCKED_MESSAGES[i];
}

export function createCalendar(root, { onOpen }) {
  const doors = new Map();

  function build() {
    root.replaceChildren();
    for (const gift of GIFTS) {
      const day = gift.day;
      const isFinal = day === CONFIG.lastDay;
      const art = h('span', { class: 'door-art' });
      art.innerHTML = giftBoxSvg({ theme: themeFor(day), gold: isFinal });
      const lock = h('span', { class: 'door-lock' });
      lock.innerHTML = LOCK_SVG;
      const btn = h('button', { class: `door${isFinal ? ' door-final' : ''}`, type: 'button', 'data-day': day },
        art,
        h('span', { class: 'door-num' }, h('b', { text: String(day) }), h('small', { text: 'déc' })),
        lock,
        h('span', { class: 'door-flag', text: 'Aujourd\'hui' }),
        h('i', { class: 'spark s1' }), h('i', { class: 'spark s2' }), h('i', { class: 'spark s3' }));
      if (isFinal) {
        btn.append(h('span', { class: 'door-final-text' }, h('em', { text: '24 décembre' }), h('strong', { text: 'Le grand final' })));
      }
      // variété « faite main » : légère rotation
      btn.style.setProperty('--rot', `${(((day * 37) % 7) - 3) * 0.7}deg`);
      btn.style.setProperty('--i', String(day));
      root.append(h('li', { class: `door-cell${isFinal ? ' door-cell-final' : ''}` }, btn));
      doors.set(day, btn);
    }
  }

  function refresh() {
    const status = getStatus();
    for (const [day, btn] of doors) {
      const st = stateOf(day, status);
      const gift = giftByDay(day);
      btn.classList.remove('is-locked', 'is-available', 'is-opened');
      btn.classList.add(`is-${st}`);
      btn.classList.toggle('is-today', st === 'available' && status.phase === 'during' && day === status.unlockedUpTo);
      const emojiEl = btn.querySelector('.g-emoji');
      if (emojiEl) emojiEl.textContent = st === 'opened' ? categoryEmoji(gift) : '';
      const date = longDate(day);
      const label = {
        locked: `Case du ${date}, verrouillée`,
        available: `Case du ${date}, disponible : ouvrir le cadeau`,
        opened: `Case du ${date}, ouverte : ${gift.name}`,
      }[st];
      btn.setAttribute('aria-label', label);
      btn.setAttribute('aria-disabled', st === 'locked' ? 'true' : 'false');
    }
  }

  root.addEventListener('click', (e) => {
    const btn = e.target.closest('.door');
    if (!btn) return;
    const day = Number(btn.dataset.day);
    if (stateOf(day) === 'locked') {
      btn.classList.remove('wobble');
      void btn.offsetWidth; // relance l'animation
      btn.classList.add('wobble');
      toast(nextLockedMessage());
      return;
    }
    onOpen(day, btn);
  });

  build();
  refresh();
  return { refresh, doors };
}
