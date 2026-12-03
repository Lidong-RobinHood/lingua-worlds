// ALGORITHMS §6.4 full probing and placement (ProbeService) on top of §6.4a / ADR-0037.
import { describe, expect, it } from 'vitest';
import {
  EST_SEC,
  LearnerModel,
  PLACEMENT,
  YESNO_TEST,
  applyKnowledgeWrites,
  buildLearnerModel,
  nextCellItem,
  orderCells,
  pickSpotChecks,
  placementStartThetas,
  planPlacement,
  reprobeOffered,
  resolveCell,
  seededRng,
  showMeEasier,
  spotCheckCount,
  spotCheckOutcome,
} from '../../src';
import type { FrontierParams, GraphUnit, ProbeAnswer, ProbeUnit, ReviewEvent } from '../../src';

const DAY = 86_400_000;
const NOW = Date.UTC(2026, 11, 1, 9);
// thread p0 → t1 → t2 → … → t6 (t(k+1) spiralOf t(k); t1 has prereq p0), and a side unit s3 hanging off t3
const graph: GraphUnit[] = [
  { id: 'p0' },
  { id: 't1', prereqs: ['p0'] },
  ...[2, 3, 4, 5, 6].map((k) => ({ id: `t${k}`, spiralOf: `t${k - 1}` })),
  { id: 's3', prereqs: ['t3'] },
];
const ans = (id: string, c: 'S' | 'u' | 'x', dEff = 0): ProbeAnswer => ({ unitId: id, dEff, correct: c !== 'x', sure: c === 'S' });

describe('planPlacement (§6.4: 10 / 20 / 40 minutes, transfer-ordered cells)', () => {
  const cells = ['skill:written_production', 'skill:reading', 'skill:listening', 'skill:spoken_production', 'skill:spoken_interaction'].map((key) => ({ key }));
  it('only offers 10, 20 or 40 minutes', () => {
    expect(() => planPlacement({ minutes: 15, cells })).toThrow();
    for (const m of PLACEMENT.minutes) expect(planPlacement({ minutes: m, cells }).minutes).toBe(m);
  });
  it('fits cells by cost = items × EST_SEC of the probed facet, never over the budget, more cells for longer budgets', () => {
    const many = Array.from({ length: 30 }, (_, k) => ({ key: `cluster:c${k}|written_production` }));
    const p10 = planPlacement({ minutes: 10, cells: many });
    const p20 = planPlacement({ minutes: 20, cells: many });
    const p40 = planPlacement({ minutes: 40, cells: many });
    expect(p10.cells.length).toBe(Math.floor(600 / (4 * EST_SEC.W)));
    expect(p20.cells.length).toBeGreaterThan(p10.cells.length);
    expect(p40.cells.length).toBeGreaterThan(p20.cells.length);
    for (const p of [p10, p20, p40]) expect(p.plannedSeconds).toBeLessThanOrEqual(p.minutes * 60);
    expect(p10.cells[0]).toMatchObject({ skill: 'written_production', facet: 'W', budgetItems: 4, seconds: 80 });
  });
  it('reserves the optional yes/no check first', () => {
    const p = planPlacement({ minutes: 10, cells, vocabTest: true });
    expect(p.vocabTest).toBe(true);
    expect(p.plannedSeconds - YESNO_TEST.minutes * 60).toBe(p.cells.reduce((a, c) => a + c.seconds, 0));
  });
  it('orders cells by the transfer probe order (boosted first), keeping the rest in place', () => {
    const ordered = orderCells(cells, ['skill:listening', 'skill:reading']);
    expect(ordered.map((c) => c.key)).toEqual(['skill:listening', 'skill:reading', 'skill:written_production', 'skill:spoken_production', 'skill:spoken_interaction']);
  });
  it('start θ = seed + offset + transfer boost', () => {
    const t = placementStartThetas(44, { reading: 0, written_production: 6 }, true, { reading: 5 });
    expect(t.reading).toBe(49);
    expect(t.written_production).toBe(44 + 6 - 10);
  });
});

