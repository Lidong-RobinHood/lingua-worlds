// ALGORITHMS §6.2 prerequisite status, §6.3 frontier selection, §6.3a nearest-content fallback and jumps.
import { describe, expect, it } from 'vitest';
import { LearnerModel, applyNearestJumps, orderForSession, prereqStatus, seededRng, selectNew } from '../../src';
import type { FrontierParams, FrontierUnit } from '../../src';

const P: FrontierParams = {
  targetSuccess: 0.85, band: [0.8, 0.9], widenTo: [0.7, 0.95], prereqThreshold: 0.6, thetaMax: 108,
  skillOffsets: { reading: 0, listening: 4, spoken_interaction: 8, spoken_production: 8, written_production: 6 }, skillOffsetOverrides: {},
};
const g = (id: string, d: number, extra: Partial<FrontierUnit> = {}): FrontierUnit => ({ id, difficulty: d, kind: 'grammar', entryFacet: 'W', prereqs: [], hasContent: true, ...extra });
const model = (written: number) => {
  const m = new LearnerModel(P);
  m.seedSkill('written_production', written);
  m.seedSkill('reading', written - 6);
  return m;
};

describe('prereqStatus (§6.2)', () => {
  const K = (map: Record<string, number>) => (id: string) => map[id] ?? 0;
  it('ok when every prerequisite is known; stretch with exactly one in [0.40, 0.60); blocked below or with two', () => {
    const u = g('u', 50, { prereqs: ['a', 'b'] });
    expect(prereqStatus(u, 'R', K({ a: 0.9, b: 0.7 }), K({}), P)).toBe('ok');
    expect(prereqStatus(u, 'R', K({ a: 0.9, b: 0.5 }), K({}), P)).toBe('stretch');
    expect(prereqStatus(u, 'R', K({ a: 0.45, b: 0.5 }), K({}), P)).toBe('blocked');
    expect(prereqStatus(u, 'R', K({ a: 0.9, b: 0.3 }), K({}), P)).toBe('blocked');
  });
  it('production also needs the own-skill K ≥ 0.40', () => {
    const u = g('u', 50, { prereqs: ['a'] });
    expect(prereqStatus(u, 'W', K({ a: 0.9 }), K({ a: 0.5 }), P)).toBe('ok');
    expect(prereqStatus(u, 'W', K({ a: 0.9 }), K({ a: 0.1 }), P)).toBe('stretch');
  });
});

describe('selectNew (§6.3)', () => {
  const K0 = () => 0;
  it('returns only items with p in BAND when enough exist', () => {
    const units = [44, 46, 48, 50, 52, 54, 56, 60, 70, 80, 30].map((d) => g(`g${d}`, d));
    const m = model(56); // in-band d_eff ≈ 52–59 → d ≈ 46–53
    const out = selectNew({ units, model: m, n: 3, K: K0, rng: seededRng(1) });
    expect(out).toHaveLength(3);
    for (const x of out) expect(x.p >= 0.8 && x.p <= 0.9).toBe(true);
  });
  it('stretch share ≤ 10 % (1 of 10)', () => {
    const units = Array.from({ length: 20 }, (_, i) => g(`s${i}`, 50, { prereqs: ['p'] }));
    const out = selectNew({ units, model: model(56), n: 10, K: (id) => (id === 'p' ? 0.5 : 0), rng: seededRng(2) });
    expect(out.filter((x) => x.status === 'stretch').length).toBeLessThanOrEqual(1);
  });
  it('dose: ≤ 15 % variants, ≤ 2 slang, ≤ 1 culture per session', () => {
    const units = [
      ...Array.from({ length: 10 }, (_, i) => g(`v${i}`, 50, { kind: 'variant', entryFacet: 'W' })),
      ...Array.from({ length: 5 }, (_, i) => g(`sl${i}`, 50, { register: 'slang' })),
      ...Array.from({ length: 5 }, (_, i) => g(`c${i}`, 50, { kind: 'culture', entryFacet: 'W' })),
      ...Array.from({ length: 20 }, (_, i) => g(`n${i}`, 50)),
    ];
    for (let seed = 0; seed < 10; seed++) {
      const out = selectNew({ units, model: model(56), n: 10, K: K0, rng: seededRng(seed) });
      expect(out.filter((x) => x.unit.kind === 'variant').length).toBeLessThanOrEqual(1);
      expect(out.filter((x) => x.unit.register === 'slang').length).toBeLessThanOrEqual(2);
      expect(out.filter((x) => x.unit.kind === 'culture').length).toBeLessThanOrEqual(1);
    }
  });
  it('§6.3a: θ = 58 and only d_eff ≥ 69 left → min(n, available) nearest units, smallest first, marked stretch/nearest-content', () => {
    const units = [g('a', 70), g('b', 63), g('c', 75), g('d', 66)]; // d_eff = d + 6 → 76, 69, 81, 72
    const out = selectNew({ units, model: model(58), n: 3, K: K0, rng: seededRng(3) });
    expect(out.map((x) => x.unit.id)).toEqual(['b', 'd', 'a']);
    for (const x of out) expect(x).toMatchObject({ status: 'stretch', reason: 'nearest-content' });
    expect(selectNew({ units, model: model(58), n: 10, K: K0, rng: seededRng(3) })).toHaveLength(4);
  });
  it('§6.3a never introduces units below θ and needs content', () => {
    const units = [g('low', 20), g('noaudio', 64, { hasContent: false }), g('hi', 70)];
    expect(selectNew({ units, model: model(58), n: 3, K: K0, rng: seededRng(3) }).map((x) => x.unit.id)).toEqual(['hi']);
  });
  it('§6.3a is off when the wide band holds a candidate', () => {
    const units = [g('w', 56), g('far', 80)]; // d_eff 62 at θ 58 → inside the wide band
    const out = selectNew({ units, model: model(58), n: 3, K: K0, rng: seededRng(3) });
    expect(out.map((x) => x.unit.id)).toEqual(['w']);
    expect(out[0]!.reason).toBeUndefined();
  });
  it('blocked units are never selected', () => {
    const out = selectNew({ units: [g('b', 50, { prereqs: ['x'] })], model: model(56), n: 3, K: K0, rng: seededRng(1) });
    expect(out).toEqual([]);
  });
});

