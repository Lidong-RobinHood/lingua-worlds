// ALGORITHMS §19 "Why?" probes, offline self-compare path (unit tests listed in §19).
import { describe, expect, it } from 'vitest';
import {
  WHY_MAX_PER_SESSION,
  WHY_UNIT_COOLDOWN_DAYS,
  applyWhyVerdict,
  evaluate,
  foldMastery,
  lastWhyAt,
  seededRng,
  selfCompareWhy,
  shouldAskWhy,
  whyEvent,
} from '../../src';
import type { Grade, PickerContext, ReviewEvent, Rng } from '../../src';

const DAY = 86_400_000;
const T0 = Date.UTC(2026, 3, 1, 9);
const always: Rng = { next: () => 0, fork: () => always };
const never: Rng = { next: () => 0.99, fork: () => never };
const ask = (over: Partial<Parameters<typeof shouldAskWhy>[0]> = {}) =>
  shouldAskWhy({ unitKind: 'grammar', correct: true, confidence: 'sure', mode: 'screen', pickerContext: 'home', sessionWhyCount: 0, now: T0, rng: always, ...over });

describe('shouldAskWhy', () => {
  it('asks for correct+sure answers on grammar, variant, pragmatics and chunk units on screen', () => {
    for (const unitKind of ['grammar', 'variant', 'pragmatics', 'chunk']) expect(ask({ unitKind })).toBe(true);
    for (const unitKind of ['lexeme', 'script', 'culture']) expect(ask({ unitKind })).toBe(false);
    expect(ask({ correct: false })).toBe(false);
    expect(ask({ confidence: 'unsure' })).toBe(false);
  });
  it('never in audio', () => {
    expect(ask({ mode: 'audio' })).toBe(false);
    for (const pickerContext of ['transit-audio', 'walk', 'gym', 'car'] as PickerContext[]) expect(ask({ pickerContext })).toBe(false);
  });
  it('cap per session', () => {
    expect(ask({ sessionWhyCount: WHY_MAX_PER_SESSION - 1 })).toBe(true);
    expect(ask({ sessionWhyCount: WHY_MAX_PER_SESSION })).toBe(false);
  });
  it('per-unit cooldown', () => {
    expect(ask({ lastWhyAt: T0 - (WHY_UNIT_COOLDOWN_DAYS - 1) * DAY })).toBe(false);
    expect(ask({ lastWhyAt: T0 - WHY_UNIT_COOLDOWN_DAYS * DAY })).toBe(true);
  });
  it('asks with probability WHY_PROB via the injected Rng, drawing only when eligible', () => {
    expect(ask({ rng: never })).toBe(false);
    let draws = 0;
    const counting: Rng = { next: () => (draws++, 0), fork: () => counting };
    ask({ rng: counting, mode: 'audio' });
    expect(draws).toBe(0);
    const rng = seededRng(11);
    let yes = 0;
    for (let i = 0; i < 4000; i++) if (ask({ rng })) yes++;
    expect(yes / 4000).toBeGreaterThan(0.12);
    expect(yes / 4000).toBeLessThan(0.18);
  });
});

const grade = (over: Partial<Grade> = {}): Grade => ({
  kind: 'review', facet: 'W', taskFormat: 'typedShort', correct: true, confidence: 'sure', hintsUsed: 0, replays: 0, overridden: false, mode: 'screen', ...over,
});

describe('applyWhyVerdict (before FSRS apply)', () => {
  const ev = evaluate(grade(), 'normal', { sttCheckPassed: false });
  it('the base evaluation is Good and eligible', () => {
    expect(ev).toMatchObject({ rating: 3, masteryEligible: true });
  });
  it("'wrong' downgrades Good → Hard and clears eligibility", () => {
    expect(applyWhyVerdict(ev, 'wrong')).toMatchObject({ rating: 2, masteryEligible: false });
    expect(applyWhyVerdict({ ...ev, rating: 4 }, 'wrong').rating).toBe(2);
    expect(applyWhyVerdict({ ...ev, rating: 1 }, 'wrong').rating).toBe(1);
  });
  it("'partial' clears eligibility only; 'ok' and 'self' change nothing", () => {
    expect(applyWhyVerdict(ev, 'partial')).toEqual({ ...ev, masteryEligible: false });
    expect(applyWhyVerdict(ev, 'ok')).toEqual(ev);
    expect(applyWhyVerdict(ev, 'self')).toEqual(ev);
  });
});

const answered: ReviewEvent = {
  id: 'r1', profileId: 'p', lang: 'xx', ts: T0, dayKey: '2026-04-01', sessionId: 's', deviceId: 'd', kind: 'review', unitId: 'g1', facet: 'W',
  taskType: 'cloze', contextId: 'c1', mode: 'screen', pickerContext: 'home', taskFormat: 'typedShort', correct: true, confidence: 'sure', rating: 3,
  evidenceWeight: 1, masteryEligible: true, schedulerVersion: 'v',
};

describe('offline self-compare and the why event', () => {
  it('offline grading shows the reference explanation and yields verdict self', () => {
    expect(selfCompareWhy({ reference: 'Because the action is finished.' })).toEqual({ verdict: 'self', reference: 'Because the action is finished.' });
  });
  it("the 'why' event: weight 0.3 for 'self', no rating, never mastery-eligible", () => {
    const w = whyEvent({ answered, id: 'w1', ts: T0 + 1000, dayKey: '2026-04-01', prompt: 'why.prompt', answer: 'finished action', verdict: 'self' });
    expect(w).toMatchObject({ id: 'w1', kind: 'why', unitId: 'g1', facet: 'W', sessionId: 's', evidenceWeight: 0.3, masteryEligible: false, correct: true });
    expect(w.rating).toBeUndefined();
    expect(w.why).toEqual({ prompt: 'why.prompt', answer: 'finished action', verdict: 'self' });
    expect(whyEvent({ answered, id: 'w2', ts: T0, dayKey: 'd', prompt: 'p', answer: 'a', verdict: 'wrong' })).toMatchObject({ evidenceWeight: 1, correct: false });
  });
  it('a why event never schedules and never counts toward mastery', () => {
    const w = whyEvent({ answered, id: 'w1', ts: T0 + 8 * DAY, dayKey: 'x', prompt: 'p', answer: 'a', verdict: 'self' });
    const without = foldMastery([answered], (t) => String(Math.floor(t / DAY))).get('g1|W');
    const withWhy = foldMastery([answered, w], (t) => String(Math.floor(t / DAY))).get('g1|W');
    expect(withWhy).toEqual(without);
  });
  it('lastWhyAt finds the latest why event of a unit', () => {
    const log = [answered, whyEvent({ answered, id: 'a', ts: T0 + 5, dayKey: 'x', prompt: 'p', answer: 'a', verdict: 'self' }), whyEvent({ answered, id: 'b', ts: T0 + 9, dayKey: 'x', prompt: 'p', answer: 'a', verdict: 'self' })];
    expect(lastWhyAt(log, 'g1')).toBe(T0 + 9);
    expect(lastWhyAt(log, 'other')).toBeUndefined();
  });
});