describe('nextCellItem (§6.4 runCell)', () => {
  const thread: ProbeUnit[] = [20, 30, 40, 50, 60, 70].map((d, k) => ({ id: `t${k + 1}`, dEff: d }));
  const p0 = (u: ProbeUnit) => 1 / (1 + Math.exp((u.dEff - 45) / 5));
  it('starts at p ≈ 0.5 and stops at the default budget of 4 items', () => {
    expect(nextCellItem({ thread, history: [], p0 })!.id).toBe('t3');
    const h = [ans('t3', 'S', 40), ans('t5', 'S', 60), ans('t6', 'S', 70), ans('t1', 'S', 20)];
    expect(nextCellItem({ thread, history: h, p0 })).toBeUndefined();
  });
  it('narrows a bracket, confirms the pinned miss once (ADR-0037), then stops', () => {
    const units: ProbeUnit[] = [40, 44, 48, 52].map((d) => ({ id: `u${d}`, dEff: d }));
    const h = [ans('u40', 'S', 40), ans('u48', 'x', 48)];
    expect(nextCellItem({ thread: units, history: h, p0 })!.id).toBe('u44');
    const h2 = [...h, ans('u44', 'S', 44)];
    expect(nextCellItem({ thread: units, history: h2, p0 })!.id).toBe('u52');
    expect(nextCellItem({ thread: units, history: [...h2, ans('u52', 'x', 52)], p0 })).toBeUndefined();
  });
});

describe('resolveCell (§6.4 inference and seeding)', () => {
  it('probe success raises ancestors to 0.85 (≤ 3 hops) / 0.75 (further) and seeds stability 10, difficulty 5', () => {
    const r = resolveCell({ graph, history: [ans('t5', 'S')], skill: 'written_production', facet: 'W', now: NOW });
    const k = Object.fromEntries(r.knowledge.map((w) => [w.unitId, w]));
    expect(k.t4!.K).toBe(0.85);
    expect(k.t3!.K).toBe(0.85);
    expect(k.t2!.K).toBe(0.85);
    expect(k.t1!.K).toBe(0.75);
    expect(k.p0!.K).toBe(0.75);
    expect(k.t6).toBeUndefined();
    for (const w of r.knowledge) expect(w).toMatchObject({ mode: 'raise', source: 'probe', inferred: 1, skill: 'written_production' });
    expect(r.seeds).toEqual([{ unitId: 't5', facet: 'W', state: 2, stability: 10, difficulty: 5, due: NOW + 10 * DAY, seededBy: 'probe' }]);
    expect(r.inferred).toEqual(['p0', 't1', 't2', 't3', 't4']);
  });
  it('probe failure caps descendants at 0.3 and the cap wins over a conflicting inference; nothing is seeded', () => {
    const r = resolveCell({ graph, history: [ans('t3', 'x'), ans('t5', 'S')], skill: 'reading', facet: 'R', now: NOW });
    const after = applyKnowledgeWrites(new Map([['t4|reading', 0.9], ['s3|reading', 0.5], ['t1|reading', 0.2]]), r.knowledge);
    expect(after.get('t4|reading')).toBe(0.3); // descendant of the failure, ancestor of the success → capped
    expect(after.get('s3|reading')).toBe(0.3);
    expect(after.get('t1|reading')).toBe(0.75); // ancestor of t5 at 4 hops
    expect(after.get('t2|reading')).toBe(0.85); // 3 hops
    expect(r.knowledge.find((w) => w.unitId === 't3')).toBeUndefined(); // answered units are never inferred
    expect(r.seeds.map((s) => s.unitId)).toEqual(['t5']);
  });
  it('correct but unsure is not a success (honest mastery)', () => {
    const r = resolveCell({ graph, history: [ans('t4', 'u')], skill: 'written_production', facet: 'W', now: NOW });
    expect(r.seeds).toEqual([]);
    expect(r.knowledge.every((w) => w.mode === 'cap')).toBe(true);
  });
});

describe('spot checks (§6.4)', () => {
  it('SPOT_CHECK_SHARE of frontier slots go to the inferred ancestors with the lowest p', () => {
    expect(spotCheckCount(8)).toBe(1);
    expect(spotCheckCount(16)).toBe(2);
    expect(pickSpotChecks({ frontierSlots: 16, inferred: [{ unitId: 'a', p: 0.9 }, { unitId: 'b', p: 0.6 }, { unitId: 'c', p: 0.7 }] })).toEqual(['b', 'c']);
  });
  it('one failure changes nothing; two spot-check failures set K = 0, reopen the subtree and queue a remedial block', () => {
    expect(spotCheckOutcome({ unitId: 't2', skill: 'reading', failures: 1, graph })).toEqual({ reopen: false, knowledge: [] });
    const o = spotCheckOutcome({ unitId: 't2', skill: 'reading', failures: 2, graph });
    expect(o.reopen).toBe(true);
    expect(o.knowledge[0]).toMatchObject({ unitId: 't2', K: 0, mode: 'set', source: 'probe' });
    const capped = o.knowledge.filter((w) => w.mode === 'cap');
    expect(capped.map((w) => w.unitId).sort()).toEqual(['s3', 't3', 't4', 't5', 't6']);
    for (const w of capped) expect(w.K).toBe(0.3);
    expect(o.remedial).toEqual({ unitId: 't2', skill: 'reading', minutes: [3, 5] });
  });
});

