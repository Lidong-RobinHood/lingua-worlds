// ROADMAP M1 session rules + ALGORITHMS §2.2/§2.3 introduction (M1 subset).
import { describe, expect, it } from 'vitest';
import { ReplayService, SchedulerService, buildRecallTask, entryFacet, gradeRecall, introduceUnit, lockedFacets, newCardRow, pickContext, planSeedSession, seededRng, voidEvent } from '../../src';
import type { CardRow, Clock, ContentContextRow, SeedUnit } from '../../src';

const T = Date.UTC(2026, 0, 10, 9);
const clockAt = (ms: number): Clock => ({ now: () => new Date(ms), localDayKey: () => '2026-01-10' });
const sched = new SchedulerService({ maxIntervalDays: 365, fuzz: false, shortTerm: true });
const units: SeedUnit[] = [
  { id: 'xx.g2', kind: 'grammar', order: 1 },
  { id: 'xx.g1', kind: 'grammar', order: 0 },
  { id: 'xx.l1', kind: 'lexeme', order: 2, active: true, glosses: { en: 'delivery; shipment', de: 'Lieferung' } },
];
const ctx = (id: string, heldOut = false): ContentContextRow => ({ id, unitIds: ['xx.l1'], text: 'La livraison arrive demain.', register: 'neutral', situation: 'logistics update', medium: 'chat', heldOut, gloss: { de: 'Die Lieferung kommt morgen.', en: 'The delivery arrives tomorrow.' }, review: 'unreviewed', json: { targetSpan: [3, 12] } });

describe('introduction (ALGORITHMS §2.2–2.3)', () => {
  it('grammar enters through W; active lexemes through R with L, W, S locked', () => {
    expect(entryFacet({ kind: 'grammar' })).toBe('W');
    expect(entryFacet({ kind: 'grammar', recognitionOnly: true })).toBe('R');
    expect(lockedFacets({ kind: 'lexeme', active: true })).toEqual(['L', 'W', 'S']);
    expect(lockedFacets({ kind: 'lexeme', active: false })).toEqual(['L']);
    const cards = introduceUnit(units[2]!, 'p1', new Date(T));
    expect(cards.map((c) => [c.facet, c.status])).toEqual([['R', 'active'], ['L', 'locked'], ['W', 'locked'], ['S', 'locked']]);
    expect(cards[0]!.introducedAt).toBe(T);
  });
});

describe('planSeedSession', () => {
  it('takes due reviews first, then new units in curriculum order', () => {
    const due: CardRow = { ...newCardRow('p1', 'xx.old', 'W', new Date(T - 86_400_000)), due: T - 1000 };
    const later: CardRow = { ...newCardRow('p1', 'xx.later', 'W', new Date(T)), due: T + 86_400_000 };
    const locked: CardRow = { ...newCardRow('p1', 'xx.old', 'S', new Date(T), 'locked'), due: T - 5000 };
    const p = planSeedSession({ units, cards: [due, later, locked], now: new Date(T), minutes: 2, profile: 'grow', newToday: 0 });
    expect(p.reviews.map((c) => c.unitId)).toEqual(['xx.old']);
    expect(p.newUnits.map((u) => u.id)).toEqual(['xx.g1', 'xx.g2', 'xx.l1']);
    expect(p.estSec).toBeLessThanOrEqual(120 * 1.1);
  });
  it('respects the daily new cap and offers at least one item', () => {
    expect(planSeedSession({ units, cards: [], now: new Date(T), minutes: 60, profile: 'grow', newToday: 19 }).newUnits).toHaveLength(1);
    expect(planSeedSession({ units, cards: [], now: new Date(T), minutes: 60, profile: 'pause', newToday: 0 }).newUnits).toHaveLength(0);
    const many: CardRow[] = Array.from({ length: 40 }, (_, i) => ({ ...newCardRow('p1', `u${i}`, 'W', new Date(T)), due: T - i }));
    const p = planSeedSession({ units: [], cards: many, now: new Date(T), minutes: 2, profile: 'grow', newToday: 0 });
    expect(p.reviews.length).toBeGreaterThanOrEqual(1);
    expect(p.reviews.length).toBeLessThanOrEqual(7);
  });
});

