/**
 * Comparison key for product names: case, accents, ligatures and extra spaces
 * are ignored, so "Comté", "comte" and "COMTÉ " are the same product.
 */
export function nameKey(name: string): string {
  return name
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .replace(/æ/g, 'ae')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Clean display name: single spaces, first letter in upper case. */
export function displayName(name: string): string {
  const clean = name.replace(/\s+/g, ' ').trim();
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

export type NamedSuggestion = { key: string; name: string; categoriesTags: string[] };

/**
 * Open Food Facts lists every brand and size of a product ("Comté AOP",
 * "Comté 12 mois", "Comté"…). Placard keeps one suggestion per name, puts the
 * names that start with what was typed first, shortest first, and skips names
 * already suggested from the phone.
 */
export function groupByName(
  products: readonly { name: string; categoriesTags: string[] }[],
  query: string,
  exclude: ReadonlySet<string> = new Set(),
  max = 5,
): NamedSuggestion[] {
  const q = nameKey(query);
  const byKey = new Map<string, NamedSuggestion>();
  for (const p of products) {
    const key = nameKey(p.name);
    if (!key || exclude.has(key) || byKey.has(key)) continue;
    byKey.set(key, { key, name: displayName(p.name), categoriesTags: p.categoriesTags });
  }
  return [...byKey.values()]
    .sort((a, b) => {
      const startA = a.key.startsWith(q) ? 0 : 1;
      const startB = b.key.startsWith(q) ? 0 : 1;
      return startA - startB || a.key.length - b.key.length || a.key.localeCompare(b.key);
    })
    .slice(0, max);
}
