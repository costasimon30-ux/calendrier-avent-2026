/**
 * ============================================================
 *  DONNÉES DU CALENDRIER — seul fichier à modifier pour corriger
 *  un nom de produit, un message, un emoji ou une image.
 * ============================================================
 *
 *  - `day`      : jour de décembre ET numéro du cadeau physique (1 → 24).
 *  - `name`     : nom affiché à l'ouverture (modifiable librement).
 *  - `category` : clé de CATEGORIES ci-dessous.
 *  - `message`  : petit mot personnalisé.
 *  - `emoji`    : emoji affiché sur la case ouverte / fallback d'image.
 *  - `image`    : photo du produit (voir assets/images/products/README.md).
 *  - `art`      : paramètres de l'illustration vectorielle de secours
 *                 (forme `kind`, couleurs, petit libellé).
 *  - `anim`     : paramètres d'animation (style de confettis, couleur de halo).
 *
 *  Les photos ne sont chargées que si CONFIG.usePhotos vaut true.
 *  Tant que ce n'est pas le cas, l'illustration vectorielle est utilisée
 *  (aucune requête vers une image absente, donc aucune erreur 404).
 */

export const CONFIG = {
  year: 2026,
  month: 12,
  lastDay: 24,
  timezone: 'Europe/Paris',
  /** Passer à true une fois les photos déposées dans assets/images/products/ */
  usePhotos: false,
  /** Titre de la personne, utilisé dans quelques textes. */
  shareTitle: '24 jours de gourmandises',
};

export const CATEGORIES = {
  chips: { label: 'Chips', emoji: '🥔' },
  nachos: { label: 'Nachos', emoji: '🧀' },
  boisson: { label: 'Boisson', emoji: '🥤' },
  apero: { label: 'Apéro', emoji: '🥖' },
  sucre: { label: 'Douceur', emoji: '🍫' },
  surprise: { label: 'Surprise', emoji: '💙' },
  finale: { label: 'Grand final', emoji: '👑' },
};

const P = 'assets/images/products/';

