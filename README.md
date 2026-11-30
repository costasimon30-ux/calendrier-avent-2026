# 🎄 Calendrier de l'Avent 2026 — « 24 jours de gourmandises »

Calendrier interactif en **HTML / CSS / JavaScript vanilla** (aucun framework, aucun backend, aucune dépendance
d'exécution, aucune ressource distante : polices et illustrations sont auto-hébergées / dessinées en SVG).

## Fonctionnement

- 24 cadeaux emballés, du 1er au 24 décembre **2026**, dates calculées en **Europe/Paris** (déverrouillage à minuit).
- Avant le 1er : compte à rebours. Après le 24 (et en 2027+) : tout reste accessible, rien n'est réinitialisé.
- Progression sauvegardée dans `localStorage` (repli en mémoire si indisponible ; données corrompues ignorées).
- Le verrouillage est purement ludique (côté client) : le code source reste lisible par qui sait l'ouvrir.
  Dans l'interface, aucun nom de cadeau futur n'est écrit dans la page.

## Structure

```
index.html              page unique
css/main.css            mise en page, composants, direction artistique
css/animations.css      keyframes et séquences d'animation (+ prefers-reduced-motion)
css/responsive.css      mobile d'abord → tablette → ordinateur
data/gifts.js           ★ TOUTES les données : cadeaux, messages, textes, titres
js/app.js               assemblage
js/calendar.js          grille et états des cases (verrouillée / disponible / ouverte)
js/animations.js        ouverture des cadeaux, révélation, message final
js/effects.js           neige, pluie de chips, confettis (canvas)
js/illustrations.js     cadeaux SVG et illustrations de produits de secours
js/date-utils.js        dates Europe/Paris, déverrouillage, compte à rebours
js/storage.js           LocalStorage robuste, progression réelle / test séparées
js/progress.js          compteur, barre, messages, titres honorifiques
js/decor.js             guirlande lumineuse, branches de sapin
js/easter-eggs.js       petites surprises cachées
js/audio.js             musique d'ambiance générée (désactivée par défaut)
js/archive.js           « Mes surprises »
dev/dev-tools.js        outils de test (JAMAIS déployés)
scripts/                build.mjs, icons.mjs
tests/                  unit.test.mjs (Node) + e2e.cjs (Playwright)
assets/                 fonts, icons, images/products, audio
manifest.webmanifest, robots.txt, _headers, wrangler.jsonc
```

## Modifier les cadeaux

Tout est dans **`data/gifts.js`** : nom (`name`), message, emoji, image, couleurs de l'illustration. Corriger un
parfum = modifier une ligne, sans toucher au code. Les textes d'intro, du message final, les messages
humoristiques, les titres et les messages de progression y sont aussi.

### Ajouter tes photos
Dépose-les dans `assets/images/products/` (voir le README de ce dossier pour les noms), puis mets
`usePhotos: true` dans `data/gifts.js`. Photo manquante ⇒ l'illustration SVG s'affiche à la place.

## Développer / tester

```bash
npm run dev            # serveur local : http://localhost:8080
npm test               # tests unitaires (dates, minuit Paris, stockage, 24 cadeaux)
npm run test:e2e       # tests navigateur (Playwright installé globalement)
```

**Mode test** : ouvrir `http://localhost:8080/?dev=1` (uniquement sur localhost). Un bouton 🛠 permet de simuler
n'importe quelle date, tout déverrouiller, ouvrir/rejouer n'importe quelle case (dont la finale du 24), vérifier les
données et les images, et réinitialiser. Il utilise une **progression de test séparée** (`avent2026:test`).
Le build de production supprime `dev/` et le code qui le charge.

## Déploiement Cloudflare

Le site est statique. Le build produit `dist/` sans les outils de test.

**Cloudflare Pages (recommandé)** — connecter le dépôt GitHub puis :
- Build command : `node scripts/build.mjs`
- Build output directory : `dist`
- (facultatif) variable `SITE_URL` = URL finale, pour l'URL absolue de l'image Open Graph (sinon `CF_PAGES_URL` est utilisée)

**Workers Static Assets** : `npm run deploy` (nécessite `npx wrangler login`), config dans `wrangler.jsonc`.

`_headers` ajoute `X-Robots-Tag: noindex`, une CSP stricte et des en-têtes de sécurité ; `robots.txt` interdit l'indexation.

### QR code (une fois l'URL connue)
```bash
npx qrcode -o qr-calendrier.png -w 600 "https://TON-URL.pages.dev"
```

## Easter eggs (à garder secrets 🤫)
Bonhomme de neige (touche-le ; 7 fois d'affilée = pluie de chips), 5 touches sur le titre, Père Noël qui passe de
temps en temps, 3 touches sur le 💙 du pied de page, cadeau n°23 (Stitch), titres : Duchesse des chips (6 cadeaux),
Impératrice du croustillant (14), Reine des chips (24).
