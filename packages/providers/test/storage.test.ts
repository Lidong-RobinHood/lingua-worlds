// DATA_MODEL §2–§4: repositories on Dexie (fake-indexeddb).
import { describe, expect, it } from 'vitest';
import { CORE_BACKUP_TABLES, LANG_BACKUP_TABLES, REQUEST_LOG_MAX, newCardRow } from '@lw/core';
import type { CardRow, ReviewEvent } from '@lw/core';
import { CORE_STORES, DexieRepos, LANG_DB_VERSION, LANG_STORES, primaryKeyFields } from '../src';
import { freshIdb } from './helpers';

const ev = (id: string, ts: number, over: Partial<ReviewEvent> = {}): ReviewEvent => ({
  id, profileId: 'p1', lang: 'xx', ts, dayKey: '2026-01-01', deviceId: 'd', kind: 'review', unitId: 'xx.u1', facet: 'R',
  taskType: 'T', mode: 'screen', evidenceWeight: 1, masteryEligible: false, schedulerVersion: 'v', ...over,
});

describe('schema', () => {
  it('backup table keys match the Dexie primary keys', () => {
    for (const [t, keys] of Object.entries(CORE_BACKUP_TABLES)) expect(primaryKeyFields(CORE_STORES[1]![t]!), t).toEqual([...keys]);
    for (const [t, keys] of Object.entries(LANG_BACKUP_TABLES)) expect(primaryKeyFields(LANG_STORES[LANG_DB_VERSION]![t]!), t).toEqual([...keys]);
  });
  it('database names carry the shared-origin prefix (ADR-0035)', async () => {
    const deps = freshIdb();
    const repos = await DexieRepos.open(deps);
    await repos.lang('xx');
    const names = (await deps.indexedDB.databases()).map((d) => d.name).sort();
    expect(names).toEqual(['lingua-worlds:core', 'lingua-worlds:lang-xx']);
    expect(await repos.langDbNames()).toEqual(['xx']);
    expect(await repos.core.getMeta('schemaVersion')).toEqual({ core: 2, 'lang-xx': LANG_DB_VERSION });
    repos.close();
  });
});

describe('CoreRepo', () => {
  it('stores meta, profiles, settings and sessions', async () => {
    const repos = await DexieRepos.open(freshIdb());
    const c = repos.core;
    await c.setMeta('deviceId', 'dev');
    expect(await c.getMeta('deviceId')).toBe('dev');
    await c.putProfile({ id: 'p1', displayName: 'A', repertoire: { languages: [] }, supportLangs: [], uiLang: 'x', goals: [], contexts: [], defaultMinutes: 5, createdAt: 1, updatedAt: 1 });
    await c.putProfile({ id: 'p2', displayName: 'B', repertoire: { languages: [] }, supportLangs: [], uiLang: 'x', goals: [], contexts: [], defaultMinutes: 5, createdAt: 1, updatedAt: 2, deletedAt: 2 });
    expect((await c.listProfiles()).map((p) => p.id)).toEqual(['p1']);
    await c.putSetting({ profileId: 'p1', key: 'calm', value: true, updatedAt: 1 });
    expect(await c.getSetting('p1', 'calm')).toBe(true);
    for (const [id, startedAt] of [['s1', 10], ['s2', 30], ['s3', 20]] as const) {
      await c.putSession({ id, profileId: 'p1', dayKey: 'd', startedAt, plannedMinutes: 5, actualMinutes: 5, context: 'home', mode: 'screen', langs: [], soundOff: false, blocks: [], explanation: [], completed: true, endedEarly: false });
    }
    expect((await c.listSessions('p1', 2)).map((s) => s.id)).toEqual(['s2', 's3']);
    repos.close();
  });
  it('the request log is a ring buffer of REQUEST_LOG_MAX rows', async () => {
    const repos = await DexieRepos.open(freshIdb());
    for (let i = 0; i < REQUEST_LOG_MAX + 3; i++) await repos.core.appendRequestLog({ ts: i, purpose: 'x', origin: 'o', method: 'GET', bytesOut: 0, status: 200 });
    const log = await repos.core.listRequestLog();
    expect(log).toHaveLength(REQUEST_LOG_MAX);
    expect(log[0]!.ts).toBe(REQUEST_LOG_MAX + 2);
    expect(log.at(-1)!.ts).toBe(3);
    await repos.core.clearRequestLog();
    expect(await repos.core.listRequestLog()).toHaveLength(0);
    repos.close();
  });
});