describe('orderForSession', () => {
  it('no 4 consecutive same-cluster items; near-synonyms ≥ 3 apart', () => {
    const units = [
      ...Array.from({ length: 5 }, (_, i) => g(`a${i}`, 50, { clusterId: 'A' })),
      g('b1', 50, { clusterId: 'B' }), g('b2', 50, { clusterId: 'B' }),
      g('s1', 50, { synonymGroup: 'S' }), g('s2', 50, { synonymGroup: 'S' }),
    ];
    const ordered = orderForSession(units.map((u) => ({ unit: u, p: 0.85, status: 'ok' as const })));
    const ids = ordered.map((x) => x.unit.clusterId ?? '-');
    for (let i = 3; i < ids.length; i++) expect(ids[i] !== '-' && ids[i] === ids[i - 1] && ids[i] === ids[i - 2] && ids[i] === ids[i - 3]).toBe(false);
    const pos = (id: string) => ordered.findIndex((x) => x.unit.id === id);
    expect(Math.abs(pos('s1') - pos('s2'))).toBeGreaterThanOrEqual(3);
    expect(ordered).toHaveLength(units.length);
  });
});

describe('applyNearestJumps (§6.3a early recalibration)', () => {
  const units = [g('a', 63), g('b', 66), g('c', 70)]; // d_eff 69, 72, 76
  it('3 nearest answers with 2 correct and sure raise θ by at most 8 and to no more than the easiest correct d_eff', () => {
    const m = model(58);
    applyNearestJumps(m, [{ unit: units[0]!, facet: 'W', correct: true, sure: true }, { unit: units[1]!, facet: 'W', correct: true, sure: true }, { unit: units[2]!, facet: 'W', correct: false, sure: true }]);
    expect(m.theta('skill:written_production')).toBe(66); // min(69, 58 + 8)
    const m2 = model(65);
    applyNearestJumps(m2, [{ unit: units[0]!, facet: 'W', correct: true, sure: true }, { unit: units[2]!, facet: 'W', correct: true, sure: true }, { unit: units[1]!, facet: 'W', correct: false, sure: false }]);
    expect(m2.theta('skill:written_production')).toBe(69);
  });
  it('2 misses → no jump; unsure correct answers do not count', () => {
    const m = model(58);
    applyNearestJumps(m, [{ unit: units[0]!, facet: 'W', correct: true, sure: true }, { unit: units[1]!, facet: 'W', correct: false, sure: true }, { unit: units[2]!, facet: 'W', correct: false, sure: true }]);
    expect(m.theta('skill:written_production')).toBe(58);
    applyNearestJumps(m, [{ unit: units[0]!, facet: 'W', correct: true, sure: true }, { unit: units[1]!, facet: 'W', correct: true, sure: false }, { unit: units[2]!, facet: 'W', correct: false, sure: true }]);
    expect(m.theta('skill:written_production')).toBe(58);
  });
});

describe('§6.3a fallback is per learner-model cell', () => {
  it('a reading cell with wide-band lexemes does not stop the written cell from falling back', () => {
    const lex = (id: string, d: number): FrontierUnit => ({ id, difficulty: d, kind: 'lexeme', entryFacet: 'R', prereqs: [], hasContent: true });
    const units = [lex('l1', 60), g('g1', 63)]; // reading θ 52: l1 d_eff 60 in the wide band; written θ 58: g1 d_eff 69 out of it
    const out = selectNew({ units, model: model(58), n: 3, K: () => 0, rng: seededRng(4) });
    expect(out.map((x) => x.unit.id).sort()).toEqual(['g1', 'l1']);
    expect(out.find((x) => x.unit.id === 'g1')!.reason).toBe('nearest-content');
  });
});
