import { IDBFactory, IDBKeyRange } from 'fake-indexeddb';
import type { IdbDeps } from '../src';

/** A fresh, isolated IndexedDB per test. */
export const freshIdb = (): IdbDeps => ({ indexedDB: new IDBFactory(), IDBKeyRange });
