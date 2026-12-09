import type { Zone } from '@/domain/types';

export type CategorySeed = {
  id: string;
  name: string;
  zone: Zone;
  /** Indicative shelf life once bought, used to suggest a date. */
  shelfLifeDays: number | null;
};

/** Starter categories. Users can still create their own products in any of them. */
export const CATEGORY_SEEDS: CategorySeed[] = [
  { id: 'oeufs', name: 'Œufs', zone: 'frigo', shelfLifeDays: 28 },
  { id: 'laitages', name: 'Laitages', zone: 'frigo', shelfLifeDays: 15 },
  { id: 'fromages', name: 'Fromages', zone: 'frigo', shelfLifeDays: 21 },
  { id: 'viandes', name: 'Viandes', zone: 'frigo', shelfLifeDays: 3 },
  { id: 'poissons', name: 'Poissons', zone: 'frigo', shelfLifeDays: 2 },
  { id: 'charcuterie', name: 'Charcuterie', zone: 'frigo', shelfLifeDays: 7 },
  { id: 'pates', name: 'Pâtes', zone: 'epicerie', shelfLifeDays: null },
  { id: 'riz-cereales', name: 'Riz et céréales', zone: 'epicerie', shelfLifeDays: null },
  { id: 'conserves', name: 'Conserves', zone: 'epicerie', shelfLifeDays: null },
  { id: 'farines-sucres', name: 'Farines et sucres', zone: 'epicerie', shelfLifeDays: null },
  { id: 'huiles-condiments', name: 'Huiles et condiments', zone: 'epicerie', shelfLifeDays: null },
  { id: 'epices', name: 'Épices', zone: 'epicerie', shelfLifeDays: null },
  { id: 'petit-dejeuner', name: 'Petit-déjeuner', zone: 'epicerie', shelfLifeDays: null },
  { id: 'legumes', name: 'Légumes', zone: 'fruits_legumes', shelfLifeDays: 7 },
  { id: 'salades', name: 'Salades et herbes', zone: 'fruits_legumes', shelfLifeDays: 4 },
  { id: 'fruits', name: 'Fruits', zone: 'fruits_legumes', shelfLifeDays: 7 },
  { id: 'autre', name: 'Autre', zone: 'epicerie', shelfLifeDays: null },
];

export const DEFAULT_CATEGORY_ID = 'autre';
