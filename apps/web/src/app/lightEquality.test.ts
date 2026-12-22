// ADR-0097: nothing gets narrower because the sentences live on the web. On the real packs (ES proof, FR, JA), a learner who
// has met 300 units: with a full install (every sentence on the device) and with a slim install (none on the device, the
// pieces fetched on demand) the same seed gives the same Revise round (units, sentences, the re-ask), the same exam
// questions and the same reader list; offline the slim install uses what it holds and says "needs internet" only when
// nothing fits.
import { describe, expect, it } from 'vitest';
import { ContentUnavailable, DrillService, LIGHT, MockExamService, ReaderService, SchedulerService, SeedRunner, buildShards, introduceUnit, isContentUnavailable, seedUnitOf, seededRng } from '@lw/core';
import type { CardRow, Clock, ContentContextRow, ContentRemote, ContentUnitRow, FloorContent, LanguagePack } from '@lw/core';
import { DexieRepos } from '@lw/providers';
import * as es from '@lw/pack-es';
import * as fr from '@lw/pack-fr';
import * as ja from '@lw/pack-ja';
import { freshIdb } from '../../../../packages/providers/test/helpers';

type Mod = { pack: LanguagePack; contentVersion: string; seedFiles: Record<string, () => Promise<unknown>> };
const load = async (m: Mod, path: string) => {
  const x = (await m.seedFiles[path]!()) as { default?: unknown[] } | unknown[];
  return (Array.isArray(x) ? x : (x.default ?? [])) as unknown[];
};
const sched = new SchedulerService({ maxIntervalDays: 365, fuzz: false, shortTerm: true });
const DAY = 86_400_000;
const NOW = Date.UTC(2026, 11, 20, 9);
const clock: Clock = { now: () => new Date(NOW), localDayKey: (d) => d.toISOString().slice(0, 10), localHour: (d) => d.getUTCHours() };

async function install(mod: Mod, slim: boolean) {
  const lang = mod.pack.manifest.lang;
  const units = (await load(mod, 'seed/units.json')) as ContentUnitRow[];
  const contexts = (await load(mod, 'seed/contexts.json')) as ContentContextRow[];
  const built = buildShards({ units, contexts, ver: 'v', targetBytes: LIGHT.shardTargetBytes });
  const remote = {
    offline: false,
    index: async () => built.index,
    shard: async (_l: string, _v: string, n: number) => {
      if (remote.offline) throw new ContentUnavailable(`piece ${n}`);
      return structuredClone(built.shards[n]!);
    },
    reader: async (_l: string, _v: string, k: number) => {
      if (remote.offline) throw new ContentUnavailable(`reader ${k}`);
      return structuredClone(built.reader[k]!);
    },
    search: async () => undefined,
  };
  const repos = await DexieRepos.open(freshIdb(), slim ? (remote as ContentRemote) : undefined);
  const rng = seededRng(7);
  const runner = new SeedRunner(repos, sched, clock, rng);
  if (slim) await runner.ensureContent(lang, mod.contentVersion, async () => ({ units, contexts: [] }), { ver: 'v', index: async () => built.index });
  else await runner.ensureContent(lang, mod.contentVersion, async () => ({ units, contexts }));
  const repo = await repos.lang(lang);
  // a learner who has met 300 units (or all of a small pack), with a spread of memory strength
  const rows = (await repo.listUnits()).slice(0, 300);
  const cards: CardRow[] = [];
  rows.forEach((u, k) => {
    for (const c of introduceUnit(seedUnitOf(u), 'p1', new Date(NOW - 40 * DAY))) cards.push({ ...c, status: 'active', state: 2, reps: 2, stability: 2 + (k % 5), lastReview: NOW - ((k % 30) + 1) * DAY, due: NOW + (k % 7) * DAY });
  });
  await repo.putCards(cards);
  if (slim) await repo.pruneContexts(new Set());
  const drill = new DrillService(repos, runner, sched, clock, rng);
  return { lang, repos, repo, runner, drill, remote, units, contexts, floor: { scenes: [], natural: [], culture: [] } as unknown as FloorContent, mod };
}

const stepsOf = (r: { steps: { task: { unitId: string; facet: string; contextId: string; text?: string } }[] }) => r.steps.map((s) => [s.task.unitId, s.task.facet, s.task.contextId]);

describe('slim install = full install (ADR-0097)', { timeout: 240_000 }, () => {
  for (const mod of [es, fr, ja] as Mod[]) {
    it(`${mod.pack.manifest.id}: Revise round and re-ask, exam questions and reader list are the same; offline uses the device`, async () => {
      const full = await install(mod, false);
      const slim = await install(mod, true);
      expect((await slim.repo.contextsLocal()).length).toBe(0);
      const args = (x: typeof full) => ({ profileId: 'p1', lang: x.lang, supportLangs: ['en'] });

      // Revise: same units, facets and sentences, and the re-ask in another sentence
      const rf = await full.drill.reviseRound(args(full));
      const rs = await slim.drill.reviseRound(args(slim));
      expect(rf.steps.length).toBeGreaterThan(0);
      expect(stepsOf(rs)).toEqual(stepsOf(rf));
      expect(rs.met).toBe(rf.met);
      expect(rs.useful).toBe(rf.useful);
      const first = rf.steps[0]!.task;
      const retry = (x: typeof full) => x.drill.reviseRetry({ ...args(x), unitId: first.unitId, facet: first.facet, contextId: first.contextId });
      expect((await retry(slim))?.task.contextId).toBe((await retry(full))?.task.contextId);

      // the exam: the same questions (units and sentences); the wrong options come from the sentences the device holds
      const exam = async (x: typeof full) => (await new MockExamService(x.repos, clock, seededRng(3), async () => 'd').build({ profileId: 'p1', lang: x.lang })).items.map((i) => [i.unitId, i.contextId, i.answer]);
      expect(await exam(slim)).toEqual(await exam(full));

      // the reader: the same first example sentences in the same order, and the same count
      const reader = async (x: typeof full) => {
        const svc = new ReaderService(x.repos, sched, clock, seededRng(5), async () => 'd');
        const texts = await svc.texts(x.lang, x.floor, undefined, { upTo: 60 });
        return { ids: texts.filter((t) => t.source === 'context').map((t) => t.id).slice(0, 60), total: await svc.contextTotal(x.lang) };
      };
      const [rd1, rd2] = [await reader(full), await reader(slim)];
      expect(rd2.ids).toEqual(rd1.ids);
      expect(rd2.total).toBe(rd1.total);

      // offline: the slim device still has what the online round brought; a unit that is not there is skipped for one that is
      slim.remote.offline = true;
      const again = await slim.drill.reviseRound(args(slim));
      expect(again.steps.length).toBeGreaterThan(0);
      // with nothing on the device at all, one calm line (ContentUnavailable)
      await slim.repo.pruneContexts(new Set());
      const none = await slim.drill.reviseRound(args(slim)).then(() => undefined, (e: unknown) => e);
      expect(isContentUnavailable(none)).toBe(true);
    });
  }
});
