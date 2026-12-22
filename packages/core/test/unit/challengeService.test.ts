// ALGORITHMS §26.2 jump-ahead challenge with probation and §26.3 clean run (ChallengeService).
import { describe, expect, it } from 'vitest';
import {
  JUMP_AHEAD,
  buildChallenge,
  buildCleanRun,
  contextsAboveBand,
  challengeOutcome,
  cleanRunEvaluation,
  deeperPassAllowed,
  evaluate,
  foldMastery,
  judgeCleanRun,
  needsCleanRun,
  newCardRow,
  probationReview,
  scopeKey,
  scoreChallenge,
  seededRng,
} from '../../src';
import type { CardRow, ChallengeAnswer, ChallengeUnit, Grade, ReviewEvent } from '../../src';

const DAY = 86_400_000;
const NOW = Date.UTC(2026, 11, 1, 9);
// cluster k: 15 units, d 10..80 (step 5), chained by spiralOf; k01 has a prereq p0 outside the scope; one already mastered
const scopeUnits: ChallengeUnit[] = Array.from({ length: 15 }, (_, k) => ({
  id: `k${String(k + 1).padStart(2, '0')}`,
  difficulty: 10 + 5 * k,
  clusterId: k % 2 ? 'k' : 'k2',
  entryFacet: 'W',
  introduced: false,
  mastered: false,
  ...(k === 0 ? { prereqs: ['p0'] } : { spiralOf: `k${String(k).padStart(2, '0')}` }),
  unseenContexts: [`ctx-${k}-a`, `ctx-${k}-b`],
}));
const units: ChallengeUnit[] = [{ id: 'p0', difficulty: 5, clusterId: 'base', entryFacet: 'W', introduced: false, mastered: false }, ...scopeUnits];
const band = [10, 80] as const;
const answer = (u: ChallengeUnit, ok: boolean, rt: ChallengeAnswer['rt'] = 'normal'): ChallengeAnswer => ({ unitId: u.id, difficulty: u.difficulty, correct: ok, sure: ok, rt });

describe('buildChallenge (§26.2)', () => {
  it('samples up to 15 items over not-introduced or not-mastered units, stratified across difficulty, with unseen contexts', () => {
    const many = [...units, ...Array.from({ length: 10 }, (_, k) => ({ id: `z${k}`, difficulty: 12 + 7 * k, clusterId: 'z', entryFacet: 'W' as const, introduced: true, mastered: k < 5 }))];
    const set = buildChallenge({ scope: { band }, units: many, rng: seededRng(1), now: NOW });
    if (set.status !== 'ready') throw new Error('expected ready');
    expect(set.items.length).toBe(JUMP_AHEAD.itemsMax);
    const ids = set.items.map((i) => i.unitId);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(['z0', 'z1', 'z2', 'z3', 'z4']).not.toContain(id); // mastered units are not challenged
    const ds = set.items.map((i) => i.difficulty).sort((a, b) => a - b);
    expect(ds[0]).toBeLessThanOrEqual(20);
    expect(ds.at(-1)).toBeGreaterThanOrEqual(70);
    for (const it of set.items) if (it.contextId) expect(it.contextId.startsWith('ctx-') || it.unitId.startsWith('z')).toBe(true);
  });
  it('mixed scope: production and listening items; a skill scope uses only that skill', () => {
    const mixed = buildChallenge({ scope: { cluster: 'k' }, units, rng: seededRng(2), now: NOW });
    if (mixed.status !== 'ready') throw new Error('expected ready');
    expect(new Set(mixed.items.map((i) => i.skill))).toEqual(new Set(['written_production', 'listening']));
    const listening = buildChallenge({ scope: { cluster: 'k', skill: 'listening' }, units, rng: seededRng(2), now: NOW });
    if (listening.status !== 'ready') throw new Error('expected ready');
    expect(listening.items.every((i) => i.skill === 'listening' && i.facet === 'L')).toBe(true);
  });
  it('"I know this" is one item', () => {
    const set = buildChallenge({ scope: { unitId: 'k05' }, units, rng: seededRng(3), now: NOW });
    expect(set.status === 'ready' && set.items.map((i) => i.unitId)).toEqual(['k05']);
  });
  it('cooldown is 7 days per scope', () => {
    expect(buildChallenge({ scope: { band }, units, rng: seededRng(4), now: NOW, lastChallengeAt: NOW - 6 * DAY })).toEqual({ status: 'later', availableAt: NOW + DAY });
    expect(buildChallenge({ scope: { band }, units, rng: seededRng(4), now: NOW, lastChallengeAt: NOW - 7 * DAY }).status).toBe('ready');
    expect(scopeKey({ band })).not.toBe(scopeKey({ cluster: 'k' }));
    expect(scopeKey({ cluster: 'k', skill: 'listening' })).not.toBe(scopeKey({ cluster: 'k' }));
  });
});

