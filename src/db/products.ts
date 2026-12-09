import * as Crypto from 'expo-crypto';
import type { SQLiteDatabase } from 'expo-sqlite';

import { categoryFromOffTags } from '@/domain/categorize';
import { displayName, nameKey } from '@/domain/names';
import type { Zone } from '@/domain/types';
import type { OffProduct } from '@/services/openfoodfacts';

export type ProductSummary = {
  id: string;
  name: string;
  key: string;
  categoryId: string;
  zone: Zone;
};

const SELECT_PRODUCTS = `
SELECT p.id, p.name, p.name_key AS key, p.category_id AS categoryId, c.zone
FROM product p JOIN category c ON c.id = p.category_id
`;

const VISIBLE = '(p.household_id IS NULL OR p.household_id = ?)';

/** Products already known on this phone, one per name, best matches first. */
export async function searchLocalProducts(
  db: SQLiteDatabase,
  householdId: string,
  query: string,
  limit = 5,
): Promise<ProductSummary[]> {
  const key = nameKey(query);
  if (!key) return [];
  const escaped = key.replace(/[\\%_]/g, (c) => `\\${c}`);
  return db.getAllAsync<ProductSummary>(
    `${SELECT_PRODUCTS}
     WHERE ${VISIBLE} AND p.name_key LIKE ? ESCAPE '\\'
     GROUP BY p.name_key
     ORDER BY p.name_key LIKE ? ESCAPE '\\' DESC, length(p.name_key), p.name_key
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
    `${SELECT_PRODUCTS} WHERE p.barcode = ? AND ${VISIBLE}`,
    barcode,
    householdId,
  );
}

async function findProductByName(
  db: SQLiteDatabase,
  householdId: string,
  name: string,
): Promise<{ id: string; barcode: string | null } | null> {
  return db.getFirstAsync<{ id: string; barcode: string | null }>(
    `SELECT p.id, p.barcode FROM product p WHERE p.name_key = ? AND ${VISIBLE}
     ORDER BY p.household_id IS NULL, p.created_at LIMIT 1`,
    nameKey(name),
    householdId,
  );
}

/** Remembers a barcode on an existing product, unless it already has one. */
async function attachBarcode(db: SQLiteDatabase, productId: string, barcode?: string | null) {
  if (!barcode) return;
  const taken = await db.getFirstAsync('SELECT id FROM product WHERE barcode = ?', barcode);
  if (taken) return;
  await db.runAsync(
    'UPDATE product SET barcode = ?, updated_at = ? WHERE id = ? AND barcode IS NULL',
    barcode,
    new Date().toISOString(),
    productId,
  );
}

/**
 * Returns the product with this name, creating it if needed. A food is stored
 * once whatever its spelling, so the pantry never shows "Comté" twice.
 */
export async function getOrCreateProduct(
  db: SQLiteDatabase,
  householdId: string,
  input: {
    name: string;
    categoryId: string;
    barcode?: string | null;
    source: 'off' | 'custom';
  },
): Promise<string> {
  const existing = await findProductByName(db, householdId, input.name);
  if (existing) {
    await attachBarcode(db, existing.id, input.barcode);
    return existing.id;
  }

  const id = Crypto.randomUUID();
  const now = new Date().toISOString();
  const name = displayName(input.name);
  await db.runAsync(
    `INSERT INTO product (id, household_id, barcode, name, name_key, category_id, source, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    id,
    // Custom products belong to the household; OFF products are shared data.
    input.source === 'custom' ? householdId : null,
    input.barcode || null,
    name,
    nameKey(name),
    input.categoryId,
    input.source,
    now,
    now,
  );
  return id;
}

/** Keeps an Open Food Facts product on the phone so it works offline next time. */
export async function saveOffProduct(
  db: SQLiteDatabase,
  householdId: string,
  off: Pick<OffProduct, 'name' | 'categoriesTags'> & { barcode?: string | null },
): Promise<string> {
  return getOrCreateProduct(db, householdId, {
    name: off.name,
    categoryId: categoryFromOffTags(off.categoriesTags),
    barcode: off.barcode,
    source: 'off',
  });
}
