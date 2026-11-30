// Tests unitaires (Node >= 20, sans dépendance) : node --test tests/unit.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { GIFTS, CONFIG, TITLES, PROGRESS_MESSAGES } from '../data/gifts.js';
import { getStatus, parisMidnight, parisParts, formatCountdown, isUnlocked } from '../js/date-utils.js';

const at = (iso) => new Date(iso).getTime();

test('24 cadeaux, jours 1→24 uniques, champs complets', () => {
  assert.equal(GIFTS.length, 24);
  assert.deepEqual(GIFTS.map((g) => g.day), Array.from({ length: 24 }, (_, i) => i + 1));
  assert.equal(new Set(GIFTS.map((g) => g.id)).size, 24);
  for (const g of GIFTS) for (const k of ['id', 'name', 'category', 'message', 'emoji', 'image', 'art', 'anim']) assert.ok(g[k], `${g.day}.${k}`);
});

test('répartition exacte des cadeaux (liste définitive)', () => {
  const expected = {
    1: 'Mini Pringles Original', 2: 'Oasis Tropical', 3: 'Mini Pringles Salt & Vinegar', 4: 'Mini Bâton de Berger Emmental',
    5: 'Bret\'s Carbonara', 6: 'Mini Pringles Texas BBQ', 7: 'Coca-Cola Lemon', 8: 'Monster Munch Spicy BBQ',
    9: 'Mini Pringles Sour Cream & Onion', 10: 'Nutella & Go!', 11: 'Mini Pringles Original', 12: 'Vico Street Food Nachos Cheddar',
    13: 'Oasis Fruits rouges', 14: 'Mini Pringles Salt & Vinegar', 15: 'Monster Munch Crème & Oignon', 16: 'Coca-Cola sans sucres',
    17: 'Mini Pringles Texas BBQ', 18: 'Mini Bâton de Berger Noix de jambon', 19: 'Bret\'s Miel Moutarde', 20: 'Coca-Cola Cherry',
    21: 'Mini Pringles Sour Cream & Onion', 22: 'Menguy\'s Cracky\'s Crème & Oignon', 23: 'Stylo Stitch', 24: 'Grand Pringles Cheese & Onion',
  };
  for (const g of GIFTS) assert.equal(g.name, expected[g.day]);
});

test('produits identiques → même image', () => {
  const by = (d) => GIFTS.find((g) => g.day === d).image;
  assert.equal(by(1), by(11)); assert.equal(by(3), by(14)); assert.equal(by(6), by(17)); assert.equal(by(9), by(21));
});

test('avant le 1er décembre : tout verrouillé + compte à rebours', () => {
  const s = getStatus(at('2026-11-30T10:00:00+01:00'));
  assert.equal(s.phase, 'before'); assert.equal(s.unlockedUpTo, 0); assert.equal(s.next.day, 1);
  assert.equal(s.next.at, at('2026-12-01T00:00:00+01:00'));
});

test('déverrouillage à minuit Europe/Paris', () => {
  assert.equal(getStatus(at('2026-11-30T23:59:59+01:00')).unlockedUpTo, 0);
  assert.equal(getStatus(at('2026-12-01T00:00:00+01:00')).unlockedUpTo, 1);
  // 23:00 UTC le 30/11 = minuit à Paris
  assert.equal(getStatus(at('2026-11-30T23:00:00Z')).unlockedUpTo, 1);
  assert.equal(getStatus(at('2026-11-30T22:59:59Z')).unlockedUpTo, 0);
  assert.equal(getStatus(at('2026-12-05T10:00:00+01:00')).unlockedUpTo, 5);
  assert.equal(getStatus(at('2026-12-05T23:59:59+01:00')).unlockedUpTo, 5);
  assert.equal(getStatus(at('2026-12-06T00:00:00+01:00')).unlockedUpTo, 6);
});