export const GIFTS = [
  {
    id: 'gift-01', day: 1, name: 'Mini Pringles Original', category: 'chips', emoji: '🥔',
    message: 'On commence avec un classique. Une valeur sûre, comme toi et moi. ❤️',
    image: P + 'pringles-original.webp',
    art: { kind: 'tube', color: '#C8102E', accent: '#F4D35E', label: 'Original' },
    anim: { confetti: 'classic' },
  },
  {
    id: 'gift-02', day: 2, name: 'Oasis Tropical', category: 'boisson', emoji: '🥤',
    message: 'Une petite escapade tropicale au milieu de l\'hiver !',
    image: P + 'oasis-tropical.webp',
    art: { kind: 'bottle', color: '#F59E0B', accent: '#16A34A', label: 'Tropical' },
    anim: { confetti: 'classic' },
  },
  {
    id: 'gift-03', day: 3, name: 'Mini Pringles Salt & Vinegar', category: 'chips', emoji: '🥔',
    message: 'Un peu de caractère aujourd\'hui. Ça te rappelle quelqu\'un ? 👀',
    image: P + 'pringles-salt-vinegar.webp',
    art: { kind: 'tube', color: '#2E8B57', accent: '#E8F5E9', label: 'Salt & Vinegar' },
    anim: { confetti: 'classic' },
  },
  {
    id: 'gift-04', day: 4, name: 'Mini Bâton de Berger Emmental', category: 'apero', emoji: '🧀',
    message: 'Parce qu\'il n\'y a pas que les chips dans la vie… enfin, paraît-il.',
    image: P + 'baton-berger-emmental.webp',
    art: { kind: 'stick', color: '#E9B949', accent: '#8F2436', label: 'Emmental' },
    anim: { confetti: 'classic' },
  },
  {
    id: 'gift-05', day: 5, name: 'Bret\'s Carbonara', category: 'chips', emoji: '🥔',
    message: 'La carbonara, mais dans une version beaucoup plus croustillante !',
    image: P + 'brets-carbonara.webp',
    art: { kind: 'bag', color: '#D9A441', accent: '#7A1F2B', label: 'Carbonara' },
    anim: { confetti: 'classic' },
  },
  {
    id: 'gift-06', day: 6, name: 'Mini Pringles Texas BBQ', category: 'chips', emoji: '🥔',
    message: 'Direction le Texas, sans quitter le canapé.',
    image: P + 'pringles-texas-bbq.webp',
    art: { kind: 'tube', color: '#7B2D1A', accent: '#F59E0B', label: 'Texas BBQ' },
    anim: { confetti: 'classic' },
  },
  {
    id: 'gift-07', day: 7, name: 'Coca-Cola Lemon', category: 'boisson', emoji: '🍋',
    message: 'Une petite dose de fraîcheur pour accompagner tes gourmandises.',
    image: P + 'coca-cola-lemon.webp',
    art: { kind: 'can', color: '#E11D2E', accent: '#FDE047', label: 'Lemon' },
    anim: { confetti: 'classic' },
  },
  {
    id: 'gift-08', day: 8, name: 'Monster Munch Spicy BBQ', category: 'chips', emoji: '👹',
    message: 'Attention, les petits monstres ont décidé de mettre le feu ! 🔥',
    image: P + 'monster-munch-spicy-bbq.webp',
    art: { kind: 'bag', color: '#B3261E', accent: '#FDBA3B', label: 'Spicy BBQ' },
    anim: { confetti: 'fire' },
  },
  {
    id: 'gift-09', day: 9, name: 'Mini Pringles Sour Cream & Onion', category: 'chips', emoji: '🥔',
    message: 'Une saveur incontournable pour une véritable experte en chips.',
    image: P + 'pringles-sour-cream-onion.webp',
    art: { kind: 'tube', color: '#4C9A2A', accent: '#FFFBEB', label: 'Sour Cream' },
    anim: { confetti: 'classic' },
  },
  {
    id: 'gift-10', day: 10, name: 'Nutella & Go!', category: 'sucre', emoji: '🍫',
    message: 'Une petite parenthèse sucrée dans cet océan de sel.',
    image: P + 'nutella-and-go.webp',
    art: { kind: 'pot', color: '#6B3E26', accent: '#E11D2E', label: 'Nutella' },
    anim: { confetti: 'classic' },
  },
  {
    id: 'gift-11', day: 11, name: 'Mini Pringles Original', category: 'chips', emoji: '🥔',
    message: 'Les classiques méritent toujours une deuxième chance.',
    image: P + 'pringles-original.webp',
    art: { kind: 'tube', color: '#C8102E', accent: '#F4D35E', label: 'Original' },
    anim: { confetti: 'classic' },
  },
  {
    id: 'gift-12', day: 12, name: 'Vico Street Food Nachos Cheddar', category: 'nachos', emoji: '🧀',
    message: 'Aujourd\'hui, on sort l\'artillerie lourde du fromage ! 🧀',
    image: P + 'vico-nachos-cheddar.webp',
    art: { kind: 'bag', color: '#F28C28', accent: '#FFF1C2', label: 'Nachos' },
    anim: { confetti: 'classic' },
  },
  {
    id: 'gift-13', day: 13, name: 'Oasis Fruits rouges', category: 'boisson', emoji: '🍓',
    message: 'Petite pause fruitée bien méritée.',
    image: P + 'oasis-fruits-rouges.webp',
    art: { kind: 'bottle', color: '#C2185B', accent: '#FCE4EC', label: 'Fruits rouges' },
    anim: { confetti: 'classic' },
  },
  {
    id: 'gift-14', day: 14, name: 'Mini Pringles Salt & Vinegar', category: 'chips', emoji: '🥔',
    message: 'Une deuxième attaque vinaigrée !',
    image: P + 'pringles-salt-vinegar.webp',
    art: { kind: 'tube', color: '#2E8B57', accent: '#E8F5E9', label: 'Salt & Vinegar' },
    anim: { confetti: 'classic' },
  },
  {
    id: 'gift-15', day: 15, name: 'Monster Munch Crème & Oignon', category: 'chips', emoji: '👹',
    message: 'Les petits monstres sont de retour, mais beaucoup plus doux.',
    image: P + 'monster-munch-creme-oignon.webp',
    art: { kind: 'bag', color: '#3F8F4A', accent: '#F7F3D6', label: 'Crème & Oignon' },
    anim: { confetti: 'classic' },
  },
  {
    id: 'gift-16', day: 16, name: 'Coca-Cola sans sucres', category: 'boisson', emoji: '🥤',
    message: 'Une petite boisson pour reprendre des forces avant la suite.',
    image: P + 'coca-cola-sans-sucres.webp',
    art: { kind: 'can', color: '#2B2B2B', accent: '#E11D2E', label: 'Sans sucres' },
    anim: { confetti: 'classic' },
  },
  {
    id: 'gift-17', day: 17, name: 'Mini Pringles Texas BBQ', category: 'chips', emoji: '🥔',
    message: 'Le retour du barbecue !',
    image: P + 'pringles-texas-bbq.webp',
    art: { kind: 'tube', color: '#7B2D1A', accent: '#F59E0B', label: 'Texas BBQ' },
    anim: { confetti: 'fire' },
  },
  {
    id: 'gift-18', day: 18, name: 'Mini Bâton de Berger Noix de jambon', category: 'apero', emoji: '🥓',
    message: 'Une petite surprise pour changer du royaume des chips.',
    image: P + 'baton-berger-noix-jambon.webp',
    art: { kind: 'stick', color: '#D9798B', accent: '#5B2333', label: 'Jambon' },
    anim: { confetti: 'classic' },
  },
  {
    id: 'gift-19', day: 19, name: 'Bret\'s Miel Moutarde', category: 'chips', emoji: '🍯',
    message: 'Un mélange doux et piquant. Presque aussi irrésistible que toi. ❤️',
    image: P + 'brets-miel-moutarde.webp',
    art: { kind: 'bag', color: '#E3A818', accent: '#6B4E0A', label: 'Miel Moutarde' },
    anim: { confetti: 'hearts' },
  },
  {
    id: 'gift-20', day: 20, name: 'Coca-Cola Cherry', category: 'boisson', emoji: '🍒',
    message: 'Une petite touche de cerise pour ce dimanche.',
    image: P + 'coca-cola-cherry.webp',
    art: { kind: 'can', color: '#8B0A1E', accent: '#FF8FA3', label: 'Cherry' },
    anim: { confetti: 'classic' },
  },
  {
    id: 'gift-21', day: 21, name: 'Mini Pringles Sour Cream & Onion', category: 'chips', emoji: '🥔',
    message: 'La dernière ligne droite commence !',
    image: P + 'pringles-sour-cream-onion.webp',
    art: { kind: 'tube', color: '#4C9A2A', accent: '#FFFBEB', label: 'Sour Cream' },
    anim: { confetti: 'classic' },
  },
  {
    id: 'gift-22', day: 22, name: 'Menguy\'s Cracky\'s Crème & Oignon', category: 'chips', emoji: '🥔',
    message: 'Un gros paquet pour les derniers jours avant Noël.',
    image: P + 'menguys-crackys-creme-oignon.webp',
    art: { kind: 'bag', color: '#2F7D6B', accent: '#F7F3D6', label: 'Cracky\'s' },
    anim: { confetti: 'classic' },
  },
  {
    id: 'gift-23', day: 23, name: 'Stylo Stitch', category: 'surprise', emoji: '💙',
    message: 'Surprise ! Celle-ci ne se mange pas. Ohana ! 💙',
    image: P + 'stylo-stitch.webp',
    art: { kind: 'pen', color: '#3B82F6', accent: '#F9A8D4', label: 'Stitch' },
    anim: { confetti: 'stitch' },
  },
  {
    id: 'gift-24', day: 24, name: 'Grand Pringles Cheese & Onion', category: 'finale', emoji: '👑',
    message: 'Le grand final pour la reine incontestée des chips ! Je t\'aime. ❤️',
    image: P + 'pringles-grand-cheese-onion.webp',
    art: { kind: 'tube', color: '#D4A017', accent: '#FFF8EE', label: 'Cheese & Onion', big: true },
    anim: { confetti: 'finale' },
  },
];

