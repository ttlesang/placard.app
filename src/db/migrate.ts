import * as Crypto from 'expo-crypto';
import type { SQLiteDatabase } from 'expo-sqlite';

import { nameKey } from '@/domain/names';

import { CATEGORY_SEEDS } from './categories';

const DATABASE_VERSION = 2;

/**
 * Schema v1.
 *
 * The app is local-only for now, but the schema already models accounts and
 * households: a household has one or more accounts, and an account can belong
 * to several households. Every synced row has a UUID and an `updated_at`, so a
 * sync layer can be added later without reshaping the data.
 */
const SCHEMA_V1 = `
CREATE TABLE household (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE account (
  id TEXT PRIMARY KEY NOT NULL,
  email TEXT,
  display_name TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE household_member (
  household_id TEXT NOT NULL REFERENCES household(id) ON DELETE CASCADE,
  account_id TEXT NOT NULL REFERENCES account(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('owner', 'member')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (household_id, account_id)
);

CREATE TABLE category (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  zone TEXT NOT NULL CHECK (zone IN ('frigo', 'epicerie', 'fruits_legumes')),
  shelf_life_days INTEGER,
  sort_order INTEGER NOT NULL
);

CREATE TABLE product (
  id TEXT PRIMARY KEY NOT NULL,
  household_id TEXT REFERENCES household(id) ON DELETE CASCADE,
  barcode TEXT,
  name TEXT NOT NULL,
  brand TEXT,
  category_id TEXT NOT NULL REFERENCES category(id),
  source TEXT NOT NULL CHECK (source IN ('off', 'custom')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX product_name ON product (name COLLATE NOCASE);
CREATE UNIQUE INDEX product_barcode ON product (barcode) WHERE barcode IS NOT NULL;

CREATE TABLE item (
  id TEXT PRIMARY KEY NOT NULL,
  household_id TEXT NOT NULL REFERENCES household(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL REFERENCES product(id),
  zone TEXT NOT NULL CHECK (zone IN ('frigo', 'epicerie', 'fruits_legumes')),
  quantity REAL,
  unit TEXT,
  level TEXT CHECK (level IN ('full', 'started', 'low')),
  expires_on TEXT,
  date_kind TEXT CHECK (date_kind IN ('dlc', 'ddm', 'opened')),
  status TEXT NOT NULL CHECK (status IN ('pantry', 'basket', 'checked', 'finished')),
  always_restock INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX item_household_status ON item (household_id, status);

CREATE TABLE recipe (
  id TEXT PRIMARY KEY NOT NULL,
  household_id TEXT NOT NULL REFERENCES household(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  minutes INTEGER,
  vegetarian INTEGER NOT NULL DEFAULT 0,
  steps TEXT NOT NULL DEFAULT '',
  source TEXT NOT NULL CHECK (source IN ('custom', 'ai')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE recipe_ingredient (
  id TEXT PRIMARY KEY NOT NULL,
  recipe_id TEXT NOT NULL REFERENCES recipe(id) ON DELETE CASCADE,
  category_id TEXT REFERENCES category(id),
  product_id TEXT REFERENCES product(id),
  label TEXT NOT NULL,
  required INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE settings (
  household_id TEXT PRIMARY KEY NOT NULL REFERENCES household(id) ON DELETE CASCADE,
  notify_at TEXT NOT NULL DEFAULT '18:00',
  finish_window_days INTEGER NOT NULL DEFAULT 3,
  ai_mode TEXT NOT NULL DEFAULT 'device' CHECK (ai_mode IN ('device', 'share', 'none'))
);
`;

export async function migrateDbIfNeeded(db: SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  let version = row?.user_version ?? 0;
  if (version >= DATABASE_VERSION) return;

  if (version === 0) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(SCHEMA_V1);

      for (const [index, c] of CATEGORY_SEEDS.entries()) {
        await db.runAsync(
          'INSERT INTO category (id, name, zone, shelf_life_days, sort_order) VALUES (?, ?, ?, ?, ?)',
          c.id,
          c.name,
          c.zone,
          c.shelfLifeDays,
          index,
        );
      }

      // Local-only mode: one household, no account.
      const now = new Date().toISOString();
      const householdId = Crypto.randomUUID();
      await db.runAsync(
        'INSERT INTO household (id, name, created_at, updated_at) VALUES (?, ?, ?, ?)',
        householdId,
        'Maison',
        now,
        now,
      );
      await db.runAsync('INSERT INTO settings (household_id) VALUES (?)', householdId);
    });
    version = 1;
  }

  if (version === 1) {
    // v2: accent-insensitive name key, so "comte" finds "Comté" and the same
    // food is never stored twice under two spellings.
    await db.withTransactionAsync(async () => {
      await db.execAsync('ALTER TABLE product ADD COLUMN name_key TEXT');
      const products = await db.getAllAsync<{ id: string; name: string }>(
        'SELECT id, name FROM product',
      );
      for (const product of products) {
        await db.runAsync(
          'UPDATE product SET name_key = ? WHERE id = ?',
          nameKey(product.name),
          product.id,
        );
      }
      await db.execAsync('CREATE INDEX product_name_key ON product (name_key)');
    });
    version = 2;
  }

  await db.execAsync(`PRAGMA user_version = ${DATABASE_VERSION}`);
}