describe('challengeOutcome (§26.2)', () => {
  it('only correct, sure and not slow items count; 12/15 = 0.80 passes, 11/15 fails', () => {
    expect(scoreChallenge(scopeUnits.map((u, k) => answer(u, k < 12)))).toEqual({ score: 0.8, passed: true });
    expect(scoreChallenge(scopeUnits.map((u, k) => answer(u, k < 11))).passed).toBe(false);
    expect(scoreChallenge(scopeUnits.map((u, k) => answer(u, true, k < 4 ? 'slow' : 'normal'))).passed).toBe(false);
  });
  it('pass at 12/15 seeds the scope up to the hardest passed item with stability 10 and probation 14 d; ancestors K 0.75 low', () => {
    const answers = scopeUnits.map((u, k) => answer(u, k < 12)); // passed up to k12 (d 65)
    const o = challengeOutcome({ scope: { band }, units, answers, now: NOW });
    expect(o.passed).toBe(true);
    expect(o.seeds.map((s) => s.unitId)).toEqual(scopeUnits.slice(0, 12).map((u) => u.id));
    for (const s of o.seeds) expect(s).toMatchObject({ facet: 'W', state: 2, stability: JUMP_AHEAD.seedStabilityDays, seededBy: 'challenge', probationUntil: NOW + 14 * DAY });
    expect(o.knowledge).toEqual([{ unitId: 'p0', skill: 'written_production', K: 0.75, mode: 'raise', source: 'probe', inferred: 1, confidence: 'low' }]);
    expect(o.queued).toEqual([]);
  });
  it('already introduced units are never re-seeded', () => {
    const withIntro = units.map((u) => (u.id === 'k03' ? { ...u, introduced: true } : u));
    const o = challengeOutcome({ scope: { band }, units: withIntro, answers: scopeUnits.map((u, k) => answer(u, k < 12)), now: NOW });
    expect(o.seeds.map((s) => s.unitId)).not.toContain('k03');
  });
  it('11/15 fails without lowering any K and queues the missed units as guess-first introductions (×1.5, 14 d)', () => {
    const answers = scopeUnits.map((u, k) => answer(u, k < 11));
    const o = challengeOutcome({ scope: { band }, units, answers, now: NOW });
    expect(o.passed).toBe(false);
    expect(o.seeds).toEqual([]);
    expect(o.knowledge).toEqual([]);
    expect(o.copyKey).toBe('challenge.notYet');
    expect(o.queued).toEqual(scopeUnits.slice(11).map((u) => ({ unitId: u.id, guessFirst: true, frontierWeight: 1.5, until: NOW + 14 * DAY })));
  });
  it('"I know this": correct and sure → K = 0.85 (low) and the card seeded on probation', () => {
    const u = scopeUnits[4]!;
    const o = challengeOutcome({ scope: { unitId: u.id }, units, answers: [answer(u, true)], now: NOW });
    expect(o.seeds).toEqual([expect.objectContaining({ unitId: u.id, seededBy: 'challenge', probationUntil: NOW + 14 * DAY })]);
    expect(o.knowledge).toContainEqual({ unitId: u.id, skill: 'written_production', K: 0.85, mode: 'raise', source: 'probe', inferred: 0, confidence: 'low' });
    expect(challengeOutcome({ scope: { unitId: u.id }, units, answers: [{ ...answer(u, true), sure: false }], now: NOW }).seeds).toEqual([]);
  });
  it('challenge never writes mastery: no mastery effect, challenge events are not eligible and never set masteredAt', () => {
    const o = challengeOutcome({ scope: { band }, units, answers: scopeUnits.map((u) => answer(u, true)), now: NOW });
    expect(Object.keys(o).sort()).toEqual(['knowledge', 'passed', 'queued', 'score', 'seeds']);
    const g: Grade = { kind: 'challenge', facet: 'W', taskFormat: 'typedShort', correct: true, confidence: 'sure', rtMs: 3000, hintsUsed: 0, replays: 0, overridden: false, mode: 'screen' };
    expect(evaluate(g, 'normal', { sttCheckPassed: true }).masteryEligible).toBe(false);
    const events: ReviewEvent[] = [0, 8, 16, 24].map((d, k) => ({ id: `c${k}`, profileId: 'p', lang: 'xx', ts: NOW + d * DAY, dayKey: `d${d}`, deviceId: 'x', kind: 'challenge', unitId: 'k01', facet: 'W', taskType: 't', contextId: `ctx${k}`, heldOut: k === 3, mode: 'screen', taskFormat: 'typedShort', correct: true, confidence: 'sure', evidenceWeight: 1, masteryEligible: false, schedulerVersion: 'v' }));
    expect(foldMastery(events, (ts) => new Date(ts).toISOString().slice(0, 10)).get('k01|W')?.masteredAt).toBeUndefined();
  });
});

