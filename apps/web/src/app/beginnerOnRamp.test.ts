// ADR-0088 beginner on-ramp on the real packs (ES proof + JA + FR): a "New to it" learner's first three lessons (the
// 2-minute first lesson, then two 5-minute ones on the same day) with the composed runner, the real seed slices, floor,
// themes, trip places and listening content. Every new unit stays inside the first level band, sentences are short
// when the unit has a short one, every recall offers word pieces, and no lesson of the day opens with a scene an earlier
// one already showed. An "I know a bit" learner is not on the on-ramp.
import { describe, expect, it } from 'vitest';
import { ONRAMP, SchedulerService, SeedRunner, helpLangs, isHeldOutFor, newProfile, onRampCeiling, piecesTokenizer, seededRng, sentenceTokens } from '@lw/core';
import type { Clock, ContentContextRow, ContentUnitRow, FloorContent, LanguagePack } from '@lw/core';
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

async function firstLessons(mod: Mod, level?: string) {
  let t = Date.UTC(2026, 11, 3, 9);
  const clock: Clock = { now: () => new Date(t), localDayKey: (d) => d.toISOString().slice(0, 10), localHour: (d) => d.getUTCHours() };
  const repos = await DexieRepos.open(freshIdb());
  const runner = new SeedRunner(repos, sched, clock, seededRng(5));
  const { profile, langs } = newProfile({ id: 'p', now: t, uiLang: 'en', repertoire: [{ lang: 'en', level: 'native', source: 'self', acquisition: 'native' }], packs: [{ manifest: mod.pack.manifest, role: 'study', ...(level ? { selfRatedLevel: level } : {}) }] });
  await repos.core.putProfile(profile);
  for (const l of langs) await repos.core.putProfileLang(l);
  const lang = mod.pack.manifest.lang;
  await runner.ensureContent(lang, mod.contentVersion, async () => ({ units: (await load(mod, 'seed/units.json')) as ContentUnitRow[], contexts: (await load(mod, 'seed/contexts.json')) as ContentContextRow[] }));
  const [floor, journey, listen, themed, tokenize] = await Promise.all([floorOf(mod), mod.pack.journey?.load(), mod.pack.listen?.load().catch(() => undefined), mod.pack.themes?.load(), piecesTokenizer(mod.pack)]);
  const lessons = [];
  for (const [k, minutes] of [2, 5, 5].entries()) {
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
  }
  const repo = await repos.lang(lang);
  const units = new Map((await repo.listUnits()).map((u) => [u.id, u]));
  return { lessons, units, repo, tokens: (text: string) => sentenceTokens(text, tokenize) };
}

describe('beginner on-ramp on real data (ADR-0088)', { timeout: 60_000 }, () => {
  for (const mod of [es, ja, fr] as Mod[]) {
    const id = mod.pack.manifest.id;
    it(`${id} "New to it": first 3 lessons — easy units, short sentences, pieces everywhere, no scene twice`, async () => {
      const { lessons, units, repo, tokens } = await firstLessons(mod);
      const ceiling = onRampCeiling(mod.pack.manifest.levels);
      const openers: string[] = [];
      let fresh = 0;
      for (const plan of lessons) {
        expect(plan.onRamp).toBe(true);
        for (const it of plan.screen!.items) {
          if (it.kind === 'opener') openers.push(...it.scenes.map((s) => s.id));
          if (it.kind !== 'new' && it.kind !== 'review') continue;
          const st = it.step;
          expect(st.pieces, `${st.task.unitId}: pieces on every recall`).toBeDefined();
          if (st.pretest) expect(st.pretestPieces, `${st.task.unitId}: pieces on the guess-first card`).toBeDefined();
          if (it.kind !== 'new') continue;
          fresh++;
          expect(units.get(st.task.unitId)!.difficulty, `${st.task.unitId} above the first band`).toBeLessThanOrEqual(ceiling);
          // a first production answer (W) uses the unit's own register only (ALGORITHMS §5)
          const own = st.task.facet === 'W' ? (units.get(st.task.unitId)!.register ?? 'neutral') : undefined;
          const practice = (await repo.contextsForUnit(st.task.unitId)).filter((c) => !isHeldOutFor(c, st.task.unitId) && (!own || c.register === own));
          const best = Math.min(...practice.map((c) => tokens(c.text)));
          if (best <= ONRAMP.maxTokens) expect(tokens(st.task.text), `${st.task.unitId}: "${st.task.text}"`).toBeLessThanOrEqual(ONRAMP.maxTokens);
        }
      }
      expect(fresh).toBeGreaterThan(0);
      expect(new Set(openers).size, `openers ${openers.join(', ')}`).toBe(openers.length);
    });
  }
  it('an "I know a bit" learner (the first level label) is not on the on-ramp', async () => {
    const { lessons } = await firstLessons(es as Mod, es.pack.manifest.levels[0]!.label);
    expect(lessons[0]!.onRamp).toBeUndefined();
  });
});