/** Message de la finale du 24 décembre. */
export const FINAL_MESSAGE = [
  'Et voilà, 24 jours de petites surprises, de gourmandises et de croustillant !',
  'J\'espère que ce calendrier t\'aura fait sourire chaque jour.',
  'J\'avais envie de créer quelque chose spécialement pour toi, plutôt que d\'acheter un calendrier classique.',
  'Joyeux Noël, mon amour.',
  'Je t\'aime. ❤️',
];

/** Texte de l'écran d'accueil. */
export const INTRO = {
  title: '24 jours de gourmandises',
  subtitle: 'Un jour, une surprise, rien que pour toi ❤️',
  lines: [
    'Parce qu\'un calendrier de l\'Avent rempli uniquement de chocolats, c\'était beaucoup trop classique pour toi…',
    'Cette année, j\'ai décidé de célébrer ton véritable amour : les chips !',
    'Chaque jour, une petite surprise t\'attend.',
    'Joyeux mois de décembre, mon amour. ❤️',
  ],
  button: 'Découvrir mon calendrier',
};

/** Messages humoristiques en cas de tentative prématurée. */
export const LOCKED_MESSAGES = [
  'Hop hop hop ! Chaque chose en son temps !',
  'Même les chips doivent attendre leur tour.',
  'Je te vois essayer de tricher… 👀',
  'Le Père Noël surveille cette case.',
  'Patience, ma reine : le croustillant se mérite !',
  'Cette case est en train de refroidir… enfin, de croustiller.',
  'Un paquet qui bouge, ce n\'est pas un paquet ouvert 🎁',
  'Les lutins ont verrouillé cette case. Sérieusement.',
];

