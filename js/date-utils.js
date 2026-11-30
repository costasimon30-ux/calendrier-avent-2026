/**
 * Gestion des dates — tout est calculé en Europe/Paris, quel que soit le
 * fuseau de l'appareil. Calendrier valable uniquement pour décembre 2026.
 */
import { CONFIG } from '../data/gifts.js';

const TZ = CONFIG.timezone;
const dtf = new Intl.DateTimeFormat('en-GB', {
  timeZone: TZ, hourCycle: 'h23',
  year: 'numeric', month: 'numeric', day: 'numeric',
  hour: 'numeric', minute: 'numeric', second: 'numeric',
});

let clock = () => Date.now();

/** Remplace l'horloge (outils de test uniquement). Sans argument : horloge réelle. */
export function setClock(fn) { clock = typeof fn === 'function' ? fn : () => Date.now(); }
export function now() { return clock(); }

/** Composantes de date/heure à Paris pour un timestamp donné. */
export function parisParts(ts = now()) {
  const o = {};
  for (const p of dtf.formatToParts(new Date(ts))) if (p.type !== 'literal') o[p.type] = Number(p.value);
  return { y: o.year, m: o.month, d: o.day, h: o.hour, min: o.minute, s: o.second };
}

/** Timestamp UTC du minuit parisien d'une date donnée (gère l'heure d'été/hiver). */
export function parisMidnight(y, m, d) {
  let guess = Date.UTC(y, m - 1, d, 0, 0, 0);
  for (let i = 0; i < 3; i++) {
    const p = parisParts(guess);
    const asUtc = Date.UTC(p.y, p.m - 1, p.d, p.h, p.min, p.s);
    guess += Date.UTC(y, m - 1, d, 0, 0, 0) - asUtc;
  }
  return guess;
}

/**
 * État du calendrier à l'instant `ts`.
 * - phase : 'before' (avant le 1er déc.), 'during', 'after' (après le 24)
 * - unlockedUpTo : dernier jour accessible (0 → 24)
 * - next : { day, at } prochaine ouverture, ou null
 * - daysToChristmasEve : jours restants avant le 24 (0 si passé)
 */
export function getStatus(ts = now()) {
  const { y, m, d } = parisParts(ts);
  const { year, month, lastDay } = CONFIG;
  const key = y * 10000 + m * 100 + d;
  const first = year * 10000 + month * 100 + 1;
  const last = year * 10000 + month * 100 + lastDay;
  let phase; let unlockedUpTo;
  if (key < first) { phase = 'before'; unlockedUpTo = 0; }
  else if (key > last) { phase = 'after'; unlockedUpTo = lastDay; }
  else { phase = 'during'; unlockedUpTo = d; }

  let next = null;
  if (unlockedUpTo < lastDay) {
    const day = unlockedUpTo + 1;
    next = { day, at: parisMidnight(year, month, day) };
  }
  const today = Date.UTC(y, m - 1, d);
  const target = Date.UTC(year, month - 1, lastDay);
  const daysToChristmasEve = Math.max(0, Math.round((target - today) / 86400000));
  return { phase, unlockedUpTo, next, daysToChristmasEve, parts: { y, m, d } };
}

export function isUnlocked(day, ts = now()) {
  return day >= 1 && day <= CONFIG.lastDay && day <= getStatus(ts).unlockedUpTo;
}

/** Découpe une durée en ms en jours/heures/minutes/secondes. */
export function splitDuration(ms) {
  const t = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(t / 86400), h: Math.floor((t % 86400) / 3600), m: Math.floor((t % 3600) / 60), s: t % 60 };
}

const pad = (n) => String(n).padStart(2, '0');

/** « 2 j 05:09:03 » ou « 05:09:03 ». */
export function formatCountdown(ms) {
  const { d, h, m, s } = splitDuration(ms);
  return `${d > 0 ? `${d} j ` : ''}${pad(h)}:${pad(m)}:${pad(s)}`;
}

const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
export function monthName(m) { return MONTHS[m - 1]; }
export function longDate(day) { return `${day === 1 ? '1er' : day} ${monthName(CONFIG.month)}`; }
