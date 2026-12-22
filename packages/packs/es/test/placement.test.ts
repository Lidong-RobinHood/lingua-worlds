// M4 ES proof (TEST_PLAN §8 "M4 engine completion"): an ES placement of 10 minutes yields θ per skill, and an ES
// jump-ahead challenge enters probation — with ES data only (ALGORITHMS §6.4, §26.2).
import { describe, expect, it } from 'vitest';
import { LearnerModel, buildLearnerModel, challengeOutcome, levelSeed, nextCellItem, planPlacement, seedUnitOf, seededRng } from '@lw/core';
import type { ChallengeUnit, ContentUnitRow, ProbeAnswer, ReviewEvent } from '@lw/core';
import rows from '../content/seed/units.json';
import { manifest } from '../src/manifest';

const DAY = 86_400_000;
const NOW = Date.UTC(2026, 11, 1, 9);
const units = (rows as ContentUnitRow[]).map(seedUnitOf);
const byId = new Map(units.map((u) => [u.id, u]));
const unitOf = (id: string) => {
  const u = byId.get(id);
  return u ? { id, difficulty: u.difficulty ?? 0 } : undefined;
};

describe('ES placement (10 min) → θ per skill', () => {
  const plan = planPlacement({ minutes: 10, cells: [{ key: 'skill:written_production' }, { key: 'skill:reading' }] });
  const ref = new LearnerModel(manifest.frontier);
  const d0 = levelSeed(manifest.levels, 'A1');
  function run(seed: number, truth: Record<'reading' | 'written_production', number>) {
    const rng = seededRng(seed);
    const events: ReviewEvent[] = [];
    for (const cell of plan.cells) {
      const history: ProbeAnswer[] = [];
      const thread = units.map((u) => ({ id: u.id, dEff: ref.dEff(unitOf(u.id)!, cell.facet) }));
      for (;;) {
        const m = buildLearnerModel({ params: manifest.frontier, d0, receptionOnly: manifest.levelsReceptionOnly, events, unitOf });
        const theta = m.theta(cell.key);
        const next = nextCellItem({ thread, history, p0: (u) => m.predictAt(theta, unitOf(u.id)!, cell.facet, 'typed'), budgetItems: cell.budgetItems });
        if (!next) break;
        const p = ref.predictAt(truth[cell.skill as keyof typeof truth], unitOf(next.id)!, cell.facet, 'typed');
        const correct = rng.next() < p;
        const sure = correct && p >= 0.8;
        history.push({ unitId: next.id, dEff: next.dEff, correct, sure });
        events.push({ id: `e${String(events.length).padStart(3, '0')}`, profileId: 'p', lang: manifest.id, ts: events.length, dayKey: 'd', sessionId: 'placement', deviceId: 'x', kind: 'probe', unitId: next.id, facet: cell.facet, taskType: 'seed-cloze', mode: 'screen', taskFormat: 'typedShort', correct, confidence: sure ? 'sure' : 'unsure', evidenceWeight: 1, masteryEligible: false, schedulerVersion: 'v' });
      }
    }
    return buildLearnerModel({ params: manifest.frontier, d0, receptionOnly: manifest.levelsReceptionOnly, events, unitOf });
  }
  it('plans both skill cells and moves each skill θ towards its own truth (skills kept apart)', () => {
    expect(plan.cells.map((c) => c.skill)).toEqual(['written_production', 'reading']);
    const dR = units.map((u) => ref.dEff(unitOf(u.id)!, 'R'));
    const dW = units.map((u) => ref.dEff(unitOf(u.id)!, 'W'));
    const truth = { reading: Math.round(Math.min(...dR) + 0.7 * (Math.max(...dR) - Math.min(...dR))), written_production: Math.round(Math.min(...dW) + 0.3 * (Math.max(...dW) - Math.min(...dW))) };
    let near = 0;
    for (let s = 0; s < 200; s++) {
      const m = run(s, truth);
      if (Math.abs(m.theta('skill:reading') - truth.reading) <= 6 && Math.abs(m.theta('skill:written_production') - truth.written_production) <= 6) near++;
    }
    expect(near / 200).toBeGreaterThanOrEqual(0.8);
  }, 30_000); // a heavy simulation: a busy machine needs more than the default 5 s
});

describe('ES jump-ahead challenge enters probation', () => {
  it('a passed challenge over an ES cluster seeds its units on probation (14 d), never mastery', () => {
    const cluster = units.filter((u) => u.clusterId === units[3]!.clusterId);
    const cu: ChallengeUnit[] = cluster.map((u) => ({ id: u.id, difficulty: u.difficulty ?? 0, clusterId: u.clusterId!, entryFacet: 'W', introduced: false, mastered: false }));
    const answers = cu.map((u) => ({ unitId: u.id, difficulty: u.difficulty, correct: true, sure: true, rt: 'normal' as const }));
    const o = challengeOutcome({ scope: { cluster: cu[0]!.clusterId! }, units: cu, answers, now: NOW });
    expect(o.passed).toBe(true);
    expect(o.seeds.length).toBe(cu.length);
    for (const s of o.seeds) expect(s).toMatchObject({ seededBy: 'challenge', probationUntil: NOW + 14 * DAY, stability: 10 });
    expect('mastery' in o).toBe(false);
  });
});
