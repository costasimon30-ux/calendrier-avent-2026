/**
 * Petites surprises cachées — volontairement rares et légères :
 *  - bonhomme de neige bavard (7 touches rapides → pluie de chips)
 *  - Père Noël qui traverse l'écran de temps en temps
 *  - titre cliquable (messages drôles, 5 touches → pluie de chips)
 *  - clin d'œil à Stitch (cœur bleu du pied de page)
 */
import { FUNNY_MESSAGES } from '../data/gifts.js';
import { prefersReducedMotion } from './effects.js';
import { toast } from './ui.js';

let lastIdx = -1;
function funny() {
  let i;
  do { i = Math.floor(Math.random() * FUNNY_MESSAGES.length); } while (i === lastIdx && FUNNY_MESSAGES.length > 1);
  lastIdx = i;
  return FUNNY_MESSAGES[i];
}

/** Compte N appuis rapprochés (fenêtre glissante). */
function multiTap(el, n, windowMs, onSingle, onMulti) {
  let times = [];
  el.addEventListener('click', () => {
    const t = Date.now();
    times = times.filter((x) => t - x < windowMs); times.push(t);
    if (times.length >= n) { times = []; onMulti(); } else onSingle(times.length);
  });
}

export function initEasterEggs({ snow, isBusy }) {
  let lastRain = 0;
  const rain = () => {
    if (Date.now() - lastRain < 20000) { toast('Les chips sont en train de se ramasser… patience ! 🥔'); return; }
    lastRain = Date.now();
    if (snow.chipRain(6500)) toast('Alerte : pluie de chips ! 🥔🥔🥔'); else toast('Pluie de chips ! (version sans mouvement 🥔)');
  };

  // Bonhomme de neige
  const snowman = document.getElementById('snowman');
  const bubble = document.getElementById('snowman-bubble');
  let bubbleTimer = 0;
  if (snowman) {
    multiTap(snowman, 7, 4500, () => {
      snowman.classList.remove('boing'); void snowman.offsetWidth; snowman.classList.add('boing');
      bubble.textContent = funny(); bubble.classList.add('show');
      clearTimeout(bubbleTimer); bubbleTimer = setTimeout(() => bubble.classList.remove('show'), 4200);
    }, () => { bubble.classList.remove('show'); rain(); });
  }

  // Titre
  const title = document.getElementById('app-title');
  if (title) multiTap(title, 5, 3000, () => { toast(funny()); }, rain);

  // Stitch
  const heart = document.getElementById('stitch-heart');
  if (heart) multiTap(heart, 3, 2500, () => {}, () => toast('« Ohana veut dire famille. Et famille, ça ne s\'oublie jamais. » 💙'));

  // Père Noël
  const santa = document.getElementById('santa');
  if (santa) {
    santa.addEventListener('click', () => { toast('Ho ho ho ! Je vérifie que personne ne triche… 🎅'); });
    const schedule = (min, max) => setTimeout(fly, (min + Math.random() * (max - min)) * 1000);
    const fly = () => {
      if (document.hidden || isBusy() || prefersReducedMotion()) { schedule(30, 60); return; }
      santa.classList.remove('fly'); void santa.offsetWidth;
      santa.style.setProperty('--top', `${14 + Math.random() * 22}vh`);
      santa.classList.add('fly');
      schedule(110, 220);
    };
    santa.addEventListener('animationend', () => santa.classList.remove('fly'));
    schedule(35, 70);
  }
}
