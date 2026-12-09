import { describe, expect, it } from '@jest/globals';

import { alertFor, daysBetween } from './alerts';

// 2026-12-09 is a Wednesday.
const today = '2026-12-09';

describe('daysBetween', () => {
  it('counts whole days', () => {
    expect(daysBetween(today, '2026-12-10')).toBe(1);
    expect(daysBetween(today, '2027-01-01')).toBe(23);
    expect(daysBetween(today, '2026-12-08')).toBe(-1);
  });
});

describe('alertFor', () => {
  it('returns nothing without a date or low stock', () => {
    expect(alertFor({ expiresOn: null, level: null }, today)).toBeNull();
    expect(alertFor({ expiresOn: '2026-12-20', level: 'full' }, today)).toBeNull();
  });

  it('names the day for products to finish soon', () => {
    expect(alertFor({ expiresOn: '2026-12-09', level: null }, today)?.label).toBe("aujourd'hui");
    expect(alertFor({ expiresOn: '2026-12-10', level: null }, today)?.label).toBe('demain');
    expect(alertFor({ expiresOn: '2026-12-11', level: null }, today)?.label).toBe('à finir vendredi');
  });

  it('flags past dates', () => {
    expect(alertFor({ expiresOn: '2026-12-01', level: null }, today)?.kind).toBe('expired');
  });

  it('respects the finish window', () => {
    expect(alertFor({ expiresOn: '2026-12-14', level: null }, today, 3)).toBeNull();
    expect(alertFor({ expiresOn: '2026-12-14', level: null }, today, 5)?.label).toBe('à finir lundi');
  });

  it('flags low stock when no date is close', () => {
    expect(alertFor({ expiresOn: null, level: 'low' }, today)?.label).toBe('bientôt vide');
    expect(alertFor({ expiresOn: '2026-12-10', level: 'low' }, today)?.label).toBe('demain');
  });
});
