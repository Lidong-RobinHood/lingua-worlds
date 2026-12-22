// ADR-0097 on the real packs (ES proof + JA + FR): the course sentences are hosted in pieces. After each finished lesson the
// next one is prepared quietly; with the connection gone, the next lesson still plans from what the device keeps, and the
// device holds only a fraction of the course. (Harness: beginnerOnRamp.test.ts.)
import { describe, expect, it } from 'vitest';
import { ContentUnavailable, LIGHT, SchedulerService, SeedRunner, buildShards, helpLangs, newProfile, piecesTokenizer, seededRng } from '@lw/core';
import type { Clock, ContentContextRow, ContentRemote, ContentUnitRow, FloorContent, LanguagePack } from '@lw/core';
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
const floorOf = async (m: Mod): Promise<FloorContent> => ({ scenes: (await load(m, 'floor/scenes.json')) as FloorContent['scenes'], natural: (await load(m, 'floor/natural.json')) as FloorContent['natural'], culture: (await load(m, 'floor/culture.json')) as FloorContent['culture'] });
const sched = new SchedulerService({ maxIntervalDays: 365, fuzz: false, shortTerm: true });

async function lessonsOffline(mod: Mod, level?: string) {
  let t = Date.UTC(2026, 11, 3, 9);
  const clock: Clock = { now: () => new Date(t), localDayKey: (d) => d.toISOString().slice(0, 10), localHour: (d) => d.getUTCHours() };
  const units0 = (await load(mod, 'seed/units.json')) as ContentUnitRow[];
  const contexts0 = (await load(mod, 'seed/contexts.json')) as ContentContextRow[];
  const built = buildShards({ units: units0, contexts: contexts0, ver: 'v', targetBytes: LIGHT.shardTargetBytes });
  const remote = { offline: false, fetched: 0, index: async () => built.index, shard: async (_l: string, _v: string, n: number) => { if (remote.offline) throw new ContentUnavailable(`piece ${n}`); remote.fetched++; return structuredClone(built.shards[n]!); }, search: async () => undefined };
  const repos = await DexieRepos.open(freshIdb(), remote as ContentRemote);
  const runner = new SeedRunner(repos, sched, clock, seededRng(5));
  const { profile, langs } = newProfile({ id: 'p', now: t, uiLang: 'en', repertoire: [{ lang: 'en', level: 'native', source: 'self', acquisition: 'native' }], packs: [{ manifest: mod.pack.manifest, role: 'study', ...(level ? { selfRatedLevel: level } : {}) }] });
  await repos.core.putProfile(profile);
  for (const l of langs) await repos.core.putProfileLang(l);
  const lang = mod.pack.manifest.lang;
  await runner.ensureContent(lang, mod.contentVersion, async () => ({ units: units0, contexts: [] }), { ver: 'v', index: async () => built.index });
  const [floor, journey, listen, themed, tokenize] = await Promise.all([floorOf(mod), mod.pack.journey?.load(), mod.pack.listen?.load().catch(() => undefined), mod.pack.themes?.load(), piecesTokenizer(mod.pack)]);
  const lessons = [];
  for (const [k, minutes] of [2, 5, 5].entries()) {
    // the lesson is planned with the connection gone: it may only use what the previous lesson's preparation left on the device
    remote.offline = k > 0;
    const plan = await runner.plan({ profileId: 'p', lang, minutes, profile: 'grow', supportLangs: helpLangs(profile), manifest: mod.pack.manifest, floor, ...(themed ? { themes: themed.themes } : {}), ...(journey ? { places: journey.places } : {}), soundOff: false, context: 'home', ...(tokenize ? { tokenize } : {}), ...(listen ? { listen: { content: listen, lang: 'en', tlLang: mod.pack.manifest.bcp47, ...(k === 0 ? { tapsOnly: true } : {}) } } : {}) });
    const items = plan.screen!.items;
    await runner.noteOpeners({ profileId: 'p', lang, sceneIds: items.flatMap((x) => (x.kind === 'opener' ? x.scenes.map((s) => s.id) : [])) });
    lessons.push(plan);
    for (const st of plan.steps) {
      t += 15_000;
      if (st.pretest) await runner.pretest({ step: st, pack: mod.pack, profileId: 'p', sessionId: `s${k}`, response: null, rtMs: 5000 });
      await runner.submit({ step: st, pack: mod.pack, profileId: 'p', sessionId: `s${k}`, profile: 'grow', response: st.task.expected[0] ?? '', confidence: 'sure', rtMs: 7000, hintsUsed: 0, ...(st.pieces ? { format: 'pieces' as const } : {}) });
    }
    await runner.finish({ id: `s${k}`, profileId: 'p', dayKey: clock.localDayKey(clock.now()), startedAt: t, endedAt: t, plannedMinutes: minutes, actualMinutes: minutes, context: 'home', mode: 'screen', langs: [lang], soundOff: false, blocks: [], explanation: [], completed: true, endedEarly: false });
    t += 10 * 60_000;
    remote.offline = false;
    await runner.prepareNext({ profileId: 'p', lang, manifest: mod.pack.manifest }); // quietly, right after the lesson, while online
  }
  const repo = await repos.lang(lang);
  return { lessons, local: (await repo.contextsLocal()).length, total: contexts0.length };
}


describe('hosted sentences on real data (ADR-0097)', { timeout: 120_000 }, () => {
  // a beginner (the on-ramp's scan) for every pack, plus an ES learner who knows a bit (the frontier's pick)
  const cases: [Mod, string | undefined][] = [[es, undefined], [ja, undefined], [fr, undefined], [es, 'B1']];
  for (const [mod, level] of cases) {
    it(`${mod.pack.manifest.id}${level ? ` (${level})` : ''}: lessons 2 and 3 plan offline from what the previous lesson prepared`, async () => {
      const { lessons, local, total } = await lessonsOffline(mod, level);
      for (const plan of lessons) expect(plan.steps.length).toBeGreaterThan(0);
      // the device holds a fraction of a big course (ES 25,000 sentences); a small pack may need most of its few pieces
      if (total > 10_000) expect(local).toBeLessThan(total * 0.2);
    });
  }
});
