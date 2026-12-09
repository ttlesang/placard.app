import type { Item } from './types';

const WEEKDAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];

export type Alert = { label: string; kind: 'expired' | 'expiring' | 'low' };

/** Whole days between two YYYY-MM-DD dates, ignoring time zones. */
export function daysBetween(from: string, to: string): number {
  const a = Date.UTC(+from.slice(0, 4), +from.slice(5, 7) - 1, +from.slice(8, 10));
  const b = Date.UTC(+to.slice(0, 4), +to.slice(5, 7) - 1, +to.slice(8, 10));
  return Math.round((b - a) / 86_400_000);
}

/**
 * The discreet label shown next to a product in the pantry, if any.
 * Dates win over stock: something to finish matters more than something to buy.
 */
export function alertFor(
  item: Pick<Item, 'expiresOn' | 'level'>,
  today: string,
  finishWindowDays = 3,
): Alert | null {
  if (item.expiresOn) {
    const days = daysBetween(today, item.expiresOn);
    if (days < 0) return { label: 'à vérifier', kind: 'expired' };
    if (days === 0) return { label: "aujourd'hui", kind: 'expiring' };
    if (days === 1) return { label: 'demain', kind: 'expiring' };
    if (days <= finishWindowDays) {
      const weekday = WEEKDAYS[new Date(`${item.expiresOn}T12:00:00Z`).getUTCDay()];
      return { label: `à finir ${weekday}`, kind: 'expiring' };
    }
  }
  if (item.level === 'low') return { label: 'bientôt vide', kind: 'low' };
  return null;
}

export function todayIso(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
