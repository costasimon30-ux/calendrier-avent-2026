// Tests de bout en bout (Playwright). Prérequis : serveur sur BASE (défaut http://localhost:8080)
// Usage : NODE_PATH=$(npm root -g) node tests/e2e.cjs
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const BASE = process.env.BASE || 'http://localhost:8080';
const SEEN = { v: 1, introSeen: true };

let failures = 0;
async function check(name, fn) {
  try { await fn(); console.log('  ✓', name); } catch (e) { failures++; console.log('  ✗', name, '\n     ', e.message); }
}

async function newPage(browser, { iso, state, size = { width: 390, height: 844 }, noStorage = false }) {
  const ctx = await browser.newContext({ viewport: size, locale: 'fr-FR', timezoneId: 'Europe/Paris', hasTouch: size.width < 600, isMobile: size.width < 600 });
  const page = await ctx.newPage();
  page.errors = [];
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) page.errors.push(m.text()); });
  page.on('pageerror', (e) => page.errors.push('PAGEERROR ' + e.message));
  if (noStorage) await page.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('denied'); } }); });
  else if (state) await page.addInitScript((s) => { if (!localStorage.getItem('avent2026:real')) localStorage.setItem('avent2026:real', JSON.stringify(s)); }, state);
  await page.clock.install({ time: new Date(iso) });
  await page.goto(BASE + '/index.html');
  await page.clock.runFor(1500);
  return page;
}
const cls = (page, day) => page.getAttribute(`.door[data-day="${day}"]`, 'class');

