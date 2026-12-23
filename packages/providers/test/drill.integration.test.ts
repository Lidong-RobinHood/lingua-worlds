// ADR-0064 ES proof at service level (golden rule 2): "Your mistakes" from the review log, "Practise these" in another
// context, Library level rounds and the level-limited quiz draw only that level's units, and the level test (the
// §26.2 challenge over the level's band) never writes mastery.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DrillService, PlacementService, QuizService, SchedulerService, SeedRunner, entryFacet, introduceUnit, levelBand, levelUnitIds, libraryLevelOf, makeChecker, seedUnitOf, seededRng } from '@lw/core';
import type { Clock, ContentContextRow, ContentUnitRow, LanguagePack, LibraryLevelBand, NormaliseResult, PackManifestLite, PackQuiz } from '@lw/core';
import { DexieRepos } from '../src';
import { freshIdb } from './helpers';

const root = resolve(__dirname, '../../packs/es/content');
const units = JSON.parse(readFileSync(resolve(root, 'seed/units.json'), 'utf8')) as ContentUnitRow[];
const contexts = JSON.parse(readFileSync(resolve(root, 'seed/contexts.json'), 'utf8')) as ContentContextRow[];
const levels = (JSON.parse(readFileSync(resolve(root, 'library/meta.json'), 'utf8')) as { levels: LibraryLevelBand[] }).levels;
const LANG = units[0]!.id.split('.')[0]!;
const norm = (s: string): NormaliseResult => {
  const strict = s.normalize('NFC').toLowerCase().trim();
  return { strict, folded: strict.normalize('NFD').replace(/\p{M}/gu, '') };
};
const manifest = {
  id: LANG, lang: LANG, bcp47: LANG, displayName: {}, tier: 'pilot', supportLanguages: ['en'], lexemeEntry: 'read', releaseSlices: [], levels: [], levelsReceptionOnly: false,
  frontier: { targetSuccess: 0.85, band: [0.8, 0.9], widenTo: [0.7, 0.95], prereqThreshold: 0.7, thetaMax: 108, skillOffsets: { reading: 0, written_production: 6 }, skillOffsetOverrides: {} }, copy: { almost: '…' },
} as unknown as PackManifestLite;
const pack: LanguagePack = { manifest, text: { typography: { display: (s) => s }, normalise: norm }, check: makeChecker(norm) } as LanguagePack;
const sched = new SchedulerService({ maxIntervalDays: 365, fuzz: false, shortTerm: true });
const H = 3_600_000;

async function setup(seed: number) {
  let t = Date.UTC(2026, 11, 1, 9);
  const clock: Clock = { now: () => new Date(t), localDayKey: (d) => d.toISOString().slice(0, 10) };
  const repos = await DexieRepos.open(freshIdb());
  const rng = seededRng(seed);
  const runner = new SeedRunner(repos, sched, clock, rng);
  await runner.ensureContent(LANG, 'v1', async () => ({ units, contexts }));
  const repo = await repos.lang(LANG);
  const drill = new DrillService(repos, runner, sched, clock, rng);
  /** Introduces units (their cards, as a lesson would) without evidence. */
  const meet = async (ids: string[]) => repo.putCards(ids.flatMap((id) => introduceUnit(seedUnitOf(units.find((u) => u.id === id)!), 'p1', clock.now())));
  return { repos, repo, runner, drill, clock, meet, advance: (ms: number) => (t += ms) };
}

/** Grammar units with ≥ 3 practice contexts, one per cluster. */
const grammarWithContexts = (n: number) => {
  const seen = new Set<string | undefined>();
  return units.filter((u) => u.kind === 'grammar' && contexts.filter((c) => c.unitIds[0] === u.id && !c.heldOut).length >= 3 && !seen.has(u.clusterId) && seen.add(u.clusterId)).slice(0, n);
};

