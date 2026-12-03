// TEST_PLAN §4.5 frontier reachability on the real curriculum data (items 1, 2, 3, 6), 200 runs.
import { readFileSync } from 'node:fs';
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { LearnerModel, inBand, seededRng, selectNew } from '../../src';
import type { FrontierParams, FrontierUnit, ModelUnit } from '../../src';

const read = (p: string) => JSON.parse(readFileSync(new URL(`../../../../docs/curriculum/${p}`, import.meta.url), 'utf8'));
interface G { id: string; difficulty: number; clusterId?: string; register?: { recognitionOnly?: boolean }; skills?: Record<string, { offset?: number }> }
const PACKS = ['ja', 'fr', 'es'].map((id) => {
  const m = read(`${id}/manifest.json`);
  const g = read(`${id}/grammar.json`);
  const items: G[] = Array.isArray(g) ? g : g.items;
  const params: FrontierParams = { targetSuccess: m.frontier.targetSuccess, band: m.frontier.band, widenTo: m.frontier.widenTo, prereqThreshold: m.frontier.prereqThreshold, thetaMax: m.frontier.thetaMax, skillOffsets: m.skillOffsets, skillOffsetOverrides: m.skillOffsetOverrides };
  const units: ModelUnit[] = items
    .filter((u) => !u.register?.recognitionOnly)
    .map((u) => ({ id: u.id, difficulty: u.difficulty, ...(u.clusterId ? { clusterId: u.clusterId } : {}), ...(u.skills ? { skillOffsets: Object.fromEntries(Object.entries(u.skills).filter(([, v]) => typeof v?.offset === 'number').map(([k, v]) => [k, v.offset!])) } : {}) }));
  return { id, params, units };
});

describe('frontier reachability (TEST_PLAN §4.5)', () => {
  it('1 + 3: every non-recognition grammar unit has a reachable θ ≤ thetaMax with predict in BAND (0.85 at θ = d_eff)', () => {
    for (const p of PACKS) {
      const m = new LearnerModel(p.params);
      for (const u of p.units) {
        const d = m.dEff(u, 'W');
        expect(d, `${u.id} d_eff ${d} > thetaMax`).toBeLessThanOrEqual(p.params.thetaMax);
        const pr = m.predictAt(d, u, 'W', 'typed');
        expect(Math.abs(pr - 0.85)).toBeLessThanOrEqual(0.005);
        expect(inBand(pr, p.params.band)).toBe(true);
        expect(Math.abs(m.predictAt(d, u, 'W', 'spoken') - 0.85)).toBeLessThanOrEqual(0.005);
      }
    }
  });
  it('2: a simulated learner with θ* = d_eff(u) moves the estimate from 0 to within 3 points within 400 events, never at the clamp', () => {
    fc.assert(
      fc.property(fc.constantFrom(...PACKS), fc.nat(), fc.integer({ min: 1, max: 1e6 }), (p, k, seed) => {
        const u = p.units[k % p.units.length]!;
        const m = new LearnerModel(p.params);
        m.seedSkill('written_production', 0);
        const target = m.dEff({ ...u, clusterId: undefined } as ModelUnit, 'W');
        const plain: ModelUnit = { id: u.id, difficulty: u.difficulty, ...(u.skillOffsets ? { skillOffsets: u.skillOffsets } : {}) };
        const rng = seededRng(seed);
        let ok = false;
        for (let i = 0; i < 400; i++) {
          const pTrue = m.predictAt(target, plain, 'W', 'typed');
          m.update(plain, 'W', 'typed', rng.next() < pTrue ? 1 : 0, 1);
          const t = m.theta('skill:written_production');
          // the approach must not ride on the clamp (afterwards θ fluctuates around θ* and may touch it)
          expect(t).toBeLessThan(p.params.thetaMax);
          if (Math.abs(t - target) <= 3) {
            ok = true;
            break;
          }
        }
        expect(ok).toBe(true);
      }),
      { numRuns: 200 },
    );
  });
  it('6: nearest-content fallback returns units above θ ordered by gap, within n, all stretch', () => {
    const p = PACKS[2]!;
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 10 }), fc.nat({ max: 20 }), (n, below) => {
        const m = new LearnerModel(p.params);
        const units: FrontierUnit[] = p.units.slice(0, 15).map((u) => ({ ...u, clusterId: undefined, kind: 'grammar', entryFacet: 'W', prereqs: [], hasContent: true })) as FrontierUnit[];
        const minD = Math.min(...units.map((u) => m.dEff(u, 'W')));
        m.seedSkill('written_production', Math.max(0, minD - 14 - below));
        const out = selectNew({ units, model: m, n, K: () => 0, rng: seededRng(1) });
        const theta = m.theta('skill:written_production');
        expect(out.length).toBe(Math.min(n, units.length));
        let last = -Infinity;
        for (const x of out) {
          const gap = m.dEff(x.unit, 'W') - theta;
          expect(gap).toBeGreaterThan(0);
          expect(gap).toBeGreaterThanOrEqual(last - 1e-9);
          last = gap;
          expect(x).toMatchObject({ status: 'stretch', reason: 'nearest-content' });
        }
      }),
      { numRuns: 200 },
    );
  });
});