(async () => {
  const browser = await chromium.launch();

  await check('avant le 1er décembre : 24 cases verrouillées + compte à rebours', async () => {
    const p = await newPage(browser, { iso: '2026-11-30T10:00:00+01:00', state: SEEN });
    assert.equal(await p.locator('.door').count(), 24);
    assert.equal(await p.locator('.door.is-locked').count(), 24);
    assert.equal(await p.isVisible('#hero-countdown'), true);
    assert.match(await p.textContent('#hero-time'), /^\d\d:\d\d:\d\d$/);
    assert.deepEqual(p.errors, []);
  });

  await check('minuit Paris : la case 1 se débloque en direct', async () => {
    const p = await newPage(browser, { iso: '2026-11-30T23:59:55+01:00', state: SEEN });
    assert.match(await cls(p, 1), /is-locked/);
    await p.clock.runFor(6000);
    assert.match(await cls(p, 1), /is-available/);
    assert.equal(await p.isVisible('#hero-countdown'), false);
  });

  await check('case future : message drôle, rien ne s\'ouvre ; noms futurs absents du DOM', async () => {
    const p = await newPage(browser, { iso: '2026-12-05T10:00:00+01:00', state: SEEN });
    await p.$eval('.door[data-day="9"]', (el) => el.click()); // tap sur une case verrouillée
    assert.equal(await p.isVisible('#gift-modal'), false);
    assert.ok((await p.textContent('#toast')).length > 5);
    const html = await p.content();
    for (const n of ['Monster Munch', 'Stylo Stitch', 'Nutella', 'Grand Pringles', 'Coca-Cola']) assert.ok(!html.includes(n), n);
    assert.match(await cls(p, 4), /is-available/);
    assert.match(await cls(p, 6), /is-locked/);
  });

  await check('ouverture, persistance après rechargement, message + numéro physique', async () => {
    const p = await newPage(browser, { iso: '2026-12-05T10:00:00+01:00', state: SEEN });
    await p.click('.door[data-day="5"]');
    await p.clock.runFor(7000);
    await p.waitForSelector('#reveal:not([hidden])');
    assert.match(await p.textContent('#reveal'), /Bret's Carbonara/);
    assert.match(await p.textContent('#reveal'), /numéro 5/);
    assert.match(await p.textContent('.reveal-kicker'), /5 décembre/i);
    await p.click('#reveal-primary');
    await p.reload(); await p.clock.runFor(1500);
    assert.match(await cls(p, 5), /is-opened/);
    assert.match(await p.textContent('#progress-count'), /1 surprise ouverte sur 24/);
    // case déjà ouverte : affichage direct, sans rejouer la séquence
    await p.click('.door[data-day="5"]');
    assert.equal(await p.isHidden('#stage'), true);
    assert.equal(await p.isVisible('#reveal'), true);
    assert.deepEqual(p.errors, []);
  });

  await check('après le 24 (et en 2027) : tout est accessible', async () => {
    for (const iso of ['2026-12-27T10:00:00+01:00', '2027-06-01T10:00:00+02:00']) {
      const p = await newPage(browser, { iso, state: SEEN });
      assert.equal(await p.locator('.door.is-locked').count(), 0, iso);
    }
  });

  await check('finale : 24 cadeaux ouverts → bandeau + message final', async () => {
    const opened = {}; for (let i = 1; i <= 24; i++) opened[i] = 1;
    const p = await newPage(browser, { iso: '2026-12-26T10:00:00+01:00', state: { ...SEEN, opened } });
    assert.equal(await p.isVisible('#finale-banner'), true);
    assert.match(await p.textContent('#progress-msg'), /Mission croustillante accomplie/);
    assert.match(await p.textContent('#progress-title'), /Reine des chips/);
    await p.click('#btn-letter');
    assert.match(await p.textContent('#letter'), /Je t'aime/);
    await p.keyboard.press('Escape');
    await p.click('#btn-archive-2');
    assert.equal(await p.locator('.archive-item').count(), 24);
  });

  await check('LocalStorage indisponible : fonctionne sans erreur JS', async () => {
    const p = await newPage(browser, { iso: '2026-12-05T10:00:00+01:00', noStorage: true });
    await p.click('#intro-start');
    await p.click('.door[data-day="2"]'); await p.clock.runFor(7000);
    assert.match(await p.textContent('#reveal'), /Oasis Tropical/);
    assert.equal(await p.isVisible('#storage-warning'), true);
    assert.deepEqual(p.errors, []);
  });

  await check('données corrompues : retour à un état sain', async () => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.addInitScript(() => localStorage.setItem('avent2026:real', '{{{pas du json'));
    await p.goto(BASE + '/index.html');
    assert.equal(await p.isVisible('#intro'), true);
    assert.deepEqual(errs, []);
  });

  await check('intro affichée à la 1re visite seulement', async () => {
    const p = await newPage(browser, { iso: '2026-12-05T10:00:00+01:00' });
    assert.equal(await p.isVisible('#intro'), true);
    await p.click('#intro-start'); await p.clock.runFor(1000);
    await p.reload(); await p.clock.runFor(1500);
    assert.equal(await p.isVisible('#intro'), false);
  });

  await check('aucun débordement horizontal (320 → 1280 px)', async () => {
    for (const width of [320, 375, 390, 430, 768, 1024, 1280]) {
      const p = await newPage(browser, { iso: '2026-12-05T10:00:00+01:00', state: SEEN, size: { width, height: 800 } });
      const over = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      assert.ok(over <= 0, `${width}px : débordement ${over}px`);
    }
  });

  await check('prefers-reduced-motion : ouverture directe, sans erreur', async () => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.addInitScript((s) => localStorage.setItem('avent2026:real', JSON.stringify(s)), SEEN);
    await p.clock.install({ time: new Date('2026-12-05T10:00:00+01:00') });
    await p.goto(BASE + '/index.html'); await p.clock.runFor(1000);
    await p.click('.door[data-day="1"]');
    assert.equal(await p.isVisible('#reveal'), true);
    assert.deepEqual(errs, []);
  });

  await check('navigation clavier : Entrée ouvre une case, Échap ferme', async () => {
    const p = await newPage(browser, { iso: '2026-12-05T10:00:00+01:00', state: { ...SEEN, opened: { 1: 1 } } });
    await p.focus('.door[data-day="1"]'); await p.keyboard.press('Enter');
    assert.equal(await p.isVisible('#reveal'), true);
    await p.keyboard.press('Escape'); await p.clock.runFor(500);
    assert.equal(await p.isHidden('#gift-modal'), true);
  });

  await check('production : pas d\'outils de test (dev.js non chargé sans ?dev=1)', async () => {
    const p = await newPage(browser, { iso: '2026-12-05T10:00:00+01:00', state: SEEN });
    assert.equal(await p.locator('#devp').count(), 0);
  });

  if (process.env.DEV_TESTS !== '0') {
    await check('mode test (localhost ?dev=1) : panneau + progression de test séparée', async () => {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
      const p = await ctx.newPage(); const errs = [];
      p.on('pageerror', (e) => errs.push(e.message));
      await p.addInitScript(() => localStorage.setItem('avent2026:test', JSON.stringify({ v: 1, introSeen: true })));
      await p.goto(BASE + '/index.html?dev=1');
      await p.waitForSelector('#devp');
      await p.click('#devp > button'); await p.click('#dv-unlock');
      assert.equal(await p.locator('.door.is-locked').count(), 0);
      await p.click('#dv-all');
      assert.match(await p.textContent('#progress-count'), /24 surprises/);
      const real = await p.evaluate(() => localStorage.getItem('avent2026:real'));
      assert.equal(real, null, 'la progression réelle ne doit pas être touchée');
      await p.click('#dv-check');
      await p.waitForFunction(() => document.querySelector('#dv-out').textContent.length > 0);
      assert.match(await p.textContent('#dv-out'), /24 cadeaux/);
      await p.click('#dv-reset');
      assert.match(await p.textContent('#progress-count'), /0 surprise/);
      assert.deepEqual(errs, []);
    });
  }

  await browser.close();
  console.log(failures ? `\n${failures} test(s) en échec` : '\nTous les tests e2e passent ✅');
  process.exit(failures ? 1 : 0);
})();
