import { describe, expect, it } from '@jest/globals';

import { parseProductResponse, parseSearchResponse, toOffProduct } from './openfoodfacts';

describe('toOffProduct', () => {
  it('prefers the French name and keeps the first brand', () => {
    expect(
      toOffProduct({
        code: '3000000000001',
        product_name: 'Penne rigate',
        product_name_fr: 'Penne rigate n°73',
        brands: 'Barilla, Barilla Group',
        categories_tags: ['en:pastas'],
      }),
    ).toEqual({
      barcode: '3000000000001',
      name: 'Penne rigate n°73',
      brand: 'Barilla',
      categoriesTags: ['en:pastas'],
    });
  });

  it('reads translated fields returned as objects', () => {
    expect(
      toOffProduct({ code: '1', product_name: { fr: 'Riz arborio', main: 'Arborio rice' } })?.name,
    ).toBe('Riz arborio');
    expect(toOffProduct({ code: '1', product_name: 'Ail', brands: ['Marque'] })?.brand).toBe(
      'Marque',
    );
  });

  it('drops products without a name or barcode', () => {
    expect(toOffProduct({ code: '1', product_name: '  ' })).toBeNull();
    expect(toOffProduct({ product_name: 'Lait' })).toBeNull();
    expect(toOffProduct(null)).toBeNull();
  });
});

describe('parseProductResponse', () => {
  it('reads a found product', () => {
    expect(
      parseProductResponse({ code: '42', status: 1, product: { product_name: 'Lait demi-écrémé' } })
        ?.name,
    ).toBe('Lait demi-écrémé');
  });

  it('returns null when the product is unknown', () => {
    expect(parseProductResponse({ code: '42', status: 0, status_verbose: 'product not found' })).toBeNull();
    expect(parseProductResponse(null)).toBeNull();
  });
});

describe('parseSearchResponse', () => {
  it('keeps valid hits once', () => {
    const products = parseSearchResponse({
      hits: [
        { code: '1', product_name: 'Penne' },
        { code: '1', product_name: 'Penne' },
        { code: '2' },
        { code: '3', product_name: 'Penne complètes' },
      ],
    });
    expect(products.map((p) => p.barcode)).toEqual(['1', '3']);
  });

  it('tolerates unexpected bodies', () => {
    expect(parseSearchResponse({})).toEqual([]);
    expect(parseSearchResponse(null)).toEqual([]);
  });
});
