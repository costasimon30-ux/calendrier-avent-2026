// Build statique : copie le site dans dist/ SANS les outils de test.
//  - dossier dev/, scripts/, tests/ exclus
//  - bloc « DEV:START … DEV:END » retiré de js/app.js
//  - __SITE_URL__ remplacé par SITE_URL (ou CF_PAGES_URL) pour les métadonnées Open Graph
// Usage : node scripts/build.mjs
import { cpSync, rmSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

for (const item of ['index.html', 'manifest.webmanifest', 'robots.txt', '_headers', 'css', 'js', 'data', 'assets']) {
  cpSync(join(root, item), join(dist, item), { recursive: true });
}

// Retire le code de test de app.js
const appPath = join(dist, 'js/app.js');
const app = readFileSync(appPath, 'utf8');
const stripped = app.replace(/\/\* DEV:START \*\/[\s\S]*?\/\* DEV:END \*\//, '');
if (stripped === app) throw new Error('Bloc DEV introuvable dans app.js');
writeFileSync(appPath, stripped);

// Open Graph : URL absolue si connue
const site = (process.env.SITE_URL || process.env.CF_PAGES_URL || '').replace(/\/$/, '');
const idx = join(dist, 'index.html');
writeFileSync(idx, readFileSync(idx, 'utf8').replaceAll('__SITE_URL__', site));

// Contrôle final : rien de « dev » ne doit rester
const leak = readFileSync(appPath, 'utf8').includes('dev-tools');
if (leak) throw new Error('Des références aux outils de test subsistent dans dist/');
console.log(`dist/ prêt (${site || 'URL relative pour og:image'}).`);