describe('contexts and tasks', () => {
  it('never picks a held-out; prefers the least shown context', () => {
    const c = [ctx('a'), ctx('b'), ctx('h', true)];
    const seen = [{ profileId: 'p1', unitId: 'xx.l1', contextId: 'a', facet: 'R' as const, lastShownAt: 5, count: 1, lastResult: 'ok' as const }];
    expect(pickContext(c, seen, 'R', seededRng(1))!.id).toBe('b');
    expect(pickContext([ctx('h', true)], [], 'R', seededRng(1))).toBeUndefined();
  });
  it('builds a cloze for W and a meaning recall for R', () => {
    const w = buildRecallTask(units[1]!, 'W', ctx('a'), ['de', 'en']);
    expect(w).toMatchObject({ taskType: 'seed-cloze', blank: [3, 12], expected: ['livraison'], cueLang: 'de', checkWith: 'pack', unreviewed: true });
    const r = buildRecallTask(units[2]!, 'R', ctx('a'), ['en']);
    expect(r).toMatchObject({ taskType: 'seed-meaning', highlight: [3, 12], expected: ['delivery', 'shipment'], checkWith: 'gloss' });
    expect(r.clipHash).toBeUndefined();
  });
  it('carries the context clip when the context has rendered audio', () => {
    const t = buildRecallTask(units[1]!, 'W', { ...ctx('a'), audio: { clipHash: 'abc', durMs: 1200 } }, ['en']);
    expect(t.clipHash).toBe('abc');
  });
});

describe('gradeRecall', () => {
  const base = { sched, rng: seededRng(7), lang: 'xx', deviceId: 'd', sessionId: 's', profile: 'grow' as const };
  const task = buildRecallTask(units[1]!, 'W', ctx('a'), ['en']);
  const card = introduceUnit(units[1]!, 'p1', new Date(T))[0]!;
  it('correct + sure → Good, event carries before/after snapshots and replays to the same card', () => {
    const r = gradeRecall({ ...base, task, card, clock: clockAt(T + 60_000), answer: { correct: true, partial: null, confidence: 'sure', rtMs: 7000, hintsUsed: 0, overridden: false, responseText: 'livraison', errorTags: [] } });
    expect(r.event.rating).toBe(3);
    expect(r.event.fsrsBefore!.reps).toBe(0);
    expect(r.card.reps).toBe(1);
    const rebuilt = new ReplayService(sched).rebuild([card], [r.event]);
    expect(rebuilt[0]!.due).toBe(r.card.due);
  });
  it('wrong + sure is a misconception rated Again; unsure correct is Hard', () => {
    const w = gradeRecall({ ...base, task, card, clock: clockAt(T), answer: { correct: false, partial: null, confidence: 'sure', rtMs: 7000, hintsUsed: 0, overridden: false, responseText: 'x', errorTags: [] } });
    expect([w.event.rating, w.event.misconception]).toEqual([1, true]);
    const u = gradeRecall({ ...base, task, card, clock: clockAt(T), answer: { correct: true, partial: null, confidence: 'unsure', rtMs: 7000, hintsUsed: 0, overridden: false, responseText: 'livraison', errorTags: [] } });
    expect(u.event.rating).toBe(2);
  });
  it('an override voids the original event; replay ignores it', () => {
    const wrong = gradeRecall({ ...base, task, card, clock: clockAt(T), answer: { correct: false, partial: null, confidence: 'sure', rtMs: 7000, hintsUsed: 0, overridden: false, responseText: 'livraisons', errorTags: [] } });
    const v = voidEvent(wrong.event, clockAt(T + 1), seededRng(3));
    const over = gradeRecall({ ...base, task, card, clock: clockAt(T + 2), answer: { correct: true, partial: null, confidence: 'sure', rtMs: 7000, hintsUsed: 0, overridden: true, responseText: 'livraisons', errorTags: [] } });
    expect([over.event.rating, over.event.evidenceWeight]).toEqual([2, 0.6]);
    const rebuilt = new ReplayService(sched).rebuild([card], [wrong.event, v, over.event]);
    expect(rebuilt[0]!.lapses).toBe(0);
    expect(rebuilt[0]!.due).toBe(over.card.due);
  });
});

describe('pickContext gap fairness', () => {
  it('prefers clozes whose gap is at most half the sentence, falling back when none is', () => {
    const long = { ...ctx('xx.l1#1'), json: { targetSpan: [0, 20] } };
    const fair = { ...ctx('xx.l1#2'), json: { targetSpan: [3, 12] } };
    for (let i = 0; i < 5; i++) expect(pickContext([long, fair], [], 'W', seededRng(i))!.id).toBe('xx.l1#2');
    expect(pickContext([long], [], 'W', seededRng(1))!.id).toBe('xx.l1#1');
  });
});
