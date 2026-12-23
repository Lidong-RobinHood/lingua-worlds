// ADR-0096 Revise on the ES fixture (golden rule 2): one round over everything met, weakest first, open mistakes mixed
// in, a unit once, never a new unit; its answers are the normal evidence of the other drills but never mastery-eligible;
// the card cache is reproduced by replaying the log (rule 5); "nothing useful left" is said, not drilled.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DrillService, REVISE, ReplayService, SchedulerService, SeedRunner, introduceUnit, makeChecker, seedUnitOf, seededRng } from '@lw/core';
import type { Clock, ContentContextRow, ContentUnitRow, LanguagePack, NormaliseResult, PackManifestLite } from '@lw/core';
import { DexieRepos } from '../src';
import { freshIdb } from './helpers';

const root = resolve(__dirname, '../../packs/es/content');
const units = JSON.parse(readFileSync(resolve(root, 'seed/units.json'), 'utf8')) as ContentUnitRow[];
const contexts = JSON.parse(readFileSync(resolve(root, 'seed/contexts.json'), 'utf8')) as ContentContextRow[];
const LANG = units[0]!.id.split('.')[0]!;
const norm = (s: string): NormaliseResult => {
  const strict = s.normalize('NFC').toLowerCase().trim();
  return { strict, folded: strict.normalize('NFD').replace(/\p{M}/gu, '') };
};
const manifest = { id: LANG, lang: LANG, bcp47: LANG, displayName: {}, tier: 'pilot', supportLanguages: ['en'], lexemeEntry: 'read', releaseSlices: [], levels: [], levelsReceptionOnly: false, frontier: { targetSuccess: 0.85, band: [0.8, 0.9], widenTo: [0.7, 0.95], prereqThreshold: 0.7, thetaMax: 108, skillOffsets: { reading: 0, written_production: 6 }, skillOffsetOverrides: {} }, copy: { almost: '…' } } as unknown as PackManifestLite;
const pack: LanguagePack = { manifest, text: { typography: { display: (s) => s }, normalise: norm }, check: makeChecker(norm) } as LanguagePack;
const sched = new SchedulerService({ maxIntervalDays: 365, fuzz: false, shortTerm: true });
const DAY = 86_400_000;

const withContexts = (kind: string, n: number) => {
  const seen = new Set<string | undefined>();
  return units.filter((u) => u.kind === kind && contexts.filter((c) => c.unitIds[0] === u.id && !c.heldOut && !c.heldOutFor?.length).length >= 3 && (u.clusterId === undefined || (!seen.has(u.clusterId) && seen.add(u.clusterId)))).slice(0, n);
};

async function setup(seed: number) {
  let t = Date.UTC(2026, 11, 1, 9);
  const clock: Clock = { now: () => new Date(t), localDayKey: (d) => d.toISOString().slice(0, 10) };
  const repos = await DexieRepos.open(freshIdb());
  const rng = seededRng(seed);
  const runner = new SeedRunner(repos, sched, clock, rng);
  await runner.ensureContent(LANG, 'v1', async () => ({ units, contexts }));
  const repo = await repos.lang(LANG);
  const drill = new DrillService(repos, runner, sched, clock, rng);
  const advance = (ms: number) => (t += ms);
  /** Meets a unit the way a lesson does (its cards) and answers it once right, so it has a memory state to rank. */
  const meetAndAnswer = async (u: ContentUnitRow, correct = true) => {
    await repo.putCards(introduceUnit(seedUnitOf(u), 'p1', clock.now()));
    const facet = u.kind === 'grammar' ? 'W' : 'R';
    const task = (await runner.taskForUnit({ profileId: 'p1', lang: LANG, unit: seedUnitOf(u), facet, supportLangs: ['en'] }))!;
    advance(60_000);
    await runner.submit({ step: { task }, pack, profileId: 'p1', sessionId: 'lesson', profile: 'grow', response: correct ? task.expected[0]! : 'zzz', confidence: 'sure', rtMs: 4000, hintsUsed: 0 });
  };
  return { repos, repo, runner, drill, clock, advance, meetAndAnswer };
}

