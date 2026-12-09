import * as Crypto from 'expo-crypto';
import type { SQLiteDatabase } from 'expo-sqlite';

import type { Item, ItemStatus, StockLevel, Zone } from '@/domain/types';

type ItemRow = {
  id: string;
  household_id: string;
  product_id: string;
  name: string;
  category_id: string;
  zone: Zone;
  quantity: number | null;
  unit: string | null;
  level: StockLevel | null;
  expires_on: string | null;
  date_kind: Item['dateKind'];
  status: ItemStatus;
  always_restock: number;
};

const SELECT_ITEMS = `
SELECT i.id, i.household_id, i.product_id, p.name, p.category_id, i.zone, i.quantity, i.unit,
       i.level, i.expires_on, i.date_kind, i.status, i.always_restock
FROM item i JOIN product p ON p.id = i.product_id
`;

function toItem(row: ItemRow): Item {
  return {
    id: row.id,
    householdId: row.household_id,
    productId: row.product_id,
    name: row.name,
    categoryId: row.category_id,
    zone: row.zone,
    quantity: row.quantity,
    unit: row.unit,
    level: row.level,
    expiresOn: row.expires_on,
    dateKind: row.date_kind,
    status: row.status,
    alwaysRestock: row.always_restock === 1,
  };
}

export async function getHouseholdId(db: SQLiteDatabase): Promise<string> {
  const row = await db.getFirstAsync<{ id: string }>(
    'SELECT id FROM household ORDER BY created_at LIMIT 1',
  );
  if (!row) throw new Error('No household found: the database was not initialised.');
  return row.id;
}

export async function listItems(db: SQLiteDatabase, statuses: ItemStatus[]): Promise<Item[]> {
  const householdId = await getHouseholdId(db);
  const placeholders = statuses.map(() => '?').join(', ');
  const rows = await db.getAllAsync<ItemRow>(
    `${SELECT_ITEMS} WHERE i.household_id = ? AND i.status IN (${placeholders})
     ORDER BY i.expires_on IS NULL, i.expires_on, p.name COLLATE NOCASE`,
    householdId,
    ...statuses,
  );
  return rows.map(toItem);
}

/** Puts a product in the pantry or the basket, in the zone of its category. */
export async function addItem(
  db: SQLiteDatabase,
  productId: string,
  status: Extract<ItemStatus, 'pantry' | 'basket'>,
): Promise<void> {
  const householdId = await getHouseholdId(db);
  const product = await db.getFirstAsync<{ zone: Zone }>(
    'SELECT c.zone FROM product p JOIN category c ON c.id = p.category_id WHERE p.id = ?',
    productId,
  );
  if (!product) throw new Error(`Unknown product ${productId}`);
  const now = new Date().toISOString();
  await db.runAsync(
    `INSERT INTO item (id, household_id, product_id, zone, quantity, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, 1, ?, ?, ?)`,
    Crypto.randomUUID(),
    householdId,
    productId,
    product.zone,
    status,
    now,
    now,
  );
}

export async function setStatus(db: SQLiteDatabase, id: string, status: ItemStatus) {
  await db.runAsync(
    'UPDATE item SET status = ?, updated_at = ? WHERE id = ?',
    status,
    new Date().toISOString(),
    id,
  );
}

/** "Ranger": everything ticked in the basket goes back to the pantry. */
export async function storeCheckedItems(db: SQLiteDatabase) {
  const householdId = await getHouseholdId(db);
  await db.runAsync(
    `UPDATE item SET status = 'pantry', updated_at = ? WHERE household_id = ? AND status = 'checked'`,
    new Date().toISOString(),
    householdId,
  );
}