describe('learner buttons and re-probe', () => {
  it('"Show me easier" lowers θ by 5, never below 0', () => {
    expect(showMeEasier(40)).toBe(35);
    expect(showMeEasier(3)).toBe(0);
  });
  it('re-probe is offered after 4 weeks, never before, never without an earlier placement', () => {
    expect(reprobeOffered(undefined, NOW)).toBe(false);
    expect(reprobeOffered(NOW - 27 * DAY, NOW)).toBe(false);
    expect(reprobeOffered(NOW - 28 * DAY, NOW)).toBe(true);
  });
});

describe('placement end to end: θ per skill from the probe events (generic fixture)', () => {
  const params: FrontierParams = { targetSuccess: 0.85, band: [0.8, 0.9], widenTo: [0.7, 0.95], prereqThreshold: 0.6, thetaMax: 108, skillOffsets: { reading: 0, listening: 4, written_production: 6 }, skillOffsetOverrides: {} };
  const units = Array.from({ length: 25 }, (_, k) => ({ id: `xx.g${k}`, difficulty: 4 * k }));
  const unitOf = (id: string) => units.find((u) => u.id === id);
  const plan = planPlacement({ minutes: 10, cells: [{ key: 'skill:reading' }, { key: 'skill:written_production' }] });
  const ref = new LearnerModel(params);
  /** Simulated learner: correct with p = predict(θ*), sure when correct and p ≥ 0.8 (as in the §6.4a simulations). */
  function simulate(seed: number, truth: Record<'reading' | 'written_production', number>) {
    const rng = seededRng(seed);
    const events: ReviewEvent[] = [];
    for (const cell of plan.cells) {
      const history: ProbeAnswer[] = [];
      const thread = units.map((u) => ({ id: u.id, dEff: ref.dEff(u, cell.facet) }));
      for (;;) {
        const m = buildLearnerModel({ params, d0: 0, receptionOnly: false, events, unitOf });
        const theta = m.theta(cell.key);
        const next = nextCellItem({ thread, history, p0: (u) => m.predictAt(theta, unitOf(u.id)!, cell.facet, 'typed'), budgetItems: cell.budgetItems });
        if (!next) break;
        const p = ref.predictAt(truth[cell.skill as keyof typeof truth], unitOf(next.id)!, cell.facet, 'typed');
        const correct = rng.next() < p;
        const sure = correct && p >= 0.8;
        history.push({ unitId: next.id, dEff: next.dEff, correct, sure });
        events.push({ id: `e${String(events.length).padStart(3, '0')}`, profileId: 'p', lang: 'xx', ts: events.length, dayKey: 'd', sessionId: 'placement', deviceId: 'x', kind: 'probe', unitId: next.id, facet: cell.facet, taskType: 't', mode: 'screen', taskFormat: 'typedShort', correct, confidence: sure ? 'sure' : 'unsure', evidenceWeight: 1, masteryEligible: false, schedulerVersion: 'v' });
      }
    }
    return { model: buildLearnerModel({ params, d0: 0, receptionOnly: false, events, unitOf }), events };
  }
  it('a 10-minute placement probes both global skill cells with 6 items each', () => {
    expect(plan.cells.map((c) => [c.skill, c.budgetItems])).toEqual([['reading', 6], ['written_production', 6]]);
  });
  it('θ per skill ends within 4 points of the truth in ≥ 85 % (within 8 in ≥ 90 %) of 200 seeded runs, skills kept apart', () => {
    for (const truth of [{ reading: 50, written_production: 30 }, { reading: 22, written_production: 74 }]) {
      const near = { reading: [0, 0], written_production: [0, 0] };
      for (let s = 0; s < 200; s++) {
        const { model } = simulate(s, truth);
        for (const k of ['reading', 'written_production'] as const) {
          const d = Math.abs(model.theta(`skill:${k}`) - truth[k]);
          if (d <= 4) near[k][0]!++;
          if (d <= 8) near[k][1]!++;
        }
      }
      for (const k of ['reading', 'written_production'] as const) {
        expect(near[k][0]! / 200).toBeGreaterThanOrEqual(0.85);
        expect(near[k][1]! / 200).toBeGreaterThanOrEqual(0.9);
      }
    }
  });
});
