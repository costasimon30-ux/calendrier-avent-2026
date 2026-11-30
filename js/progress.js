/** Panneau de progression : compteur, barre décorée, messages évolutifs, compte à rebours. */
import { CONFIG, PROGRESS_MESSAGES, TITLES } from '../data/gifts.js';
import { getStatus, formatCountdown, longDate, now } from './date-utils.js';
import * as store from './storage.js';
import { $ } from './ui.js';

export function honorificTitle(count) {
  let t = null;
  for (const x of TITLES) if (count >= x.at) t = x.text;
  return t;
}
export function progressMessage(pct) {
  let m = PROGRESS_MESSAGES[0].text;
  for (const x of PROGRESS_MESSAGES) if (pct >= x.at) m = x.text;
  return m;
}

export function createProgress() {
  const el = {
    count: $('#progress-count'), bar: $('#progress-fill'), pct: $('#progress-pct'), msg: $('#progress-msg'),
    title: $('#progress-title'), next: $('#progress-next'), days: $('#progress-days'), track: $('#progress-track'),
    hero: $('#hero-countdown'), heroTime: $('#hero-time'), marks: [...document.querySelectorAll('.pmark')],
  };

  function renderStatic() {
    const n = store.openedCount(); const total = CONFIG.lastDay;
    const pct = Math.round((n / total) * 100);
    el.count.textContent = `${n} ${n > 1 ? 'surprises ouvertes' : 'surprise ouverte'} sur ${total}`;
    el.pct.textContent = `${pct} %`;
    el.bar.style.width = `${pct}%`;
    el.track.setAttribute('aria-valuenow', String(n));
    el.track.setAttribute('aria-valuetext', `${n} surprises sur ${total}`);
    el.msg.textContent = progressMessage(pct);
    const title = honorificTitle(n);
    el.title.hidden = !title;
    if (title) el.title.textContent = `👑 ${title}`;
    el.marks.forEach((m) => m.classList.toggle('lit', pct >= Number(m.dataset.at)));
  }

  /** Mise à jour à chaque seconde (compte à rebours). */
  function renderClock() {
    const status = getStatus();
    const ts = now();
    // Avant décembre : grand compte à rebours
    el.hero.hidden = status.phase !== 'before';
    if (status.phase === 'before') el.heroTime.textContent = formatCountdown(status.next.at - ts);

    if (status.next) {
      const left = formatCountdown(status.next.at - ts);
      el.next.textContent = status.phase === 'before'
        ? `Première surprise le ${longDate(1)} à minuit`
        : `Prochaine surprise (${longDate(status.next.day)}) dans ${left}`;
    } else {
      el.next.textContent = 'Toutes les surprises sont disponibles ✨';
    }
    const n = status.daysToChristmasEve;
    if (status.phase === 'after') el.days.textContent = 'Joyeux Noël ! 🎄';
    else if (n === 0) el.days.textContent = 'C\'est le grand jour : le grand final t\'attend ! 👑';
    else if (n === 1) el.days.textContent = 'Demain, c\'est le grand final !';
    else el.days.textContent = `Plus que ${n} jours avant le réveillon`;
    return status;
  }

  return { renderStatic, renderClock };
}
