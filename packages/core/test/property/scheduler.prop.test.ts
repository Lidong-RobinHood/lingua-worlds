// TEST_PLAN §4.1 properties 1–4 (200 runs in CI). Mastery and learner cells join the replay in M2a.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import type { CardRow, EvidenceKind, Rating, ReviewEvent } from '../../src';
import { ReplayService, applyEventToCard, cardKey } from '../../src/scheduler/ReplayService';
import { SchedulerService, newCardRow } from '../../src/scheduler/SchedulerService';

const sched = new SchedulerService({ maxIntervalDays: 365, fuzz: true, shortTerm: true });
const T0 = Date.UTC(2026, 0, 1, 9);
const UNITS = ['es.gram.ES001', 'es.gram.ES002', 'es.lexeme.casa'];
const FSRS_FIELDS = ['state', 'due', 'stability', 'difficulty', 'reps', 'lapses', 'scheduledDays', 'elapsedDays', 'learningSteps'] as const;
const NO_RATING_KINDS: EvidenceKind[] = ['exposure', 'mock', 'probe', 'pretest', 'challenge'];

const eventArb = fc.record({
  unit: fc.constantFrom(...UNITS),
  facet: fc.constantFrom('R' as const, 'W' as const),
  gapMin: fc.integer({ min: 1, max: 60 * 24 * 40 }),
  rating: fc.option(fc.constantFrom<Rating>(1, 2, 3, 4), { nil: undefined }),
  kind: fc.constantFrom<EvidenceKind>('review', 'review', 'review', 'self_report', 'exposure', 'pretest', 'probe'),
  dr: fc.constantFrom(0.8, 0.85, 0.9),
});


function toEvents(raw: { unit: string; facet: 'R' | 'W'; gapMin: number; rating: Rating | undefined; kind: EvidenceKind; dr: number }[]): ReviewEvent[] {
  let ts = T0;
  return raw.map((r, i) => {
    ts += r.gapMin * 60_000;
    const rated = r.rating !== undefined && !NO_RATING_KINDS.includes(r.kind);
    return {
      id: `e${String(i).padStart(4, '0')}`,
      profileId: 'p1', lang: 'es', ts, dayKey: '', deviceId: 'd', kind: r.kind, unitId: r.unit, facet: r.facet,
      taskType: 'T', mode: 'screen', evidenceWeight: 1, masteryEligible: false, schedulerVersion: 'v',
      desiredRetention: r.dr, ...(rated ? { rating: r.rating } : {}),
    } as ReviewEvent;
  });
}

const base = (): CardRow[] => UNITS.flatMap((u) => (['R', 'W'] as const).map((f) => newCardRow('p1', u, f, new Date(T0))));
const strip = (cs: CardRow[]) => Object.fromEntries(cs.map((c) => [cardKey(c), Object.fromEntries(FSRS_FIELDS.map((k) => [k, c[k]]))]));

describe('scheduler invariants (TEST_PLAN §4.1)', () => {
  it('1. replay equality: rebuild from a shuffled log = incremental application', () => {
    fc.assert(
      fc.property(fc.array(eventArb, { maxLength: 500 }), fc.integer(), (raw, seed) => {
        const events = toEvents(raw.map((r) => ({ ...r, rating: r.rating })));
        const live = new Map(base().map((c) => [cardKey(c), c]));
        for (const ev of events) {
          const next = applyEventToCard(sched, live.get(cardKey(ev)), ev);
          if (next) live.set(cardKey(ev), next);
        }
        const shuffled = [...events].sort((a, b) => ((a.id.charCodeAt(4) * 31 + seed) % 7) - ((b.id.charCodeAt(4) * 31 + seed) % 7));
        const rebuilt = new ReplayService(sched).rebuild(base(), shuffled);
        expect(strip(rebuilt)).toEqual(strip([...live.values()]));
      }),
      { numRuns: 200 },
    );
  });

  it('1b. voided events are excluded from the rebuild', () => {
    const events = toEvents([{ unit: UNITS[0]!, facet: 'R', gapMin: 1, rating: 1, kind: 'review', dr: 0.9 }]);
    const voidEv = { ...events[0]!, id: 'v1', kind: 'void' as const, voidsEventId: events[0]!.id, ts: events[0]!.ts + 1 };
    delete (voidEv as Partial<ReviewEvent>).rating;
    const rebuilt = new ReplayService(sched).rebuild(base(), [...events, voidEv]);
    expect(rebuilt.find((c) => c.unitId === UNITS[0] && c.facet === 'R')!.reps).toBe(0);
  });

  it('2. events without a rating never change FSRS fields', () => {
    fc.assert(
      fc.property(fc.constantFrom(...NO_RATING_KINDS), fc.integer({ min: 0, max: 10 }), (kind, n) => {
        let card = newCardRow('p1', 'u', 'R', new Date(T0));
        for (let i = 0; i < n; i++) card = sched.apply(card, 3, new Date(card.due), 0.9).next;
        const ev = toEvents([{ unit: 'u', facet: 'R', gapMin: 5, rating: undefined, kind, dr: 0.9 }])[0]!;
        expect(applyEventToCard(sched, card, ev)).toBe(card);
      }),
      { numRuns: 200 },
    );
  });

  it('3. due > lastReview and scheduledDays ≤ MAX_INTERVAL_DAYS for any rating sequence', () => {
    fc.assert(
      fc.property(fc.array(fc.tuple(fc.constantFrom<Rating>(1, 2, 3, 4), fc.integer({ min: 0, max: 400 })), { maxLength: 60 }), (seq) => {
        let card = newCardRow('p1', 'u', 'W', new Date(T0));
        let at = T0;
        for (const [rating, lateDays] of seq) {
          at = Math.max(at, card.due) + lateDays * 86_400_000;
          card = sched.apply(card, rating, new Date(at), 0.9).next;
          expect(card.due).toBeGreaterThan(card.lastReview!);
          expect(card.scheduledDays).toBeLessThanOrEqual(365);
        }
      }),
      { numRuns: 200 },
    );
  });

  it('4. lower desired retention never gives a shorter next interval (Review state)', () => {
    fc.assert(
      fc.property(fc.array(fc.constantFrom<Rating>(2, 3, 4), { minLength: 3, maxLength: 12 }), fc.constantFrom<Rating>(2, 3, 4), fc.integer({ min: 0, max: 60 }), (warm, rating, late) => {
        let card = newCardRow('p1', 'u', 'W', new Date(T0));
        for (const r of warm) card = sched.apply(card, r, new Date(card.due), 0.9).next;
        if (card.state !== 2) return;
        const at = new Date(card.due + late * 86_400_000);
        const hi = new SchedulerService({ maxIntervalDays: 365, fuzz: false, shortTerm: true }).apply(card, rating, at, 0.9).next;
        const lo = new SchedulerService({ maxIntervalDays: 365, fuzz: false, shortTerm: true }).apply(card, rating, at, 0.8).next;
        expect(lo.scheduledDays).toBeGreaterThanOrEqual(hi.scheduledDays);
      }),
      { numRuns: 200 },
    );
  });
});
