// ALGORITHMS §6.4a / TEST_PLAN §4.5 item 7 simulation: a learner with true θ* inside the slice range ends within
// 4 points after ≤ 6 items in ≥ 90 % of 200 seeded runs. Simulated learner: correct with p = predict(θ*), sure when
// correct and p ≥ 0.8.
// The ≥ 90 % bound is checked on the 30 M2a seed units the test was written for. On the 320-unit es-pilot slice the
// same rule reaches 78–89 % at a few θ* (84 % before the level fill of 9 Dec 2026) (the boundary item sits up to 5 points below θ*); the owner decides the fix
// (ADR-0045 item 1). Until then the pilot-slice test pins today's floor so it cannot get worse unnoticed.
import { describe, expect, it } from 'vitest';
import { LearnerModel, MINI_PLACEMENT, buildLearnerModel, levelSeed, nextProbe, seedUnitOf, seededRng } from '@lw/core';
import type { ContentUnitRow, ProbeAnswer, ReviewEvent } from '@lw/core';
import rows from '../content/seed/units.json';
import seedIds from './fixtures/m2a-seed-ids.json';
import { manifest } from '../src/manifest';

const all = (rows as ContentUnitRow[]).map(seedUnitOf);
const m2a = new Set(seedIds as string[]);
let units = all.filter((u) => m2a.has(u.id));
const byId = new Map(all.map((u) => [u.id, u]));
const unitOf = (id: string) => {
  const u = byId.get(id);
  return u ? { id, difficulty: u.difficulty ?? 0 } : undefined;
};

function run(seed: number, thetaStar: number): { theta: number; items: number } {
  const rng = seededRng(seed);
  const ref = new LearnerModel(manifest.frontier);
  const d0 = levelSeed(manifest.levels, 'A1');
  const events: ReviewEvent[] = [];
  const history: ProbeAnswer[] = [];
  const probeUnits = units.map((u) => ({ id: u.id, dEff: ref.dEff({ id: u.id, difficulty: u.difficulty ?? 0 }, 'W') }));
  for (;;) {
    const model = buildLearnerModel({ params: manifest.frontier, d0, receptionOnly: manifest.levelsReceptionOnly, events, unitOf });
    const theta = model.theta('skill:written_production');
    const next = nextProbe({ units: probeUnits, history, p0: (u) => model.predictAt(theta, unitOf(u.id)!, 'W', 'typed') });
    if (!next) return { theta, items: history.length };
    const pStar = ref.predictAt(thetaStar, unitOf(next.id)!, 'W', 'typed');
    const correct = rng.next() < pStar;
    const sure = correct && pStar >= 0.8;
    history.push({ unitId: next.id, dEff: next.dEff, correct, sure });
    events.push({ id: `e${history.length}`, profileId: 'p', lang: 'es', ts: history.length, dayKey: 'd', sessionId: 'probe', deviceId: 'x', kind: 'probe', unitId: next.id, facet: 'W', taskType: 'seed-cloze', mode: 'screen', taskFormat: 'typedShort', correct, ...(correct ? { confidence: sure ? 'sure' : 'unsure' } : {}), evidenceWeight: 1, masteryEligible: false, schedulerVersion: 'v' } as ReviewEvent);
  }
}

describe('mini placement (§6.4a, ADR-0037) on es-seed', () => {
  const hitRate = (thetaStar: number) => {
    let hits = 0;
    for (let s = 0; s < 200; s++) {
      const r = run(s, thetaStar);
      expect(r.items).toBeLessThanOrEqual(MINI_PLACEMENT.itemsPerSkill);
      if (Math.abs(r.theta - thetaStar) <= 4) hits++;
    }
    return hits / 200;
  };
  it('θ* at the middle of the range → within 4 points (ALGORITHMS §6.4a)', () => {
    const ref = new LearnerModel(manifest.frontier);
    const d = units.map((u) => ref.dEff({ id: u.id, difficulty: u.difficulty ?? 0 }, 'W'));
    expect(hitRate(Math.round((Math.min(...d) + Math.max(...d)) / 2))).toBeGreaterThanOrEqual(0.9);
  });
  it('θ* anywhere inside the slice d_eff range → same bound (TEST_PLAN §4.5 item 7)', () => {
    const ref = new LearnerModel(manifest.frontier);
    const d = units.map((u) => ref.dEff({ id: u.id, difficulty: u.difficulty ?? 0 }, 'W'));
    const [lo, hi] = [Math.min(...d), Math.max(...d)];
    for (let ts = lo; ts <= hi; ts += 3) expect(hitRate(ts), `θ* = ${ts}`).toBeGreaterThanOrEqual(0.9);
  });
});

describe('mini placement on the full es-pilot slice (known gap, ADR-0045 item 1)', () => {
  it('θ* anywhere inside the slice range → within 4 points in ≥ 78 % of runs (today\'s floor; target 90 %)', () => {
    const saved = units;
    units = all;
    try {
      const ref = new LearnerModel(manifest.frontier);
      const d = units.map((u) => ref.dEff({ id: u.id, difficulty: u.difficulty ?? 0 }, 'W'));
      const [lo, hi] = [Math.min(...d), Math.max(...d)];
      for (let ts = lo; ts <= hi; ts += 3) {
        let hits = 0;
        for (let s = 0; s < 200; s++) if (Math.abs(run(s, ts).theta - ts) <= 4) hits++;
        expect(hits / 200, `θ* = ${ts}`).toBeGreaterThanOrEqual(0.78);
      }
    } finally {
      units = saved;
    }
  }, 180_000);
});
