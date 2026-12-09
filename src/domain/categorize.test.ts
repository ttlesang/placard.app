import { describe, expect, it } from '@jest/globals';

import { CATEGORY_SEEDS } from '@/db/categories';

import { categoryFromOffTags } from './categorize';

describe('categoryFromOffTags', () => {
  it('falls back to "autre"', () => {
    expect(categoryFromOffTags(undefined)).toBe('autre');
    expect(categoryFromOffTags([])).toBe('autre');
    expect(categoryFromOffTags(['en:something-unknown'])).toBe('autre');
  });

  it('maps common products', () => {
    expect(categoryFromOffTags(['en:plant-based-foods', 'en:pastas', 'en:penne'])).toBe('pates');
    expect(categoryFromOffTags(['en:dairies', 'en:fermented-foods', 'en:yogurts'])).toBe('laitages');
    expect(categoryFromOffTags(['en:canned-foods', 'en:canned-vegetables', 'en:tomatoes'])).toBe(
      'conserves',
    );
  });

  it('prefers the specific rule over the broad one', () => {
    // Cheeses are dairies too, but they have their own category.
    expect(categoryFromOffTags(['en:dairies', 'en:cheeses', 'en:parmigiano-reggiano'])).toBe(
      'fromages',
    );
  });

  it('only returns known categories', () => {
    const known = new Set(CATEGORY_SEEDS.map((c) => c.id));
    for (const tags of [['en:eggs'], ['en:fruits'], ['en:spices'], ['en:rices'], ['en:sauces']]) {
      expect(known.has(categoryFromOffTags(tags))).toBe(true);
    }
  });
});