describe('probation (§26.2)', () => {
  const seeded = (unitId: string): CardRow => ({ ...newCardRow('p', unitId, 'W', new Date(NOW)), state: 2, stability: 10, difficulty: 5, due: NOW + 10 * DAY, reps: 0, seededBy: 'challenge', probationUntil: NOW + 14 * DAY, introducedAt: NOW });
  it('a probation failure resets only that card to New with K = 0.3; other cards keep their seed', () => {
    const a = probationReview({ card: seeded('k01'), rating: 1, ts: NOW + 10 * DAY });
    expect(a.reset).toBe(true);
    expect(a.card).toMatchObject({ unitId: 'k01', state: 0, stability: 0, reps: 0 });
    expect(a.card!.seededBy).toBeUndefined();
    expect(a.card!.probationUntil).toBeUndefined();
    expect(a.card!.introducedAt).toBeUndefined(); // → full first-encounter sequence next time
    expect(a.knowledge).toEqual([{ unitId: 'k01', skill: 'written_production', K: 0.3, mode: 'set', source: 'probe', inferred: 0, confidence: 'normal' }]);
    expect(probationReview({ card: seeded('k02'), rating: 3, ts: NOW + 10 * DAY })).toEqual({ reset: false, knowledge: [] });
  });
  it('after probation, or for cards not seeded by a challenge, a failure is a normal lapse', () => {
    expect(probationReview({ card: seeded('k01'), rating: 1, ts: NOW + 15 * DAY }).reset).toBe(false);
    expect(probationReview({ card: { ...seeded('k01'), seededBy: 'probe' }, rating: 1, ts: NOW + 10 * DAY }).reset).toBe(false);
  });
});