describe('LangRepo', () => {
  it('listUnits reads the table once and is refreshed by replaceContent (a full pack has thousands of units)', async () => {
    const repo = await (await DexieRepos.open(freshIdb())).lang('xx');
    const u = (id: string) => ({ id, kind: 'lexeme' as const, difficulty: 1, json: {} });
    await repo.replaceContent({ units: [u('xx.a')], contexts: [], meta: {} });
    const table = (repo as unknown as { db: { table(n: string): { toArray(): Promise<unknown[]> } } }).db.table('c_units');
    let reads = 0;
    const proto = Object.getPrototypeOf(table) as { toArray(): Promise<unknown[]> };
    const spy = proto.toArray;
    proto.toArray = function (this: unknown) { reads++; return spy.call(this); };
    try {
      expect((await repo.listUnits()).map((x) => x.id)).toEqual(['xx.a']);
      expect((await repo.listUnits()).map((x) => x.id)).toEqual(['xx.a']);
      expect(reads).toBe(1);
      const first = await repo.listUnits();
      first.push(u('xx.junk'));
      expect((await repo.listUnits()).map((x) => x.id)).toEqual(['xx.a']);
      await repo.replaceContent({ units: [u('xx.b')], contexts: [], meta: {} });
      expect((await repo.listUnits()).map((x) => x.id)).toEqual(['xx.b']);
    } finally {
      proto.toArray = spy;
    }
  });

  it('replaces content in one step and finds contexts by unit', async () => {
    const repos = await DexieRepos.open(freshIdb());
    const l = await repos.lang('xx');
    const ctx = (id: string, unitIds: string[]) => ({ id, unitIds, text: 't', register: 'neutral', situation: 's', medium: 'speech' as const, heldOut: false, gloss: {}, review: 'unreviewed' as const, json: {} });
    await l.replaceContent({ units: [{ id: 'xx.u1', kind: 'grammar', difficulty: 10, json: {} }], contexts: [ctx('c1', ['xx.u1']), ctx('c2', ['xx.u2', 'xx.u1'])], meta: { packVersion: '0.1.0' } });
    expect((await l.contextsForUnit('xx.u1')).map((c) => c.id).sort()).toEqual(['c1', 'c2']);
    // ADR-0093: paging and lookup by id for the PhraseFinder index
    expect((await l.contextsPage(undefined, 1)).map((c) => c.id)).toEqual(['c1']);
    expect((await l.contextsPage('c1', 5)).map((c) => c.id)).toEqual(['c2']);
    expect((await l.contextsByIds(['c2', 'nope'])).map((c) => c.id)).toEqual(['c2']);
    await l.replaceContent({ units: [{ id: 'xx.u9', kind: 'lexeme', difficulty: 1, json: {} }], contexts: [], meta: { packVersion: '0.2.0' } });
    expect((await l.listUnits()).map((u) => u.id)).toEqual(['xx.u9']);
    expect(await l.contentMeta()).toEqual({ packVersion: '0.2.0' });
    repos.close();
  });
  it('recordReview writes the event and the card together, or neither', async () => {
    const repos = await DexieRepos.open(freshIdb());
    const l = await repos.lang('xx');
    const card: CardRow = { ...newCardRow('p1', 'xx.u1', 'R', new Date(1000)), due: 5000 };
    await l.recordReview(ev('e1', 1000), [card]);
    expect(await l.getCard('p1', 'xx.u1', 'R')).toEqual(card);
    await expect(l.recordReview(ev('e1', 2000), [{ ...card, reps: 9 }])).rejects.toThrow();
    expect((await l.getCard('p1', 'xx.u1', 'R'))!.reps).toBe(0);
    expect(await l.listEvents('p1')).toHaveLength(1);
    repos.close();
  });
  it('dueCards returns only this profile’s cards due by the time', async () => {
    const repos = await DexieRepos.open(freshIdb());
    const l = await repos.lang('xx');
    const mk = (p: string, u: string, due: number): CardRow => ({ ...newCardRow(p, u, 'R', new Date(0)), due });
    await l.putCards([mk('p1', 'a', 100), mk('p1', 'b', 200), mk('p2', 'c', 50)]);
    expect((await l.dueCards('p1', 150)).map((c) => c.unitId)).toEqual(['a']);
    expect((await l.listCards('p1')).length).toBe(2);
    repos.close();
  });
  it('deleteAll removes every database', async () => {
    const deps = freshIdb();
    const repos = await DexieRepos.open(deps);
    await repos.lang('xx');
    await repos.lang('yy');
    await repos.deleteAll();
    expect(await deps.indexedDB.databases()).toEqual([]);
  });
});
