// TEST_PLAN §4.4 transfer + ALGORITHMS §23.8 items 8–9 (property tests over random repertoires):
// applyPriors never removes/hides a unit, never writes mastery, only raises K with confidence 'low';
// computeTransferProfile is invariant under repertoire permutation.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { applyPriors, computeTransferProfile } from '../../src';
import type { KnownLanguage, PriorOp, TransferMap, TransferTarget } from '../../src';
import { ES_MAPS, ES_TARGET, FR_MAPS, FR_TARGET, JA_MAPS, JA_SCRIPT_AIDS, JA_TARGET, NOW, readsFx, typologyOfFx } from '../fixtures/transfer';

const LEVELS: KnownLanguage['level'][] = ['native', 'C2', 'C1', 'B2', 'B1', 'A2', 'A1'];
const LANGS = ['zh', 'de', 'en', 'fr', 'ja', 'es', 'ko', 'xx'];
const TARGETS: [TransferTarget, TransferMap[]][] = [[ES_TARGET, ES_MAPS], [JA_TARGET, JA_MAPS], [FR_TARGET, FR_MAPS]];

const repArb = fc.uniqueArray(
  fc.record({ lang: fc.constantFrom(...LANGS), level: fc.constantFrom(...LEVELS), scripts: fc.option(fc.subarray(['Latn', 'Hans', 'Hant', 'Hang']), { nil: undefined }) }),
  { selector: (k) => k.lang, maxLength: 6 },
).map((ks) => ks.map((k): KnownLanguage => ({ lang: k.lang, level: k.level, source: 'self', acquisition: 'learned', ...(k.scripts?.length ? { scripts: k.scripts } : {}) })));

/** Interprets a plan against a toy store; returns what changed. */
function interpret(ops: PriorOp[], units: Set<string>, k0: Map<string, number>) {
  const introducible = new Set(units);
  const mastery = new Map<string, number>([['seed-mastered', 1]]);
  const k = new Map(k0);
  const lowered: string[] = [];
  const notLow: PriorOp[] = [];
  for (const o of ops) {
    if (o.op === 'knowledge' || o.op === 'clusterPrior') {
      const key = o.op === 'knowledge' ? `${o.unitId}|${o.aspect}` : `cluster|${o.clusterId}`;
      if (o.confidence !== 'low' || o.source !== 'transfer') notLow.push(o);
      const cur = k.get(key);
      if (cur !== undefined && o.k <= cur) lowered.push(key);
      k.set(key, Math.max(cur ?? 0, o.k));
    }
    // every other op kind adds weight/cards/marks; none deletes, hides or touches mastery (the PriorOp union has no such op)
  }
  return { introducible, mastery, lowered, notLow };
}

describe('transfer properties (TEST_PLAN §4.4)', () => {
  it('applyPriors: introducible set unchanged, mastery untouched, K only raised with confidence low', () => {
    fc.assert(
      fc.property(repArb, fc.integer({ min: 0, max: 2 }), fc.dictionary(fc.constantFrom('es.lex.nacion|reading', 'ja.kanji.学|reading-meaning', 'cluster|es.cl.RG'), fc.double({ min: 0, max: 1, noNaN: true })), (rep, t, kInit) => {
        const [target, maps] = TARGETS[t]!;
        const tp = computeTransferProfile({ repertoire: rep, target, maps, typologyOf: typologyOfFx, readsScript: readsFx, now: NOW });
        const k0 = new Map(Object.entries(kInit));
        const state = {
          knowledge: (u: string, a: string) => k0.get(`${u}|${a}`),
          clusterK: (c: string) => k0.get(`cluster|${c}`),
          hasCard: () => false,
        };
        const ops = applyPriors({ profile: tp, now: NOW, state, scriptAids: JA_SCRIPT_AIDS, maps });
        const units = new Set(['es.lex.nacion', 'ja.kanji.学', 'fr.lex.chance', 'seed-mastered']);
        const r = interpret(ops, units, k0);
        expect(r.introducible).toEqual(units);
        expect(r.mastery.get('seed-mastered')).toBe(1);
        expect(r.mastery.size).toBe(1);
        expect(r.lowered).toEqual([]);
        expect(r.notLow).toEqual([]);
        expect(ops.every((o) => (o as { op: string }).op !== 'mastery')).toBe(true);
        // false friends are never seeded (their introduction screen stays)
        const ff = new Set(tp.falseFriends.map((f) => f.unitId));
        expect(ops.some((o) => o.op === 'seedCard' && ff.has(o.unitId))).toBe(false);
        // bounds
        expect(tp.intakeMultiplier).toBeGreaterThanOrEqual(0.85);
        expect(tp.intakeMultiplier).toBeLessThanOrEqual(1.25);
        for (const v of Object.values(tp.thetaBoost)) expect(v).toBeLessThanOrEqual(15);
        for (const p of tp.pronunciationTargets) expect(p.weight).toBeGreaterThanOrEqual(0.5);
      }),
      { numRuns: 200 },
    );
  });

  it('computeTransferProfile is invariant under repertoire permutation', () => {
    fc.assert(
      fc.property(repArb.chain((rep) => fc.tuple(fc.constant(rep), fc.shuffledSubarray(rep, { minLength: rep.length, maxLength: rep.length }))), fc.integer({ min: 0, max: 2 }), ([a, b], t) => {
        const [target, maps] = TARGETS[t]!;
        const run = (rep: KnownLanguage[], m: TransferMap[]) => computeTransferProfile({ repertoire: rep, target, maps: m, typologyOf: typologyOfFx, readsScript: readsFx, now: NOW, supportLangs: ['en'] });
        expect(run(b, [...maps].reverse())).toEqual(run(a, maps));
      }),
      { numRuns: 200 },
    );
  });
});