describe('clean run (§26.3)', () => {
  it('is inserted only before a spiral unit’s first introduction', () => {
    expect(needsCleanRun({ unit: { spiralOf: 'k01' }, introduced: false })).toBe(true);
    expect(needsCleanRun({ unit: { spiralOf: 'k01' }, introduced: true })).toBe(false);
    expect(needsCleanRun({ unit: { spiralOf: null }, introduced: false })).toBe(false);
    expect(needsCleanRun({ unit: {}, introduced: false })).toBe(false);
  });
  it('builds a 2-minute block of 4–6 typed items over the earlier pass in mixed contexts, single thread', () => {
    const b = buildCleanRun({ earlier: [{ unitId: 'k01', contexts: ['a', 'b', 'c'] }, { unitId: 'k02', contexts: ['d', 'e', 'f'] }], rng: seededRng(5) });
    expect(b.seconds).toBe(120);
    expect(b.items.length).toBeGreaterThanOrEqual(4);
    expect(b.items.length).toBeLessThanOrEqual(6);
    expect(b.items.every((i) => i.facet === 'W')).toBe(true);
    expect(new Set(b.items.map((i) => i.contextId)).size).toBe(b.items.length);
    expect(b.mixed).toBe(false);
  });
  it('clean → introduce now; one slow item → not clean, postponed 2 days, missed items re-queued', () => {
    const ok = { correct: true, sure: true, rt: 'normal' as const };
    expect(judgeCleanRun([{ unitId: 'a', ...ok }, { unitId: 'b', ...ok }, { unitId: 'c', ...ok }, { unitId: 'd', ...ok }], NOW)).toEqual({ clean: true, introduceNow: true });
    const r = judgeCleanRun([{ unitId: 'a', ...ok }, { unitId: 'b', ...ok, rt: 'slow' }, { unitId: 'c', ...ok }, { unitId: 'd', ...ok }], NOW);
    expect(r).toEqual({ clean: false, introduceNow: false, postponedUntil: NOW + 2 * DAY, requeue: ['b'] });
    expect(judgeCleanRun([{ unitId: 'a', ...ok, sure: false }], NOW).clean).toBe(false);
  });
  it('"Show it anyway" introduces the unit despite a postponement; otherwise the postponement holds', () => {
    expect(deeperPassAllowed({ now: NOW, postponedUntil: NOW + DAY })).toBe(false);
    expect(deeperPassAllowed({ now: NOW, postponedUntil: NOW + DAY, showAnyway: true })).toBe(true);
    expect(deeperPassAllowed({ now: NOW + 2 * DAY, postponedUntil: NOW + DAY })).toBe(true);
    expect(needsCleanRun({ unit: { spiralOf: 'k01' }, introduced: false, showAnyway: true })).toBe(false);
  });
  it('clean-run events are normal reviews (rating kept) but never mastery-eligible', () => {
    const g: Grade = { kind: 'review', facet: 'W', taskFormat: 'typedShort', correct: true, confidence: 'sure', rtMs: 5000, hintsUsed: 0, replays: 0, overridden: false, mode: 'screen' };
    const e = evaluate(g, 'normal', { sttCheckPassed: true });
    expect(e.masteryEligible).toBe(true);
    const c = cleanRunEvaluation(e);
    expect(c.rating).toBe(e.rating);
    expect(c.masteryEligible).toBe(false);
  });
});

describe('contextsAboveBand (ADR-0101, a level test asks in sentences of its own level)', () => {
  const diff = new Map([['easy', 3], ['mid', 20], ['hard', 70]]);
  const ctx = [
    { id: 'c1', unitIds: ['easy'] },
    { id: 'c2', unitIds: ['easy', 'hard'] },
    { id: 'c3', unitIds: ['mid', 'unknown'] },
  ];
  it('drops a sentence that features a unit above the band, keeps the rest', () => {
    expect(contextsAboveBand(ctx, (id) => diff.get(id), 24)).toEqual(['c2']);
    expect(contextsAboveBand(ctx, (id) => diff.get(id), 100)).toEqual([]);
    expect(contextsAboveBand(ctx, (id) => diff.get(id), 2)).toEqual(['c1', 'c2', 'c3']);
  });
});
