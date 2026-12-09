/**
 * Maps Open Food Facts category tags to Placard categories.
 *
 * OFF tags go from broad to specific (`en:plant-based-foods`, `en:pastas`,
 * `en:penne`…). Rules are checked in order and the first match wins, so the
 * more specific rules come first.
 */
const RULES: { categoryId: string; tags: string[] }[] = [
  { categoryId: 'oeufs', tags: ['en:eggs', 'en:chicken-eggs'] },
  { categoryId: 'fromages', tags: ['en:cheeses'] },
  { categoryId: 'charcuterie', tags: ['en:prepared-meats', 'en:hams', 'en:sausages'] },
  { categoryId: 'poissons', tags: ['en:fishes', 'en:seafood', 'en:fish-and-meat-and-eggs'] },
  { categoryId: 'viandes', tags: ['en:meats', 'en:poultries'] },
  {
    categoryId: 'laitages',
    tags: ['en:yogurts', 'en:milks', 'en:creams', 'en:butters', 'en:dairy-desserts', 'en:dairies'],
  },
  { categoryId: 'pates', tags: ['en:pastas', 'en:noodles'] },
  {
    categoryId: 'riz-cereales',
    tags: ['en:rices', 'en:cereal-grains', 'en:semolinas', 'en:quinoa', 'en:legumes'],
  },
  { categoryId: 'conserves', tags: ['en:canned-foods', 'en:canned-vegetables', 'en:canned-fishes'] },
  { categoryId: 'farines-sucres', tags: ['en:flours', 'en:sugars', 'en:baking-decorations'] },
  { categoryId: 'epices', tags: ['en:spices', 'en:herbs-and-spices', 'en:salts'] },
  {
    categoryId: 'huiles-condiments',
    tags: ['en:vegetable-oils', 'en:oils', 'en:condiments', 'en:sauces', 'en:vinegars'],
  },
  {
    categoryId: 'petit-dejeuner',
    tags: ['en:breakfasts', 'en:breakfast-cereals', 'en:spreads', 'en:jams', 'en:coffees', 'en:teas'],
  },
  { categoryId: 'salades', tags: ['en:salads', 'en:lettuces', 'en:fresh-herbs'] },
  { categoryId: 'fruits', tags: ['en:fruits', 'en:fresh-fruits'] },
  { categoryId: 'legumes', tags: ['en:vegetables', 'en:fresh-vegetables'] },
];

export function categoryFromOffTags(tags: readonly string[] | undefined): string {
  if (!tags?.length) return 'autre';
  const set = new Set(tags);
  for (const rule of RULES) {
    if (rule.tags.some((tag) => set.has(tag))) return rule.categoryId;
  }
  return 'autre';
}
