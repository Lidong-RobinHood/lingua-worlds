// ADR-0097 "Light on the phone": hosted sentences, on-demand pieces, pruning, and the proof that nothing private changes
// when an existing full installation is slimmed down (progress, evidence, journal, settings identical before and after;
// backups made before still restore).
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type Dexie from 'dexie';
import { describe, expect, it } from 'vitest';
import { ContentUnavailable, LANG_BACKUP_TABLES, LIGHT, LIGHT_CACHES, SchedulerService, SeedRunner, buildShards, isContentUnavailable, seededRng } from '@lw/core';
import type { Clock, ContentContextRow, ContentRemote, ContentUnitRow } from '@lw/core';
import { DexieRepos } from '../src';
import { trimLightCaches, type CacheStorageLike } from '../src/light';
import { freshIdb } from './helpers';

const dir = resolve(__dirname, '../../packs/fr/content/seed');
const units = JSON.parse(readFileSync(resolve(dir, 'units.json'), 'utf8')) as ContentUnitRow[];
const contexts = JSON.parse(readFileSync(resolve(dir, 'contexts.json'), 'utf8')) as ContentContextRow[];
const LANG = 'fr';
const built = buildShards({ units, contexts, ver: 'v1', targetBytes: LIGHT.shardTargetBytes });
const NOW = Date.UTC(2026, 11, 22, 9);
const clock: Clock = { now: () => new Date(NOW), localDayKey: (d) => d.toISOString().slice(0, 10) };
const sched = new SchedulerService({ maxIntervalDays: 365, fuzz: false, shortTerm: true });

function remote(): ContentRemote & { calls: number[]; offline: boolean } {
  const r = {
    calls: [] as number[],
    offline: false,
    index: async () => built.index,
    shard: async (_l: string, _v: string, n: number) => {
      if (r.offline) throw new ContentUnavailable(`piece ${n}`);
      r.calls.push(n);
      return structuredClone(built.shards[n]!);
    },
    search: async (_l: string, _v: string, g: string) => built.search[g],
  };
  return r;
}

const day = 86400000;
const card = (unitId: string, due: number, lastReview?: number) => ({ profileId: 'p', unitId, facet: 'meaning', status: 'review', state: 2, due, stability: 5, difficulty: 5, elapsedDays: 1, scheduledDays: 5, reps: 3, lapses: 0, learningSteps: 0, ...(lastReview ? { lastReview } : {}), schedulerVersion: 's', paramsGroup: 'g', lapseRescueOffered: 0, updatedAt: NOW });

async function setupFullInstall() {
  const rem = remote();
  const repos = await DexieRepos.open(freshIdb(), rem);
  const repo = (await repos.lang(LANG)) as Awaited<ReturnType<DexieRepos['lang']>> & { db: Dexie };
  // an installation of the earlier build: everything on the device, no hosted index
  await repo.replaceContent({ units, contexts, meta: { packVersion: 'v1', contexts: contexts.length, unreviewedContexts: 1 } });
  const ids = units.map((u) => u.id);
  const [soonU, recentU, farU, farU2] = [ids[3]!, ids[40]!, ids[100]!, ids[200]!];
  const db = repo.db;
  await db.table('cards').bulkAdd([card(soonU, NOW + day), card(recentU, NOW + 30 * day, NOW - day / 2), card(farU, NOW + 40 * day, NOW - 30 * day), card(farU2, NOW + 60 * day, NOW - 20 * day)]);
  await db.table('reviewLog').bulkAdd([{ id: 'e1', profileId: 'p', ts: NOW - 1000, unitId: farU, facet: 'meaning', kind: 'review', dayKey: '2026-11-20', sessionId: 's1', contextId: `${farU}#1` }]);
  await db.table('contextsSeen').bulkAdd([{ profileId: 'p', unitId: farU, contextId: `${farU}#1`, seenAt: NOW - 30 * day }]);
  await db.table('journal').bulkAdd([{ id: 'j1', profileId: 'p', ts: NOW - 2000, placeId: 'x', text: 'my page' }]);
  await db.table('errorBank').bulkAdd([{ id: 'b1', profileId: 'p', category: 'c', tag: 't', unitId: farU, updatedAt: NOW }]);
  await db.table('userUnits').bulkAdd([{ id: 'own1', profileId: 'p', kind: 'word', lemmaKey: 'mot', updatedAt: NOW }]);
  await repos.core.db.table('settings').bulkAdd([{ profileId: 'p', key: 'dailyGoal', value: 15, updatedAt: NOW }]);
  return { repos, repo, rem, db, soonU, recentU, farU, farU2 };
}

