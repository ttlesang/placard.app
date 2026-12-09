/**
 * Open Food Facts client.
 *
 * Data © Open Food Facts contributors, under the Open Database License (ODbL).
 * Rate limits: 15 product reads and 10 searches per minute and per IP, so
 * callers debounce searches and cache every product they keep.
 */

const PRODUCT_URL = 'https://world.openfoodfacts.org/api/v2/product';
const SEARCH_URL = 'https://search.openfoodfacts.org/search';
const FIELDS = ['code', 'product_name', 'product_name_fr', 'brands', 'categories_tags'];

/** OFF asks every client to identify itself. */
export const USER_AGENT = 'Placard/0.1 (https://github.com/ttlesang/placard.app)';

export type OffProduct = {
  barcode: string;
  name: string;
  brand: string | null;
  categoriesTags: string[];
};

type RawProduct = Record<string, unknown>;

function text(value: unknown): string | null {
  if (typeof value === 'string') return value.trim() || null;
  // Search-a-licious can return translated fields as { fr: '…', main: '…' }.
  if (value && typeof value === 'object') {
    const v = value as Record<string, unknown>;
    return text(v.fr) ?? text(v.main) ?? null;
  }
  return null;
}

function firstBrand(value: unknown): string | null {
  if (Array.isArray(value)) return text(value[0]);
  const brands = text(value);
  return brands ? brands.split(',')[0].trim() || null : null;
}

export function toOffProduct(raw: RawProduct | null | undefined): OffProduct | null {
  if (!raw) return null;
  const barcode = text(raw.code);
  const name = text(raw.product_name_fr) ?? text(raw.product_name);
  if (!barcode || !name) return null;
  const tags = Array.isArray(raw.categories_tags)
    ? raw.categories_tags.filter((t): t is string => typeof t === 'string')
    : [];
  return { barcode, name, brand: firstBrand(raw.brands), categoriesTags: tags };
}

/** Parses a `GET /api/v2/product/{barcode}` response. */
export function parseProductResponse(json: unknown): OffProduct | null {
  const body = json as { status?: number; product?: RawProduct; code?: string } | null;
  if (!body || body.status !== 1 || !body.product) return null;
  return toOffProduct({ code: body.code, ...body.product });
}

/** Parses a Search-a-licious `GET /search` response. */
export function parseSearchResponse(json: unknown): OffProduct[] {
  const hits = (json as { hits?: unknown } | null)?.hits;
  if (!Array.isArray(hits)) return [];
  const seen = new Set<string>();
  const products: OffProduct[] = [];
  for (const hit of hits) {
    const product = toOffProduct(hit as RawProduct);
    if (product && !seen.has(product.barcode)) {
      seen.add(product.barcode);
      products.push(product);
    }
  }
  return products;
}

async function getJson(url: string, signal?: AbortSignal): Promise<unknown> {
  const response = await fetch(url, {
    signal,
    headers: { Accept: 'application/json', 'User-Agent': USER_AGENT },
  });
  // A missing product answers 404 with a regular JSON body.
  if (!response.ok && response.status !== 404) {
    throw new Error(`Open Food Facts answered ${response.status}`);
  }
  return response.json();
}

export async function fetchProductByBarcode(
  barcode: string,
  signal?: AbortSignal,
): Promise<OffProduct | null> {
  const url = `${PRODUCT_URL}/${encodeURIComponent(barcode)}.json?fields=${FIELDS.join(',')}`;
  return parseProductResponse(await getJson(url, signal));
}

export async function searchProducts(query: string, signal?: AbortSignal): Promise<OffProduct[]> {
  const params = new URLSearchParams({
    q: query,
    langs: 'fr',
    page_size: '8',
    fields: FIELDS.join(','),
  });
  return parseSearchResponse(await getJson(`${SEARCH_URL}?${params}`, signal));
}
