// Migration harness baseline: schema v1 opened by the current code keeps every row.
// Each future version adds a test here (fixtures at version n → assert transformed rows).
import { describe, expect, it } from 'vitest';
import { CORE_DB_VERSION, LANG_DB_VERSION, openCoreDb, openLangDb } from '../../src';
import { freshIdb } from '../helpers';
import { migrateFrom } from './harness';

describe('migrations', () => {
  it('core v1 → current keeps fixture rows', async () => {
    const deps = freshIdb();
    const fixtures = {
      profiles: [{ id: 'p1', displayName: 'A', updatedAt: 1 }],
      settings: [{ profileId: 'p1', key: 'calm', value: true, updatedAt: 1 }],
      requestLog: [{ ts: 1, purpose: 'x', origin: 'o', method: 'GET', bytesOut: 0, status: 200 }],
    };
    const db = await migrateFrom((v) => openCoreDb(deps, v), 1, fixtures);
    expect(db.verno).toBe(CORE_DB_VERSION);
    expect(await db.table('profiles').toArray()).toEqual(fixtures.profiles);
    expect(await db.table('settings').get(['p1', 'calm'])).toEqual(fixtures.settings[0]);
    expect(await db.table('requestLog').count()).toBe(1);
    db.close();
  });
  it('core v1 → v2 (ADR-0058): the first former gloss language becomes the app language, the list is dropped', async () => {
    const deps = freshIdb();
    const fixtures = {
      profiles: [
        { id: 'owner', displayName: '', uiLang: 'en', supportLangs: ['de', 'en'], updatedAt: 1 },
        { id: 'p2', displayName: '', uiLang: 'zh', supportLangs: [], updatedAt: 1 },
        { id: 'p3', displayName: '', uiLang: 'de', updatedAt: 1 },
      ],
    };
    const db = await migrateFrom((v) => openCoreDb(deps, v), 1, fixtures);
    expect(db.verno).toBe(CORE_DB_VERSION);
    expect(await db.table('profiles').toArray()).toEqual([
      { id: 'owner', displayName: '', uiLang: 'de', updatedAt: 1 },
      { id: 'p2', displayName: '', uiLang: 'zh', updatedAt: 1 },
      { id: 'p3', displayName: '', uiLang: 'de', updatedAt: 1 },
    ]);
    db.close();
  });
  it('lang v1 → current keeps cards and events', async () => {
    const deps = freshIdb();
    const fixtures = {
      cards: [{ profileId: 'p1', unitId: 'u', facet: 'R', due: 5, status: 'active', updatedAt: 1 }],
      reviewLog: [{ id: 'e1', profileId: 'p1', ts: 1, unitId: 'u', facet: 'R', kind: 'review', dayKey: 'd' }],
    };
    const db = await migrateFrom((v) => openLangDb('xx', deps, v), 1, fixtures);
    expect(db.verno).toBe(LANG_DB_VERSION);
    expect(await db.table('cards').toArray()).toEqual(fixtures.cards);
    expect(await db.table('reviewLog').toArray()).toEqual(fixtures.reviewLog);
    db.close();
  });
});