async function privateSnapshot(repos: DexieRepos, repo: { db: Dexie }) {
  const out: Record<string, unknown> = {};
  for (const t of repo.db.tables) if (!t.name.startsWith('c_')) out[`lang:${t.name}`] = (await t.toArray()).sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
  for (const t of repos.core.db.tables) if (!['requestLog', 'meta'].includes(t.name)) out[`core:${t.name}`] = await t.toArray();
  return out;
}

describe('ADR-0097 slimming an existing full installation', () => {
  it('keeps every private row identical, shrinks the sentences, and restores them on demand', async () => {
    const { repos, repo, rem, soonU, recentU, farU, farU2 } = await setupFullInstall();
    const runner = new SeedRunner(repos, sched, clock, seededRng(1));
    const before = await privateSnapshot(repos, repo);
    const dumpBefore = await repo.dumpUserTables();
    expect((await repo.contextsLocal()).length).toBe(contexts.length);

    // the new build starts: the hosted index is adopted, then what nobody needs soon is dropped
    expect(await runner.ensureContent(LANG, 'v1', async () => ({ units, contexts: [] }), { ver: 'v1', index: async () => built.index })).toBe(false);
    expect((await repo.shardIndex())?.ver).toBe('v1');
    expect((await repo.contextsLocal()).length).toBe(contexts.length); // adopting alone drops nothing
    const r = await runner.prepareNext({ profileId: 'p', lang: LANG, fetch: false });
    expect(r.dropped).toBeGreaterThan(contexts.length * 0.7);
    const left = await repo.contextsLocal();
    expect(left.length).toBeLessThan(contexts.length * 0.3);
    for (const u of [soonU, recentU]) expect((await repo.contextsForUnit(u, { fetch: false })).length).toBeGreaterThan(0);
    expect(await repo.contextsForUnit(farU, { fetch: false })).toEqual([]);

    // private data: byte-for-byte the same, backup dump the same, units the same
    expect(await privateSnapshot(repos, repo)).toEqual(before);
    expect(await repo.dumpUserTables()).toEqual(dumpBefore);
    expect((await repo.listUnits()).length).toBe(units.length);
    expect(Object.keys(dumpBefore).sort()).toEqual(Object.keys(LANG_BACKUP_TABLES).sort());

    // evidence still resolves: a sentence referenced by id comes back on demand, identical to the original
    const id = `${farU}#1`;
    const got = await repo.contextsByIds([id]);
    expect(got).toEqual([contexts.find((c) => c.id === id)]);
    expect(rem.calls.length).toBe(1);
    expect((await repo.contextsForUnit(farU)).length).toBe(contexts.filter((c) => c.unitIds.includes(farU)).length);
    expect(rem.calls.length).toBe(1); // second read is local

    // offline: kept units work, others say so (and nothing private moves)
    rem.offline = true;
    expect((await repo.contextsForUnit(soonU)).length).toBeGreaterThan(0);
    await expect(repo.contextsForUnit(farU2)).rejects.toSatisfy(isContentUnavailable);
    expect(await privateSnapshot(repos, repo)).toEqual(before);
  });

  it('does not drop anything it cannot fetch again (no hosted index, no remote)', async () => {
    const repos = await DexieRepos.open(freshIdb());
    const repo = await repos.lang(LANG);
    await repo.replaceContent({ units, contexts, meta: {} });
    expect(await repo.pruneContexts(new Set())).toBe(0);
    expect((await repo.contextsLocal()).length).toBe(contexts.length);
  });

  it('keeps the sentences already on the device when a new build brings the same hosted version', async () => {
    const { repos, repo } = await setupFullInstall();
    const runner = new SeedRunner(repos, sched, clock, seededRng(1));
    await runner.ensureContent(LANG, 'v1', async () => ({ units, contexts: [] }), { ver: 'v1', index: async () => built.index });
    await runner.prepareNext({ profileId: 'p', lang: LANG, fetch: false });
    const n = (await repo.contextsLocal()).length;
    expect(await runner.ensureContent(LANG, 'v2', async () => ({ units, contexts: [] }), { ver: 'v1', index: async () => built.index })).toBe(true); // units replaced
    expect((await repo.contextsLocal()).length).toBe(n);
  });

  it('a first start without a connection cannot install a hosted pack and says so', async () => {
    const repos = await DexieRepos.open(freshIdb(), remote());
    const runner = new SeedRunner(repos, sched, clock, seededRng(1));
    await expect(runner.ensureContent(LANG, 'v1', async () => ({ units, contexts: [] }), { ver: 'v1', index: async () => Promise.reject(new ContentUnavailable('index')) })).rejects.toSatisfy(isContentUnavailable);
    // …and an installed pack still opens from the device when the index cannot be fetched
    const { repos: r2 } = await setupFullInstall();
    const run2 = new SeedRunner(r2, sched, clock, seededRng(1));
    await expect(run2.ensureContent(LANG, 'v1', async () => ({ units, contexts: [] }), { ver: 'v9', index: async () => Promise.reject(new ContentUnavailable('index')) })).resolves.toBe(false);
  });

  it('prepares the next lesson: the first new units and the reviews due soon are fetched together', async () => {
    const { repos, repo, rem } = await setupFullInstall();
    const runner = new SeedRunner(repos, sched, clock, seededRng(1));
    await runner.ensureContent(LANG, 'v1', async () => ({ units, contexts: [] }), { ver: 'v1', index: async () => built.index });
    await runner.prepareNext({ profileId: 'p', lang: LANG, fetch: false });
    rem.calls.length = 0;
    const { keep } = await runner.keepSet({ profileId: 'p', lang: LANG });
    expect(keep.size).toBeGreaterThanOrEqual(LIGHT.prefetchFrontier);
    const r = await runner.prepareNext({ profileId: 'p', lang: LANG });
    expect(r.warmed).toBe(true);
    for (const u of keep) expect((await repo.contextsForUnit(u, { fetch: false })).length).toBeGreaterThan(0);
    expect(new Set(rem.calls).size).toBe(rem.calls.length); // no piece twice
    rem.offline = true;
    expect((await runner.prepareNext({ profileId: 'p', lang: LANG })).warmed).toBe(true); // everything already here: nothing to fetch
  });

  it('does not drop the sentences of an open exercise (drop: false), and tidies up afterwards', async () => {
    const { repos, repo } = await setupFullInstall();
    const runner = new SeedRunner(repos, sched, clock, seededRng(1));
    await runner.ensureContent(LANG, 'v1', async () => ({ units, contexts: [] }), { ver: 'v1', index: async () => built.index });
    const { keep } = await runner.keepSet({ profileId: 'p', lang: LANG });
    const open = units.find((u) => !keep.has(u.id))!.id;
    expect((await repo.contextsForUnit(open, { fetch: false })).length).toBeGreaterThan(0);
    expect((await runner.prepareNext({ profileId: 'p', lang: LANG, drop: false })).dropped).toBe(0);
    expect((await repo.contextsForUnit(open, { fetch: false })).length).toBeGreaterThan(0);
    expect((await runner.prepareNext({ profileId: 'p', lang: LANG })).dropped).toBeGreaterThan(0);
    expect((await repo.contextsForUnit(open, { fetch: false })).length).toBe(0);
  });
});

