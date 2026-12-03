// TEST_PLAN §4.3 honest mastery (200 runs): items 1, 2, 3, 4, 5, 7, 8, 9 over random event sequences.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { evaluate, foldMastery, introduceFacets, unitMastery, unlockAfterApply } from '../../src';
import type { ReviewEvent } from '../../src';

const DAY = 86_400_000;
const T0 = Date.UTC(2026, 0, 1, 9);
const dayOf = (ts: number) => new Date(ts).toISOString().slice(0, 10);

const stepArb = fc.record({
  gapHours: fc.integer({ min: 0, max: 24 * 12 }),
  kind: fc.constantFrom('review', 'review', 'review', 'audit', 'transfer', 'exposure', 'pretest', 'self_report', 'challenge', 'mock'),
  correct: fc.boolean(),
  sure: fc.boolean(),
  hints: fc.constantFrom(0, 0, 0, 1),
  overridden: fc.constantFrom(false, false, false, true),
  slow: fc.constantFrom(false, false, true),
  choice: fc.constantFrom(false, false, false, true),
  heldOut: fc.constantFrom(false, false, true),
  ctx: fc.integer({ min: 0, max: 5 }),
  source: fc.constantFrom(undefined, 'writing', 'conversation'),
});

type Step = typeof stepArb extends fc.Arbitrary<infer T> ? T : never;

function toEvents(steps: Step[]): ReviewEvent[] {
  let ts = T0;
  return steps.map((s, k) => {
    ts += s.gapHours * 3_600_000;
    const graded = s.kind === 'review' || s.kind === 'audit' || s.kind === 'transfer';
    const eligible = graded && s.kind !== 'transfer' && s.correct && s.sure && !s.hints && !s.overridden && !s.slow && !s.choice && !s.heldOut;
    const e: ReviewEvent = {
      id: `e${String(k).padStart(4, '0')}`, profileId: 'p', lang: 'xx', ts, dayKey: dayOf(ts), deviceId: 'd', kind: s.kind as ReviewEvent['kind'], unitId: 'u', facet: 'W', taskType: 't', mode: 'screen',
      contextId: s.heldOut ? `h${s.ctx}` : `c${s.ctx}`, heldOut: s.heldOut, correct: s.correct, confidence: s.sure ? 'sure' : 'unsure', hintsUsed: s.hints, overridden: s.overridden,
      taskFormat: s.choice ? 'choice' : 'typedShort', evidenceWeight: 1, masteryEligible: eligible, schedulerVersion: 'v',
      ...(graded ? { rating: (s.correct ? (s.sure && !s.hints && !s.overridden ? 3 : 2) : 1) as 1 | 2 | 3 } : {}),
      ...(s.kind === 'transfer' && s.source ? { transferSource: s.source as 'writing' | 'conversation' } : {}),
    };
    return e;
  });
}

