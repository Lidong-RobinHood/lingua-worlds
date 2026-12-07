// Dexie database classes. Upgrade functions for later versions are registered here (DATA_MODEL §5.1).
import Dexie, { type Transaction } from 'dexie';
import { migrateAppLanguage } from '@lw/core';
import { CORE_DB_NAME, CORE_STORES, LANG_STORES, langDbName } from './schema';

/** Injectable IndexedDB (fake-indexeddb in tests). */
export interface IdbDeps {
  indexedDB: IDBFactory;
  IDBKeyRange: typeof IDBKeyRange;
}

type Upgrades = Record<number, (tx: Transaction) => Promise<void>>;
const CORE_UPGRADES: Upgrades = {
  // ADR-0058: one app language — the first former gloss language becomes `uiLang`, `supportLangs` is dropped
  2: async (tx) => {
    await tx
      .table('profiles')
      .toCollection()
      .modify((row: Record<string, unknown>, ref: { value: Record<string, unknown> }) => {
        ref.value = migrateAppLanguage(row as { uiLang?: string; supportLangs?: string[] });
      });
  },
};
const LANG_UPGRADES: Upgrades = {};

function declare(db: Dexie, stores: Record<number, Record<string, string>>, upgrades: Upgrades, upTo?: number): void {
  for (const v of Object.keys(stores).map(Number).sort((a, b) => a - b)) {
    if (upTo !== undefined && v > upTo) break;
    const ver = db.version(v).stores(stores[v]!);
    const up = upgrades[v];
    if (up) ver.upgrade(up);
  }
}

/** `upTo` opens an older schema version (migration tests only). */
export function openCoreDb(deps?: IdbDeps, upTo?: number): Dexie {
  const db = new Dexie(CORE_DB_NAME, deps);
  declare(db, CORE_STORES, CORE_UPGRADES, upTo);
  return db;
}

export function openLangDb(lang: string, deps?: IdbDeps, upTo?: number): Dexie {
  const db = new Dexie(langDbName(lang), deps);
  declare(db, LANG_STORES, LANG_UPGRADES, upTo);
  return db;
}