describe('ADR-0097 old caches shrink on update', () => {
  function fakeStore(sizes: Record<string, number>): CacheStorageLike & { sizes: Record<string, string[]> } {
    const data: Record<string, string[]> = Object.fromEntries(Object.entries(sizes).map(([k, n]) => [k, Array.from({ length: n }, (_, i) => `u${i}`)]));
    return {
      sizes: data,
      keys: async () => Object.keys(data),
      delete: async (n) => delete data[n],
      open: async (n) => ({ keys: async () => [...data[n]!], delete: async (r) => ((data[n] = data[n]!.filter((x) => x !== r)), true) }),
    };
  }
  it('cuts an existing 3,000-clip cache to the limit (oldest first) and removes the whole-sentence cache', async () => {
    const store = fakeStore({ [LIGHT_CACHES.clips]: 3000, [LIGHT_CACHES.legacySentences]: 12, 'lingua-worlds-precache-v2': 200 });
    const r = await trimLightCaches(store);
    expect(r.droppedClips).toBe(3000 - LIGHT.clipMaxEntries);
    expect(store.sizes[LIGHT_CACHES.clips]!.length).toBe(LIGHT.clipMaxEntries);
    expect(store.sizes[LIGHT_CACHES.clips]![0]).toBe(`u${3000 - LIGHT.clipMaxEntries}`); // the newest stay
    expect(store.sizes[LIGHT_CACHES.legacySentences]).toBeUndefined();
    expect(store.sizes['lingua-worlds-precache-v2']!.length).toBe(200); // other caches are not touched
    expect(await trimLightCaches(store)).toEqual({ droppedCaches: [], droppedClips: 0 });
  });
});