describe('honest mastery properties (TEST_PLAN §4.3)', () => {
  it('1 + 2: mastered ⇒ ≥ 2 eligible recalls ≥ 7 d apart in distinct contexts + a transfer; ineligible events never are recalls', () => {
    fc.assert(
      fc.property(fc.array(stepArb, { minLength: 1, maxLength: 60 }), (steps) => {
        const events = toEvents(steps);
        const byId = new Map(events.map((e) => [e.id, e]));
        const m = foldMastery(events, dayOf).get('u|W');
        if (!m) return;
        for (const r of m.recalls) expect(byId.get(r.eventId)!.masteryEligible).toBe(true);
        if (m.masteredAt !== undefined) {
          expect(m.recalls.length).toBeGreaterThanOrEqual(2);
          for (let k = 1; k < m.recalls.length; k++) expect(m.recalls[k]!.ts - m.recalls[k - 1]!.ts).toBeGreaterThanOrEqual(7 * DAY);
          expect(new Set(m.recalls.map((r) => r.contextId)).size).toBe(m.recalls.length);
          expect(m.transferEventId).toBeDefined();
        }
      }),
      { numRuns: 200 },
    );
  });
  it('3: needs-refresh transitions (same-day misses keep it; later-day lapse or failed audit revokes)', () => {
    fc.assert(
      fc.property(fc.array(stepArb, { minLength: 2, maxLength: 60 }), (steps) => {
        const events = toEvents(steps);
        for (let k = 1; k < events.length; k++) {
          const before = foldMastery(events.slice(0, k), dayOf).get('u|W');
          const after = foldMastery(events.slice(0, k + 1), dayOf).get('u|W')!;
          const e = events[k]!;
          if (!before || before.masteredAt === undefined) continue;
          if (e.kind === 'audit' && e.correct === false) expect(after.masteredAt).toBeUndefined();
          else if (e.rating === 1 && before.needsRefreshSince === undefined && before.refreshedAt === undefined) {
            expect(after.needsRefreshSince).toBe(e.ts);
            expect(after.recalls).toEqual(before.recalls);
          } else if (e.rating === 1 && before.needsRefreshSince !== undefined) {
            if (dayOf(e.ts) === dayOf(before.needsRefreshSince)) {
              expect(after.masteredAt).toBeDefined();
              expect(after.recalls).toEqual(before.recalls);
            } else expect(after.masteredAt).toBeUndefined();
          }
        }
      }),
      { numRuns: 200 },
    );
  });
  it('7 + 8: unit mastery ignores S; LLM-verified transfer needs no confidence, held-out transfer needs sure', () => {
    fc.assert(
      fc.property(fc.array(stepArb, { minLength: 1, maxLength: 40 }), (steps) => {
        const events = toEvents(steps);
        const sEvents = events.map((e) => ({ ...e, facet: 'S' as const, id: `s${e.id}` }));
        const withS = foldMastery([...events, ...sEvents], dayOf);
        const without = foldMastery(events, dayOf);
        expect(unitMastery(['W'], withS, 'u')).toEqual(unitMastery(['W'], without, 'u'));
        const m = without.get('u|W');
        if (m?.transferEventId) {
          const t = events.find((e) => e.id === m.transferEventId)!;
          const llmVerified = t.kind === 'transfer' && !!t.transferSource;
          if (!llmVerified) expect(t.heldOut === true && t.confidence === 'sure').toBe(true);
        }
      }),
      { numRuns: 200 },
    );
  });

  it('4: probes, challenges, exposures, pretests and mock answers never set masteredAt, whatever their flags', () => {
    fc.assert(
      fc.property(fc.array(stepArb, { minLength: 1, maxLength: 60 }), fc.constantFrom('probe', 'challenge', 'exposure', 'pretest', 'mock'), (steps, kind) => {
        const events = toEvents(steps).map((e) => ({ ...e, kind: kind as ReviewEvent['kind'], masteryEligible: true, heldOut: true, confidence: 'sure' as const, correct: true }));
        expect(foldMastery(events, dayOf).get('u|W')?.masteredAt).toBeUndefined();
      }),
      { numRuns: 200 },
    );
  });

  it('5: recognition-only units never get S, W or V cards, through introduction or unlocking', () => {
    fc.assert(
      fc.property(fc.constantFrom('lexeme', 'chunk', 'grammar', 'variant', 'proverb', 'mined', 'captured'), fc.boolean(), fc.boolean(), (kind, active, kept) => {
        const u = { id: 'u', kind, active, kept, recognitionOnly: true };
        let cards = introduceFacets(u, 'p', new Date(T0), { productionAllowed: () => true });
        for (let round = 0; round < 3; round++)
          for (const c of cards.filter((x) => x.status !== 'locked')) {
            const out = unlockAfterApply(u, { ...c, stability: 30 }, cards, new Date(T0), { productionAllowed: () => true });
            cards = cards.map((x) => out.find((o) => o.facet === x.facet) ?? x);
          }
        expect(cards.map((c) => c.facet).filter((f) => f === 'S' || f === 'W' || f === 'V')).toEqual([]);
      }),
      { numRuns: 200 },
    );
  });

  it('9: a unit whose context pool is short is never mastered and shows as "learning"', () => {
    fc.assert(
      fc.property(fc.array(stepArb, { minLength: 1, maxLength: 60 }), (steps) => {
        const states = foldMastery(toEvents(steps), dayOf);
        const st = unitMastery(['W'], states, 'u', { poolShort: true }).state;
        expect(st === 'mastered' || st === 'needs-refresh').toBe(false);
        if (states.has('u|W')) expect(st).toBe('learning');
      }),
      { numRuns: 200 },
    );
  });
  it('ADR-0047: a log of only correct word-pieces answers never grants mastery (evaluated or with forged flags)', () => {
    const piecesArb = fc.record({
      gapHours: fc.integer({ min: 0, max: 24 * 20 }),
      kind: fc.constantFrom('review', 'audit', 'transfer'),
      sure: fc.boolean(),
      rt: fc.constantFrom('fast', 'normal', 'slow', 'na'),
      heldOut: fc.boolean(),
      ctx: fc.integer({ min: 0, max: 9 }),
      forge: fc.boolean(),
      source: fc.constantFrom(undefined, 'writing', 'conversation', 'sentence'),
    });
    fc.assert(
      fc.property(fc.array(piecesArb, { minLength: 1, maxLength: 60 }), (steps) => {
        let ts = T0;
        const events: ReviewEvent[] = steps.map((s, k) => {
          ts += s.gapHours * 3_600_000;
          const kind = s.kind as 'review' | 'audit' | 'transfer';
          const r = evaluate({ kind, facet: 'W', taskFormat: 'pieces', correct: true, confidence: s.sure ? 'sure' : 'unsure', hintsUsed: 0, replays: 0, overridden: false, mode: 'screen', pickerContext: 'home' }, s.rt as 'fast', { sttCheckPassed: true });
          expect(r).toMatchObject({ rating: 2, masteryEligible: false });
          return {
            id: `e${String(k).padStart(4, '0')}`, profileId: 'p', lang: 'xx', ts, dayKey: dayOf(ts), deviceId: 'd', kind, unitId: 'u', facet: 'W', taskType: 't', mode: 'screen',
            contextId: s.heldOut ? `h${s.ctx}` : `c${s.ctx}`, heldOut: s.heldOut, correct: true, confidence: s.sure ? 'sure' : 'unsure', hintsUsed: 0, overridden: false,
            taskFormat: 'pieces', rating: r.rating!, evidenceWeight: r.weight, masteryEligible: s.forge ? true : r.masteryEligible, schedulerVersion: 'v',
            ...(kind === 'transfer' && s.source ? { transferSource: s.source as 'writing' } : {}),
          };
        });
        const m = foldMastery(events, dayOf).get('u|W')!;
        expect(m.masteredAt).toBeUndefined();
        expect(m.recalls).toEqual([]);
        expect(m.transferEventId).toBeUndefined();
        expect(unitMastery(['W'], foldMastery(events, dayOf), 'u').state).toBe('learning');
      }),
      { numRuns: 200 },
    );
  });
});
