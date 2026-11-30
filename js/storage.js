/**
 * Sauvegarde de la progression (LocalStorage) — robuste :
 *  - LocalStorage indisponible (navigation privée, blocage) → repli en mémoire
 *  - données absentes, corrompues ou falsifiées → état par défaut
 * La progression « réelle » et celle de « test » vivent dans deux clés séparées.
 */
import { CONFIG } from '../data/gifts.js';

const BASE_KEY = 'avent2026';
let namespace = 'real';
let memory = null;      // repli si LocalStorage est inutilisable
let persistent = true;

export const defaultState = () => ({
  v: 1,
  opened: {},            // { "5": timestamp d'ouverture }
  introSeen: false,
  settings: { snow: true, sound: false },
  eggs: {},              // petits drapeaux d'easter eggs
});

const keyName = () => `${BASE_KEY}:${namespace}`;

function rawGet() {
  try { return window.localStorage.getItem(keyName()); } catch { persistent = false; return null; }
}
function rawSet(value) {
  try { window.localStorage.setItem(keyName(), value); return true; } catch { persistent = false; return false; }
}
function rawRemove() {
  try { window.localStorage.removeItem(keyName()); } catch { persistent = false; }
}

/** Nettoie un objet quelconque pour en faire un état valide. */
export function sanitize(input) {
  const s = defaultState();
  if (!input || typeof input !== 'object' || Array.isArray(input)) return s;
  if (input.opened && typeof input.opened === 'object' && !Array.isArray(input.opened)) {
    for (const [k, v] of Object.entries(input.opened)) {
      const day = Number(k);
      if (Number.isInteger(day) && day >= 1 && day <= CONFIG.lastDay) {
        s.opened[day] = Number.isFinite(Number(v)) ? Number(v) : 0;
      }
    }
  }
  s.introSeen = input.introSeen === true;
  if (input.settings && typeof input.settings === 'object') {
    s.settings.snow = input.settings.snow !== false;
    s.settings.sound = input.settings.sound === true;
  }
  if (input.eggs && typeof input.eggs === 'object' && !Array.isArray(input.eggs)) {
    for (const [k, v] of Object.entries(input.eggs)) if (typeof k === 'string' && k.length < 40) s.eggs[k] = v === true || Number.isFinite(v) ? v : true;
  }
  return s;
}

let state = null;

export function load() {
  const txt = rawGet();
  if (txt == null) {
    state = memory ? sanitize(memory) : defaultState();
    return state;
  }
  try { state = sanitize(JSON.parse(txt)); } catch { state = defaultState(); rawRemove(); }
  return state;
}

function save() {
  const json = JSON.stringify(state);
  memory = JSON.parse(json);
  rawSet(json);
}

export function get() { return state || load(); }
export function isPersistent() { return persistent; }

/** Change d'espace de stockage (outils de test) et recharge. */
export function useNamespace(ns) { namespace = ns === 'test' ? 'test' : 'real'; memory = null; return load(); }
export function currentNamespace() { return namespace; }

export function isOpened(day) { return Object.hasOwn(get().opened, day); }
export function openedCount() { return Object.keys(get().opened).length; }
export function openedDays() { return Object.keys(get().opened).map(Number).sort((a, b) => a - b); }

export function markOpened(day) {
  const s = get();
  if (!Object.hasOwn(s.opened, day)) { s.opened[day] = Date.now(); save(); }
}
export function setIntroSeen(v = true) { get().introSeen = v; save(); }
export function setSetting(name, value) { get().settings[name] = value; save(); }
export function setEgg(name, value = true) { get().eggs[name] = value; save(); }
export function reset() { state = defaultState(); memory = null; rawRemove(); return state; }
