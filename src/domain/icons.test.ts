import { describe, expect, it } from '@jest/globals';

import { CATEGORY_SEEDS } from '@/db/categories';

import { CATEGORY_ICONS, iconFor } from './icons';

describe('iconFor', () => {
  it('recognises common foods, singular or plural, with or without accents', () => {
    expect(iconFor('Œufs', 'autre')).toBe('egg');
    expect(iconFor('Comté AOP', 'autre')).toBe('cheese');
    expect(iconFor('Penne', 'autre')).toBe('cooking-pot');
    expect(iconFor('Bananes', 'autre')).toBe('banana');
    expect(iconFor('Épinards', 'autre')).toBe('leafy-green');
  });

  it('uses the first recognised word', () => {
    expect(iconFor("Jus d'orange", 'autre')).toBe('cup-soda');
    expect(iconFor('Fromage râpé au comté', 'autre')).toBe('cheese');
  });

  it('does not match words by their prefix', () => {
    expect(iconFor('Vinaigre balsamique', 'huiles-condiments')).toBe('amphora');
    expect(iconFor('Gâteau', 'autre')).toBe('cookie');
  });

  it('handles misleading phrases', () => {
    expect(iconFor('Pommes de terre', 'legumes')).toBe('carrot');
    expect(iconFor('Pommes', 'fruits')).toBe('apple');
  });

  it('falls back to the category icon', () => {
    expect(iconFor('Tomates pelées', 'conserves')).toBe('can');
    expect(iconFor('Truc inconnu', 'nope')).toBe('package');
  });

  it('has an icon for every category', () => {
    for (const c of CATEGORY_SEEDS) expect(CATEGORY_ICONS[c.id]).toBeDefined();
  });
});
