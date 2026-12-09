/**
 * Line pictograms. Each product gets the icon of the first word of its name
 * that we recognise ("Jus d'orange" → drink), else the icon of its category.
 */
export type IconName =
  | 'apple'
  | 'amphora'
  | 'banana'
  | 'bean'
  | 'beef'
  | 'beer'
  | 'cake'
  | 'can'
  | 'candy'
  | 'carrot'
  | 'cheese'
  | 'cherry'
  | 'citrus'
  | 'coffee'
  | 'cookie'
  | 'cooking-pot'
  | 'croissant'
  | 'cup-soda'
  | 'drumstick'
  | 'egg'
  | 'fish'
  | 'flame'
  | 'glass-water'
  | 'grape'
  | 'ham'
  | 'ice-cream'
  | 'leafy-green'
  | 'milk'
  | 'nut'
  | 'package'
  | 'pizza'
  | 'shrimp'
  | 'soup'
  | 'wheat'
  | 'wine';

export const CATEGORY_ICONS: Record<string, IconName> = {
  oeufs: 'egg',
  laitages: 'milk',
  fromages: 'cheese',
  viandes: 'beef',
  poissons: 'fish',
  charcuterie: 'ham',
  pates: 'cooking-pot',
  'riz-cereales': 'wheat',
  conserves: 'can',
  'farines-sucres': 'cake',
  'huiles-condiments': 'amphora',
  epices: 'flame',
  'petit-dejeuner': 'coffee',
  legumes: 'carrot',
  salades: 'leafy-green',
  fruits: 'apple',
  autre: 'package',
};

/** Words are compared without accents, singular or plural (s, x). */
const WORD_ICONS: Record<string, IconName> = {
  oeuf: 'egg',
  lait: 'milk',
  yaourt: 'milk',
  creme: 'milk',
  beurre: 'milk',
  fromage: 'cheese',
  comte: 'cheese',
  emmental: 'cheese',
  parmesan: 'cheese',
  mozzarella: 'cheese',
  chevre: 'cheese',
  brie: 'cheese',
  camembert: 'cheese',
  roquefort: 'cheese',
  gruyere: 'cheese',
  poulet: 'drumstick',
  dinde: 'drumstick',
  canard: 'drumstick',
  boeuf: 'beef',
  steak: 'beef',
  veau: 'beef',
  porc: 'beef',
  agneau: 'beef',
  jambon: 'ham',
  saucisson: 'ham',
  saucisse: 'ham',
  lardon: 'ham',
  bacon: 'ham',
  chorizo: 'ham',
  poisson: 'fish',
  saumon: 'fish',
  thon: 'fish',
  cabillaud: 'fish',
  sardine: 'fish',
  crevette: 'shrimp',
  moule: 'shrimp',
  pain: 'croissant',
  baguette: 'croissant',
  brioche: 'croissant',
  croissant: 'croissant',
  riz: 'wheat',
  farine: 'wheat',
  semoule: 'wheat',
  quinoa: 'wheat',
  pate: 'cooking-pot',
  penne: 'cooking-pot',
  spaghetti: 'cooking-pot',
  tagliatelle: 'cooking-pot',
  coquillette: 'cooking-pot',
  fusilli: 'cooking-pot',
  lasagne: 'cooking-pot',
  haricot: 'bean',
  lentille: 'bean',
  pois: 'bean',
  noix: 'nut',
  amande: 'nut',
  noisette: 'nut',
  cafe: 'coffee',
  chocolat: 'candy',
  bonbon: 'candy',
  gateau: 'cookie',
  biscuit: 'cookie',
  cookie: 'cookie',
  soupe: 'soup',
  banane: 'banana',
  pomme: 'apple',
  poire: 'apple',
  cerise: 'cherry',
  citron: 'citrus',
  orange: 'citrus',
  pamplemousse: 'citrus',
  clementine: 'citrus',
  mandarine: 'citrus',
  raisin: 'grape',
  salade: 'leafy-green',
  laitue: 'leafy-green',
  mache: 'leafy-green',
  roquette: 'leafy-green',
  epinard: 'leafy-green',
  carotte: 'carrot',
  vin: 'wine',
  biere: 'beer',
  eau: 'glass-water',
  jus: 'cup-soda',
  soda: 'cup-soda',
  pizza: 'pizza',
  glace: 'ice-cream',
};

/** Names where a single word would mislead ("pomme de terre" is not an apple). */
const PHRASE_ICONS: [RegExp, IconName][] = [[/\bpommes? de terre\b/, 'carrot']];

function wordKey(word: string): string {
  return word
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

function lookup(word: string): IconName | undefined {
  return (
    WORD_ICONS[word] ??
    (/[sx]$/.test(word) && word.length > 3 ? WORD_ICONS[word.slice(0, -1)] : undefined)
  );
}

export function iconFor(name: string, categoryId: string): IconName {
  const key = wordKey(name);
  for (const [phrase, icon] of PHRASE_ICONS) {
    if (phrase.test(key)) return icon;
  }
  for (const word of key.split(/[^a-z0-9]+/)) {
    const icon = word && lookup(word);
    if (icon) return icon;
  }
  return CATEGORY_ICONS[categoryId] ?? 'package';
}
