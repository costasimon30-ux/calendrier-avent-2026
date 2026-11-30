/** Fenêtre « Mes surprises » : revoir tous les cadeaux déjà ouverts. */
import { GIFTS } from '../data/gifts.js';
import { categoryEmoji } from './calendar.js';
import { longDate } from './date-utils.js';
import * as store from './storage.js';
import { $, h, trapFocus } from './ui.js';

export function createArchive({ onPick }) {
  const modal = $('#archive');
  const list = $('#archive-list');
  let lastFocus = null; let isOpen = false;

  function render() {
    const opened = GIFTS.filter((g) => store.isOpened(g.day));
    list.replaceChildren(...(opened.length ? opened.map((g) => h('li', {},
      h('button', { type: 'button', class: 'archive-item', onclick: () => { close(); onPick(g.day); } },
        h('span', { class: 'archive-emoji', 'aria-hidden': 'true', text: categoryEmoji(g) }),
        h('span', { class: 'archive-text' }, h('small', { text: longDate(g.day) }), h('strong', { text: g.name })))))
      : [h('li', { class: 'archive-empty', text: 'Aucune surprise ouverte pour le moment. Ça va venir ! 🎁' })]));
  }
  function open() {
    if (isOpen) return;
    isOpen = true; lastFocus = document.activeElement; render();
    modal.hidden = false; document.body.classList.add('modal-open');
    requestAnimationFrame(() => modal.classList.add('is-visible'));
    $('.modal-close', modal).focus({ preventScroll: true });
  }
  function close() {
    if (!isOpen) return;
    isOpen = false; modal.classList.remove('is-visible'); document.body.classList.remove('modal-open');
    setTimeout(() => { if (!isOpen) modal.hidden = true; }, 320);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  modal.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); else trapFocus(modal, e); });
  $('.modal-close', modal).addEventListener('click', close);
  $('.modal-backdrop', modal).addEventListener('click', close);
  return { open, close, isOpen: () => isOpen };
}
