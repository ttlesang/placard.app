import * as Crypto from 'expo-crypto';
import type { SQLiteDatabase } from 'expo-sqlite';

import { categoryFromOffTags } from '@/domain/categorize';
import type { Zone } from '@/domain/types';
import type { OffProduct } from '@/services/openfoodfacts';

export type ProductSummary = {
  id: string;
  name: string;
  brand: string | null;
  categoryId: string;
  zone: Zone;
  source: 'off' | 'custom';
};

const SELECT_PRODUCTS = `
SELECT p.id, p.name, p.brand, p.category_id AS categoryId, c.zone, p.source
FROM product p JOIN category c ON c.id = p.category_id
`;

/** Products already known on this phone (custom or cached from OFF), best matches first. */
export async function searchLocalProducts(
  db: SQLiteDatabase,
  householdId: string,
  query: string,
  limit = 5,
): Promise<ProductSummary[]> {
  const q = query.trim();
  if (!q) return [];
  const escaped = q.replace(/[\\%_]/g, (c) => `\\${c}`);
  return db.getAllAsync<ProductSummary>(
    `${SELECT_PRODUCTS}
     WHERE (p.household_id IS NULL OR p.household_id = ?)
       AND p.name LIKE ? ESCAPE '\\'
     ORDER BY p.name LIKE ? ESCAPE '\\' DESC, p.name COLLATE NOCASE
     LIMIT ?`,
    householdId,
    `%${escaped}%`,
    `${escaped}%`,
    limit,
  );
}

export async function findProductByBarcode(
  db: SQLiteDatabase,
  householdId: string,
  barcode: string,
): Promise<ProductSummary | null> {
  return db.getFirstAsync<ProductSummary>(
    `${SELECT_PRODUCTS} WHERE p.barcode = ? AND (p.household_id IS NULL OR p.household_id = ?)`,
    barcode,
    householdId,
  );
}

/** Keeps an Open Food Facts product on the phone so it works offline next time. */
export async function saveOffProduct(db: SQLiteDatabase, off: OffProduct): Promise<string> {
  const existing = await db.getFirstAsync<{ id: string }>(
    'SELECT id FROM product WHERE barcode = ?',
    off.barcode,
  );
  if (existing) return existing.id;

  const id = Crypto.randomUUID();
  const now = new Date().toISOString();
  await db.runAsync(
    `INSERT INTO product (id, household_id, barcode, name, brand, category_id, source, created_at, updated_at)
     VALUES (?, NULL, ?, ?, ?, ?, 'off', ?, ?)`,
    id,
    off.barcode,
    off.name,
    off.brand,
    categoryFromOffTags(off.categoriesTags),
    now,
    now,
  );
  return id;
}

/** A product the household creates itself, like in Bring!: a name and a category. */
export async function createCustomProduct(
  db: SQLiteDatabase,
  householdId: string,
  input: { name: string; categoryId: string; barcode?: string | null },
): Promise<string> {
  const id = Crypto.randomUUID();
  const now = new Date().toISOString();
  await db.runAsync(
    `INSERT INTO product (id, household_id, barcode, name, category_id, source, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, 'custom', ?, ?)`,
    id,
    householdId,
    input.barcode || null,
    input.name.trim(),
    input.categoryId,
    now,
    now,
  );
  return id;
}