describe('ADR-0064 on the ES fixture', () => {
  it('lists recent misses with what was written and the right forms; "Practise these" asks another context; a right answer there fixes it', async () => {
    const { runner, drill, meet, advance, repo } = await setup(1);
    const gs = grammarWithContexts(3);
    expect(new Set(gs.map((g) => g.clusterId)).size).toBeGreaterThan(1);
    await meet(gs.map((g) => g.id));
    const missed = new Map<string, string>();
    for (const g of gs) {
      const task = (await runner.taskForUnit({ profileId: 'p1', lang: LANG, unit: seedUnitOf(g), facet: 'W', supportLangs: ['en'] }))!;
      advance(60_000);
      const r = await runner.submit({ step: { task }, pack, profileId: 'p1', sessionId: 's1', profile: 'grow', response: 'zzz', confidence: 'unsure', rtMs: 6000, hintsUsed: 0 });
      expect(r.check.correct).toBe(false);
      missed.set(g.id, task.contextId);
    }
    const list = await drill.mistakes({ profileId: 'p1', lang: LANG, supportLangs: ['en'] });
    expect(list.map((v) => v.unitId).sort()).toEqual(gs.map((g) => g.id).sort());
    for (const v of list) {
      expect(v.status).toBe('open');
      expect(v.misses[0]!.typed).toBe('zzz');
      expect(v.misses[0]!.task!.contextId).toBe(missed.get(v.unitId));
      expect(v.misses[0]!.task!.expected.length).toBeGreaterThan(0);
      expect(v.intro.meaning).not.toBe('');
    }
    // the newest group first
    expect(list[0]!.unitId).toBe(gs[2]!.id);

    for (let seed = 0; seed < 5; seed++) {
      const round = await drill.mistakeRound({ profileId: 'p1', lang: LANG, supportLangs: ['en'] });
      expect(round.steps.length).toBe(gs.length);
      expect(round.mixed).toBe(true);
      for (const st of round.steps) {
        expect(st.task.contextId).not.toBe(missed.get(st.task.unitId));
        const was = contexts.find((c) => c.id === missed.get(st.task.unitId))!.text;
        expect(st.task.text).not.toBe(was);
      }
    }
    const round = await drill.mistakeRound({ profileId: 'p1', lang: LANG, supportLangs: ['en'] });
    const first = round.steps[0]!;
    advance(H);
    const ok = await runner.submit({ step: first, pack, profileId: 'p1', sessionId: round.sessionId, profile: 'grow', response: first.task.expected[0]!, confidence: 'sure', rtMs: 5000, hintsUsed: 0 });
    expect(ok.check.correct).toBe(true);
    expect(ok.event.kind).toBe('review');
    const after = await drill.mistakes({ profileId: 'p1', lang: LANG, supportLangs: ['en'] });
    expect(after.find((v) => v.unitId === first.task.unitId)!.status).toBe('fixed');
    // the round stored nothing but normal review events (no new tables, no reasons)
    expect((await repo.listEvents('p1')).every((e) => e.kind === 'review')).toBe(true);
    expect(await repo.listMastery('p1')).toEqual([]);
  });

  it('a round from one cluster is not a mixed block: its answers are never mastery-eligible (§8.1 rule 6)', async () => {
    const { runner, meet, advance } = await setup(3);
    const g = grammarWithContexts(1)[0]!;
    await meet([g.id]);
    const task = (await runner.taskForUnit({ profileId: 'p1', lang: LANG, unit: seedUnitOf(g), facet: 'W', supportLangs: ['en'] }))!;
    advance(10 * 24 * H);
    const single = await runner.submit({ step: { task }, pack, profileId: 'p1', sessionId: 'r1', profile: 'grow', response: task.expected[0]!, confidence: 'sure', rtMs: 4000, hintsUsed: 0, singleCluster: true });
    expect(single.check.correct).toBe(true);
    expect(single.event.rating).toBeGreaterThan(1);
    expect(single.event.masteryEligible).toBe(false);
  });

  it('level rounds draw only met units of that level and part; the level quiz too; units not met are counted, not asked', async () => {
    const { drill, meet, repos } = await setup(4);
    const label = levels[0]!.label;
    const inLevel = new Set(levelUnitIds(units, levels, label));
    const gram = units.filter((u) => inLevel.has(u.id) && u.kind === 'grammar');
    const words = units.filter((u) => inLevel.has(u.id) && u.kind === 'lexeme');
    const other = units.filter((u) => !inLevel.has(u.id)).slice(0, 5);
    expect(gram.length).toBeGreaterThan(3);
    await meet([...gram.slice(0, 6), ...words.slice(0, 6), ...other].map((u) => u.id));
    const g = await drill.levelRound({ profileId: 'p1', lang: LANG, supportLangs: ['en'], levels, label, part: 'grammar' });
    expect(g.steps.length).toBeGreaterThan(0);
    for (const st of g.steps) expect(gram.slice(0, 6).map((u) => u.id)).toContain(st.task.unitId);
    expect(g.met).toBe(6);
    expect(g.notMet).toBe(gram.length - 6);
    const w = await drill.levelRound({ profileId: 'p1', lang: LANG, supportLangs: ['en'], levels, label, part: 'words' });
    for (const st of w.steps) {
      expect(words.slice(0, 6).map((u) => u.id)).toContain(st.task.unitId);
      expect(st.task.facet).toBe(entryFacet(seedUnitOf(units.find((u) => u.id === st.task.unitId)!)));
    }
    // the quiz with a level filter: only that level's met grammar units
    const rng = seededRng(9);
    const clock: Clock = { now: () => new Date(Date.UTC(2026, 11, 2)), localDayKey: (d) => d.toISOString().slice(0, 10) };
    const quiz = new QuizService(repos, sched, clock, rng, async () => 'd');
    const items = [...gram, ...other.filter((u) => u.kind === 'grammar')].map((u) => ({ id: `q.${u.id}`, unitId: u.id, type: 'particle', before: 'x', after: 'y', options: ['a', 'b'], answer: 0, explain: { en: 'e' }, review: 'ai-draft' }));
    const pq = { join: ' ', items } as unknown as PackQuiz;
    const built = await quiz.build({ profileId: 'p1', lang: LANG, quiz: pq, level: { label, levels } });
    expect(built.questions.length).toBeGreaterThan(0);
    for (const q of built.questions) expect(inLevel.has(q.item.unitId)).toBe(true);
  });

  it('"start new ones of this level": a lesson plan limited to one level and part (reviews and new units), without audits', async () => {
    const { runner, meet } = await setup(6);
    const label = levels[1]!.label;
    const inLevel = new Set(levelUnitIds(units, levels, label, 'grammar'));
    await meet(units.filter((u) => !inLevel.has(u.id)).slice(0, 8).map((u) => u.id));
    for (const m of [undefined, manifest]) {
      const plan = await runner.plan({ profileId: 'p1', lang: LANG, minutes: 5, profile: 'grow', supportLangs: ['en'], ...(m ? { manifest: m } : {}), focus: { levels, label, part: 'grammar' } });
      expect(plan.steps.length).toBeGreaterThan(0);
      for (const st of plan.steps) expect(inLevel.has(st.task.unitId)).toBe(true);
      expect(plan.steps.some((st) => st.audit)).toBe(false);
    }
  });

  it('"Test this level" is the §26.2 challenge over the level band: only that level\'s units, challenge events, never mastery', async () => {
    const { runner, repo, repos, clock, advance } = await setup(5);
    const placement = new PlacementService(repos, runner, clock, seededRng(55));
    const label = levels[1]!.label;
    const band = levelBand(label, levels, 108);
    const start = await placement.startChallenge({ profileId: 'p1', lang: LANG, manifest, scope: { band }, supportLangs: ['en'] });
    expect(start.status).toBe('ready');
    if (start.status !== 'ready') return;
    expect(start.items.length).toBeGreaterThan(0);
    const answers = [];
    for (const it of start.items) {
      expect(libraryLevelOf(units.find((u) => u.id === it.item.unitId)!.difficulty, levels)).toBe(label);
      advance(5000);
      answers.push(await placement.answerChallenge({ item: it.item, task: it.task, pack, profileId: 'p1', sessionId: 'c1', response: it.task.expected[0]!, confidence: 'sure', rtMs: 3000 }));
    }
    await placement.finishChallenge({ profileId: 'p1', lang: LANG, scope: { band }, scopeKey: start.scopeKey, answers });
    const events = await repo.listEvents('p1');
    expect(events.every((e) => e.kind === 'challenge' && !e.masteryEligible)).toBe(true);
    expect(await repo.listMastery('p1')).toEqual([]);
  }, 30_000);
});