describe('ADR-0096 Revise on the ES fixture', { timeout: 120_000 }, () => {
  it('draws only met units (words and grammar), once each, weakest first; never a new unit', async () => {
    const { drill, meetAndAnswer, advance, repo } = await setup(1);
    const met = [...withContexts('grammar', 4), ...withContexts('lexeme', 4)];
    for (const u of met) await meetAndAnswer(u);
    advance(30 * DAY);
    const unmet = units.filter((u) => !met.includes(u)).slice(0, 10);
    const round = await drill.reviseRound({ profileId: 'p1', lang: LANG, supportLangs: ['en'] });
    expect(round.steps.length).toBe(REVISE.items);
    const ids = round.steps.map((s) => s.task.unitId);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(met.map((u) => u.id)).toContain(id);
    for (const u of unmet) expect(ids).not.toContain(u.id);
    expect(round.met).toBe(met.length);
    expect(Object.keys(round.labels).sort()).toEqual([...ids].sort());
    // the kinds are mixed (words and grammar, across clusters)
    expect(new Set(ids.map((id) => units.find((u) => u.id === id)!.kind)).size).toBe(2);
    // weakest first: retrievability never goes down along the round
    const cards = await repo.listCards('p1');
    const rs = ids.map((id) => sched.retrievability(cards.find((c) => c.unitId === id && c.status === 'active' && c.facet === (units.find((u) => u.id === id)!.kind === 'grammar' ? 'W' : 'R'))!, new Date(Date.UTC(2026, 11, 31, 9))));
    for (let k = 1; k < rs.length; k++) expect(rs[k - 1]!).toBeLessThanOrEqual(rs[k]! + 1e-9);
    // deterministic: the same seed and the same history give the same round (Clock and Rng are injected)
    const twin = await setup(1);
    for (const u of met) await twin.meetAndAnswer(u);
    twin.advance(30 * DAY);
    const again = await twin.drill.reviseRound({ profileId: 'p1', lang: LANG, supportLangs: ['en'] });
    expect(again.steps.map((s) => `${s.task.unitId}|${s.task.contextId}`)).toEqual(round.steps.map((s) => `${s.task.unitId}|${s.task.contextId}`));
  });

  it('mixes open mistakes in (another sentence than the missed one); says so when nothing useful is left', async () => {
    const { drill, meetAndAnswer, advance, runner } = await setup(2);
    const gs = withContexts('grammar', 3);
    const ws = withContexts('lexeme', 6);
    for (const u of [...gs, ...ws]) await meetAndAnswer(u);
    // a miss on a grammar unit, answered just now: strong again, but an open mistake
    const task = (await runner.taskForUnit({ profileId: 'p1', lang: LANG, unit: seedUnitOf(gs[0]!), facet: 'W', supportLangs: ['en'] }))!;
    advance(5 * DAY);
    await runner.submit({ step: { task }, pack, profileId: 'p1', sessionId: 's', profile: 'grow', response: 'zzz', confidence: 'unsure', rtMs: 5000, hintsUsed: 0 });
    advance(60_000);
    const round = await drill.reviseRound({ profileId: 'p1', lang: LANG, supportLangs: ['en'] });
    const mine = round.steps.find((s) => s.task.unitId === gs[0]!.id);
    expect(mine).toBeDefined();
    expect(mine!.task.contextId).not.toBe(task.contextId);
    // nothing met at all: empty and met 0
    const empty = await (await setup(3)).drill.reviseRound({ profileId: 'p1', lang: LANG, supportLangs: ['en'] });
    expect(empty).toMatchObject({ steps: [], met: 0, useful: 0 });
  });

  it('everything strong and no open mistake: no round, useful 0 (honest "nothing to revise")', async () => {
    const { drill, meetAndAnswer } = await setup(4);
    for (const u of withContexts('lexeme', 3)) await meetAndAnswer(u);
    const round = await drill.reviseRound({ profileId: 'p1', lang: LANG, supportLangs: ['en'] });
    expect(round.met).toBe(3);
    expect(round.useful).toBe(0);
    expect(round.steps).toEqual([]);
  });

  it('answers are normal evidence but never mastery-eligible; pieces count Hard at 0.5; the log replays to the card cache; a retry is another sentence', async () => {
    const { drill, runner, repo, meetAndAnswer, advance } = await setup(5);
    const met = [...withContexts('grammar', 3), ...withContexts('lexeme', 3)];
    for (const u of met) await meetAndAnswer(u);
    advance(20 * DAY);
    const round = await drill.reviseRound({ profileId: 'p1', lang: LANG, supportLangs: ['en'] });
    await runner.offerPieces({ pack, profileId: 'p1', supportLangs: ['en'], steps: round.steps, kind: 'review' });
    const piecesAt = round.steps.findIndex((st, k) => k !== 1 && !!st.pieces);
    expect(piecesAt, 'fragile reviews on screen are offered word pieces').toBeGreaterThanOrEqual(0);
    const results = [];
    for (const [k, step] of round.steps.entries()) {
      advance(30_000);
      const asPieces = k === piecesAt;
      const right = k !== 1;
      const r = await runner.submit({ step, pack, profileId: 'p1', sessionId: round.sessionId, profile: 'grow', response: right ? step.task.expected[0]! : '', confidence: right ? 'sure' : 'unsure', rtMs: 4000, hintsUsed: 0, context: 'home', neverEligible: true, ...(asPieces ? { format: 'pieces' as const } : {}) });
      expect(r.event.kind).toBe('review');
      expect(r.event.masteryEligible).toBe(false);
      if (asPieces) {
        expect(r.event.taskFormat).toBe('pieces');
        expect(r.event.evidenceWeight).toBe(0.5);
        expect(r.event.rating).toBe(2);
      }
      results.push(r);
    }
    expect(results[1]!.check.correct).toBe(false);
    // the missed item comes back once, in another sentence
    const missed = round.steps[1]!;
    const retry = await drill.reviseRetry({ profileId: 'p1', lang: LANG, supportLangs: ['en'], unitId: missed.task.unitId, facet: missed.task.facet, contextId: missed.task.contextId });
    expect(retry?.task.contextId).not.toBe(missed.task.contextId);
    expect(retry?.task.text).not.toBe(missed.task.text);
    expect(await repo.listMastery('p1')).toEqual([]);
    // the replay of the append-only log reproduces every card the round touched
    const events = await repo.listEvents('p1');
    const live = await repo.listCards('p1');
    const rebuilt = new ReplayService(sched).rebuild(live, events);
    for (const step of round.steps) {
      const a = live.find((c) => c.unitId === step.task.unitId && c.facet === step.task.facet)!;
      const b = rebuilt.find((c) => c.unitId === step.task.unitId && c.facet === step.task.facet)!;
      expect({ s: b.stability, d: b.difficulty, reps: b.reps, lapses: b.lapses, due: b.due }).toEqual({ s: a.stability, d: a.difficulty, reps: a.reps, lapses: a.lapses, due: a.due });
    }
  });
});
