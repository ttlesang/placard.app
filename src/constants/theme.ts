import type { Zone } from '@/domain/types';

export const Colors = {
  text: '#1B1340',
  textSecondary: '#6B6880',
  background: '#FFFFFF',
  border: '#ECEAF2',
  accent: '#E8558B',
  accentSoft: '#FDEEF4',
  basket: '#8B5CF6',
} as const;

/** One soft colour per zone, used behind the line pictograms. */
export const ZoneColors: Record<Zone, string> = {
  frigo: '#E3F1FB',
  epicerie: '#FDF3D0',
  fruits_legumes: '#E2F5E4',
};

export const ZoneLabels: Record<Zone, string> = {
  frigo: 'Frigo',
  epicerie: 'Épicerie',
  fruits_legumes: 'Fruits et légumes',
};

export const ZoneOrder: Zone[] = ['frigo', 'epicerie', 'fruits_legumes'];

export const Spacing = {
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
} as const;
