// TEST_PLAN §4.5 item 5 (binding from M2a, real data) + ES proof row of §8: the composed runner with the real seed
// slices and floor starter sets. Owner profile: JLPT N2 (ja) + CEFR B1 (fr), study packs ja + fr → the first 5- and
// 15-minute plans contain ≥ 1 new grammar unit and a complete floor report from the starter set (sound on and off).
// ES learner profile (A1): same floor checks on the ES fixture, plus an ES trial pack never entering the owner's plans.
import { describe, expect, it } from 'vitest';
import { SchedulerService, SeedRunner, helpLangs, newProfile, seededRng } from '@lw/core';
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
const T = Date.UTC(2026, 11, 3, 9);
const clock: Clock = { now: () => new Date(T), localDayKey: (d) => d.toISOString().slice(0, 10), localHour: (d) => d.getUTCHours() };
const sched = new SchedulerService({ maxIntervalDays: 365, fuzz: false, shortTerm: true });

async function setup(packs: { mod: Mod; role: 'study' | 'trial'; level?: string }[]) {
  const repos = await DexieRepos.open(freshIdb());
  const runner = new SeedRunner(repos, sched, clock, seededRng(5));
  const { profile, langs } = newProfile({
    id: 'owner', now: T, uiLang: 'de',
    repertoire: [{ lang: 'zh', level: 'native', source: 'self', acquisition: 'native' }, { lang: 'de', level: 'native', source: 'self', acquisition: 'native' }, { lang: 'en', level: 'native', source: 'self', acquisition: 'native' }],
    packs: packs.map((p) => ({ manifest: p.mod.pack.manifest, role: p.role, ...(p.level ? { selfRatedLevel: p.level } : {}) })),
  });
  await repos.core.putProfile(profile);
  for (const l of langs) await repos.core.putProfileLang(l);
  for (const p of packs) await runner.ensureContent(p.mod.pack.manifest.lang, p.mod.contentVersion, async () => ({ units: (await load(p.mod, 'seed/units.json')) as ContentUnitRow[], contexts: (await load(p.mod, 'seed/contexts.json')) as ContentContextRow[] }));
  return { repos, runner, profile };
}

async function checkPlan(runner: SeedRunner, mod: Mod, minutes: number, soundOff: boolean, wantGrammar: boolean) {
  const floor = await floorOf(mod);
  const plan = await runner.plan({ profileId: 'owner', lang: mod.pack.manifest.lang, minutes, profile: 'grow', supportLangs: helpLangs({ uiLang: 'de' }), manifest: mod.pack.manifest, floor, soundOff });
  const screen = plan.screen!;
  for (const s of ['voiceFirst', 'scene', 'natural', 'culture', 'output'] as const) expect(screen.floor.slots[s], `${mod.pack.manifest.id} ${minutes} min slot ${s}`).toBeDefined();
  if (soundOff) expect(screen.floor.voiceFirst).toBe('text-fallback');
  for (const it of screen.items) {
    if (it.kind === 'opener') for (const s of it.scenes) expect(floor.scenes.map((x) => x.id)).toContain(s.id);
    if (it.kind === 'natural') for (const n of it.items) expect(floor.natural.map((x) => x.id)).toContain(n.id);
    if (it.kind === 'culture') expect(floor.culture.map((x) => x.id)).toContain(it.item.id);
  }
  const newGrammar = screen.items.filter((x) => x.kind === 'new' && x.step.intro?.kind === 'grammar').length;
  if (wantGrammar) expect(newGrammar, `${mod.pack.manifest.id} ${minutes} min new grammar`).toBeGreaterThanOrEqual(1);
  return plan;
}

describe('owner profile on real data (TEST_PLAN §4.5 item 5)', () => {
  for (const [mod, level] of [[ja, 'N2'], [fr, 'B1']] as const) {
    for (const minutes of [5, 15]) {
      it(`${mod.pack.manifest.id} ${level}: first ${minutes}-minute plan has new grammar and a complete floor (sound on and off)`, async () => {
        const { runner } = await setup([{ mod: ja, role: 'study', level: 'N2' }, { mod: fr, role: 'study', level: 'B1' }]);
        await checkPlan(runner, mod, minutes, false, true);
        await checkPlan(runner, mod, minutes, true, true);
      });
    }
  }
});

// full ES content (words 1–4,000): loading 25k sentences into the test DB takes seconds
describe('ES proof (TEST_PLAN §8, M2a row)', { timeout: 30_000 }, () => {
  it('ES learner (A1): 2/5/15-minute floors complete from the ES starter set, incl. sound off', async () => {
    const { runner } = await setup([{ mod: es, role: 'study', level: 'A1' }]);
    for (const minutes of [2, 5, 15]) for (const soundOff of [false, true]) await checkPlan(runner, es, minutes, soundOff, false);
  });
  it('an ES trial pack never enters the owner plans; ja/fr plans only hold their own units', async () => {
    const { runner } = await setup([{ mod: ja, role: 'study', level: 'N2' }, { mod: fr, role: 'study', level: 'B1' }, { mod: es, role: 'trial' }]);
    for (const mod of [ja, fr])
      for (const minutes of [2, 5, 15]) {
        const plan = await checkPlan(runner, mod, minutes, false, false);
        const ids = plan.screen!.items.flatMap((x) => (x.kind === 'review' || x.kind === 'new' ? [x.step.task.unitId] : []));
        expect(ids.length).toBeGreaterThan(0);
        expect(ids.every((id) => id.startsWith(`${mod.pack.manifest.id}.`))).toBe(true);
      }
  });
});
