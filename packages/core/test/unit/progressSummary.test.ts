// UI_SPEC §3.11 Progress v1 / ALGORITHMS §8.4: counters use only `mastered`, "needs refresh" beside them,
// receptive-only units counted apart ("mastered for reading/listening"), S on the spoken track only.
import { describe, expect, it } from 'vitest';
import { progressSummary, rulerTicks, unitStates } from '../../src';
import type { FacetCode, ReviewEvent, SpokenRoute } from '../../src';

const DAY = 86_400_000;
const dayOf = (ts: number) => String(Math.floor(ts / DAY));
let n = 0;
const ev = (unitId: string, facet: FacetCode, day: number, extra: Partial<ReviewEvent> = {}): ReviewEvent =>
  ({
    id: `e${String(++n).padStart(5, '0')}`, profileId: 'p', lang: 'xx', ts: day * DAY + n, dayKey: String(day), deviceId: 'd', kind: 'review', unitId, facet,
    taskType: 't', mode: 'screen', taskFormat: 'typedShort', correct: true, confidence: 'sure', rating: 3, evidenceWeight: 1, masteryEligible: false, schedulerVersion: 'v', ...extra,
  }) as ReviewEvent;
/** Rated review on day d, eligible recalls on d+7 and d+14 in two contexts, held-out sure transfer on d+15. */
const master = (unitId: string, facet: FacetCode, d = 0, spokenRoute?: SpokenRoute): ReviewEvent[] => {
  const r = spokenRoute ? { spokenRoute } : {};
  return [
    ev(unitId, facet, d, r),
    ev(unitId, facet, d + 7, { masteryEligible: true, contextId: `${unitId}-c1`, ...r }),
    ev(unitId, facet, d + 14, { masteryEligible: true, contextId: `${unitId}-c2`, ...r }),
    ev(unitId, facet, d + 15, { heldOut: true, contextId: `${unitId}-c3`, ...r }),
  ];
};

describe('progressSummary (Progress v1)', () => {
  it('ADR-0047: the same log built from word pieces counts nothing as mastered (all "learning")', () => {
    const pieces = master('lx', 'R').map((e) => ({ ...e, taskFormat: 'pieces' as const, rating: 2 as const, evidenceWeight: 0.5 }));
    const s = progressSummary({ units: [{ id: 'lx', kind: 'lexeme' }], events: pieces, dayOf });
    expect(s.receptive).toEqual({ mastered: 0, needsRefresh: 0 });
    expect(s.productive).toEqual({ mastered: 0, needsRefresh: 0 });
    expect(s.learning).toBe(1);
  });
  it('a passive lexeme with R mastered counts as mastered for reading/listening, not productive', () => {
    const s = progressSummary({ units: [{ id: 'lx', kind: 'lexeme' }], events: master('lx', 'R'), dayOf });
    expect(s.receptive).toEqual({ mastered: 1, needsRefresh: 0 });
    expect(s.productive).toEqual({ mastered: 0, needsRefresh: 0 });
  });
  it('an active lexeme needs R and W; R alone is still learning', () => {
    const s = progressSummary({ units: [{ id: 'lx', kind: 'lexeme', active: true }], events: master('lx', 'R'), dayOf });
    expect(s.learning).toBe(1);
    expect(s.productive.mastered + s.receptive.mastered).toBe(0);
    const t = progressSummary({ units: [{ id: 'lx', kind: 'lexeme', active: true }], events: [...master('lx', 'R'), ...master('lx', 'W', 20)], dayOf });
    expect(t.productive.mastered).toBe(1);
  });
  it('grammar W mastered → productive; S never blocks it and is reported on the spoken track', () => {
    const s = progressSummary({ units: [{ id: 'g', kind: 'grammar' }], events: [...master('g', 'W'), ev('g', 'S', 3, { correct: false, rating: 1 })], dayOf });
    expect(s.productive.mastered).toBe(1);
    expect(s.spoken).toEqual({ selfChecked: 0, verified: 0 });
  });
  it('spoken track: self-compare only → self-checked; any other route among the recalls → verified', () => {
    const units = [{ id: 'a', kind: 'grammar' }, { id: 'b', kind: 'grammar' }];
    const s = progressSummary({ units, events: [...master('a', 'S', 0, 'selfCompare'), ...master('b', 'S', 0, 'stt')], dayOf });
    expect(s.spoken).toEqual({ selfChecked: 1, verified: 1 });
  });
  it('first lapse after mastery → needs refresh, shown beside and not inside the mastered count', () => {
    const s = progressSummary({ units: [{ id: 'g', kind: 'grammar' }], events: [...master('g', 'W'), ev('g', 'W', 30, { correct: false, rating: 1 })], dayOf });
    expect(s.productive).toEqual({ mastered: 0, needsRefresh: 1 });
  });
  it('a mastered unit with a short context pool counts as learning (§5, TEST_PLAN §4.3 item 9)', () => {
    const s = progressSummary({ units: [{ id: 'g', kind: 'grammar' }], events: master('g', 'W'), dayOf, poolStatus: () => 'learning' });
    expect(s).toMatchObject({ learning: 1, productive: { mastered: 0, needsRefresh: 0 } });
  });
  it('units without evidence are new (not counted); units with some evidence are learning', () => {
    const s = progressSummary({ units: [{ id: 'g', kind: 'grammar' }, { id: 'h', kind: 'grammar' }], events: [ev('h', 'W', 0)], dayOf });
    expect(s).toMatchObject({ learning: 1, productive: { mastered: 0 }, receptive: { mastered: 0 } });
  });
});

describe('rulerTicks', () => {
  it('sorts the pack levels by d0 and labels them like the ruler ("≈ N2 (B1–B2)", "≈ B1")', () => {
    expect(rulerTicks([{ label: 'N2', cefrApprox: 'B1–B2', d0: 62 }, { label: 'N5', cefrApprox: 'A1', d0: 20 }, { label: 'B1', cefrApprox: 'B1', d0: 50 }])).toEqual([
      { position: 20, label: '≈ N5 (A1)' },
      { position: 50, label: '≈ B1' },
      { position: 62, label: '≈ N2 (B1–B2)' },
    ]);
  });
});

describe('unitStates (path map, UI_SPEC §3.18)', () => {
  it('maps each unit to new / learning / mastered / needs-refresh with the same fold as the counters', () => {
    const units = [{ id: 'a', kind: 'grammar' }, { id: 'b', kind: 'grammar' }, { id: 'c', kind: 'grammar' }, { id: 'd', kind: 'grammar' }];
    const events = [...master('a', 'W'), ev('b', 'W', 0), ...master('d', 'W'), ev('d', 'W', 30, { correct: false, rating: 1 })];
    expect(unitStates({ units, events, dayOf })).toEqual({ a: 'mastered', b: 'learning', c: 'new', d: 'needs-refresh' });
  });
  it('agrees with the progressSummary counters', () => {
    const units = [{ id: 'a', kind: 'grammar' }, { id: 'b', kind: 'grammar' }];
    const events = [...master('a', 'W'), ev('b', 'W', 0)];
    const st = Object.values(unitStates({ units, events, dayOf }));
    const s = progressSummary({ units, events, dayOf });
    expect(st.filter((x) => x === 'learning').length).toBe(s.learning);
    expect(st.filter((x) => x === 'mastered').length).toBe(s.productive.mastered + s.receptive.mastered);
  });
  it('a short context pool keeps a unit learning', () => {
    expect(unitStates({ units: [{ id: 'g', kind: 'grammar' }], events: master('g', 'W'), dayOf, poolStatus: () => 'learning' })).toEqual({ g: 'learning' });
  });
});
