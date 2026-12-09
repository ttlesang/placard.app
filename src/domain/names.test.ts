import { describe, expect, it } from '@jest/globals';

import { displayName, groupByName, nameKey } from './names';

describe('nameKey', () => {
  it('ignores case, accents, ligatures and spaces', () => {
    expect(nameKey('Comté')).toBe('comte');
    expect(nameKey('  COMTÉ   fruité ')).toBe('comte fruite');
    expect(nameKey('Œufs')).toBe('oeufs');
  });
});

describe('displayName', () => {
  it('cleans spaces and capitalises', () => {
    expect(displayName('  comté   AOP ')).toBe('Comté AOP');
  });
});

describe('groupByName', () => {
  const p = (name: string) => ({ name, categoriesTags: ['en:cheeses'] });

  it('keeps one suggestion per name', () => {
    const result = groupByName([p('Comté'), p('comté'), p('COMTÉ '), p('Comté AOP')], 'comte');
    expect(result.map((s) => s.name)).toEqual(['Comté', 'Comté AOP']);
  });

  it('puts names that start with the query first, shortest first', () => {
    const result = groupByName(
      [p('Fromage râpé au comté'), p('Comté fruité 18 mois'), p('Comté AOP'), p('Comté')],
      'comt',
    );
    expect(result.map((s) => s.name)).toEqual([
      'Comté',
      'Comté AOP',
      'Comté fruité 18 mois',
      'Fromage râpé au comté',
    ]);
  });

  it('skips names already suggested and caps the list', () => {
    const many = ['A1', 'A2', 'A3', 'A4', 'A5', 'A6'].map(p);
    expect(groupByName(many, 'a', new Set(['a1']), 3).map((s) => s.name)).toEqual([
      'A2',
      'A3',
      'A4',
    ]);
  });
});