test('journées passées accessibles, futures verrouillées', () => {
  const ts = at('2026-12-10T12:00:00+01:00');
  for (let d = 1; d <= 10; d++) assert.ok(isUnlocked(d, ts), `jour ${d}`);
  for (let d = 11; d <= 24; d++) assert.ok(!isUnlocked(d, ts), `jour ${d}`);
});

test('après le 24 : tout accessible, y compris en 2027', () => {
  for (const iso of ['2026-12-24T00:00:00+01:00', '2026-12-25T00:00:00+01:00', '2026-12-31T23:59:59+01:00', '2027-01-01T00:00:00+01:00', '2027-12-05T12:00:00+01:00']) {
    const s = getStatus(at(iso));
    assert.equal(s.unlockedUpTo, 24, iso); assert.equal(s.next, null, iso);
  }
  assert.equal(getStatus(at('2027-03-01T12:00:00+01:00')).phase, 'after');
});

test('parisMidnight correct (hiver +01:00)', () => {
  assert.equal(parisMidnight(2026, 12, 24), at('2026-12-24T00:00:00+01:00'));
  assert.deepEqual(parisParts(at('2026-12-24T00:00:00+01:00')), { y: 2026, m: 12, d: 24, h: 0, min: 0, s: 0 });
});

test('indépendant du fuseau de l\'appareil', () => {
  const before = process.env.TZ; process.env.TZ = 'America/Los_Angeles';
  assert.equal(getStatus(at('2026-12-01T00:00:00+01:00')).unlockedUpTo, 1);
  process.env.TZ = before;
});

test('formatCountdown', () => {
  assert.equal(formatCountdown(3661000), '01:01:01');
  assert.equal(formatCountdown(2 * 86400000 + 5000), '2 j 00:00:05');
  assert.equal(formatCountdown(-5), '00:00:00');
});

test('messages de progression et titres', () => {
  assert.deepEqual(PROGRESS_MESSAGES.map((m) => m.at), [0, 25, 50, 75, 100]);
  assert.equal(TITLES.at(-1).text, 'Reine des chips');
  assert.equal(CONFIG.timezone, 'Europe/Paris');
});

/* ---------------- stockage ---------------- */
function fakeWindow(initial = {}, broken = false) {
  const data = { ...initial };
  globalThis.window = {
    get localStorage() {
      if (broken) throw new Error('SecurityError');
      return { getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = String(v); }, removeItem: (k) => { delete data[k]; } };
    },
  };
  return data;
}

test('stockage : données corrompues → état par défaut', async () => {
  fakeWindow({ 'avent2026:real': '{pas du json' });
  const store = await import('../js/storage.js?t=1');
  store.useNamespace('real');
  assert.equal(store.openedCount(), 0);
});

test('stockage : valeurs falsifiées nettoyées', async () => {
  const store = await import('../js/storage.js?t=2');
  const s = store.sanitize({ opened: { 1: 5, 99: 1, abc: 1, '-3': 1, 24: 1 }, introSeen: 'oui', settings: { snow: 'x' } });
  assert.deepEqual(Object.keys(s.opened).sort(), ['1', '24']);
  assert.equal(s.introSeen, false);
  assert.equal(store.sanitize(null).settings.snow, true);
  assert.equal(store.sanitize([1, 2]).introSeen, false);
});

test('stockage : persistance + séparation test/réel', async () => {
  const data = fakeWindow();
  const store = await import('../js/storage.js?t=3');
  store.useNamespace('real'); store.markOpened(5); store.markOpened(5);
  assert.equal(store.openedCount(), 1);
  assert.ok(data['avent2026:real']);
  store.useNamespace('test');
  assert.equal(store.openedCount(), 0);
  store.markOpened(7);
  assert.ok(data['avent2026:test']);
  store.useNamespace('real');
  assert.deepEqual(store.openedDays(), [5]);
});

test('stockage : LocalStorage indisponible → repli mémoire sans erreur', async () => {
  fakeWindow({}, true);
  const store = await import('../js/storage.js?t=4');
  store.useNamespace('real');
  store.markOpened(3);
  assert.equal(store.isOpened(3), true);
  assert.equal(store.isPersistent(), false);
});
