export type Zone = 'frigo' | 'epicerie' | 'fruits_legumes';

/** Where an item currently lives. */
export type ItemStatus = 'pantry' | 'basket' | 'checked' | 'finished';

/** Rough stock level, for products that are not counted (oil, rice, flour…). */
export type StockLevel = 'full' | 'started' | 'low';

/** DLC (use by), DDM (best before) or the date the product was opened. */
export type DateKind = 'dlc' | 'ddm' | 'opened';

export type Item = {
  id: string;
  householdId: string;
  productId: string;
  name: string;
  categoryId: string;
  zone: Zone;
  quantity: number | null;
  unit: string | null;
  level: StockLevel | null;
  expiresOn: string | null; // YYYY-MM-DD
  dateKind: DateKind | null;
  status: ItemStatus;
  alwaysRestock: boolean;
};