/** Messages de progression (seuil en %, du plus bas au plus haut). */
export const PROGRESS_MESSAGES = [
  { at: 0, text: 'Les premières gourmandises t\'attendent… croque dedans !' },
  { at: 25, text: 'Le mois de décembre commence à devenir croustillant !' },
  { at: 50, text: 'La moitié du stock de gourmandises a officiellement disparu.' },
  { at: 75, text: 'Noël approche dangereusement…' },
  { at: 100, text: 'Mission croustillante accomplie !' },
];

/** Titres honorifiques (nombre de cadeaux ouverts requis). */
export const TITLES = [
  { at: 6, text: 'Duchesse des chips' },
  { at: 14, text: 'Impératrice du croustillant' },
  { at: 24, text: 'Reine des chips' },
];

/** Petites phrases drôles (bonhomme de neige, titre, etc.). */
export const FUNNY_MESSAGES = [
  'Info : les chips ne comptent pas dans les 5 fruits et légumes. Pourtant, ce sont des pommes de terre.',
  'Le bonhomme de neige confirme : tu es la meilleure experte en croustillant.',
  'Chut… ne dis pas au Père Noël que tu as déjà goûté.',
  'Rappel : on partage les chips. Théoriquement.',
  'Statistique officielle : 100 % des chips sont meilleures sur le canapé.',
  'Ce bonhomme de neige a froid, mais il a surtout envie de nachos.',
  'Tu sais que je ne compte pas les chips que tu manges, hein ? 😉',
  'Alerte croustillante : niveau de gourmandise critique !',
];
