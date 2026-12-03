// ALGORITHMS §26.1 first encounter for new grammar and chunks: guess-first pretest, explanation, notice, entry task.
import { describe, expect, it } from 'vitest';
import { ReplayService, SchedulerService, evidenceOnlyEvent, explanationCollapsed, firstEncounterEnabled, introduceUnit, noticeHit, seededRng, tapSegments } from '../../src';
import type { Clock } from '../../src';

const T = Date.UTC(2026, 0, 10, 9);
const clock: Clock = { now: () => new Date(T), localDayKey: () => '2026-01-10' };
const sched = new SchedulerService({ maxIntervalDays: 365, fuzz: false, shortTerm: true });

describe('first-encounter gating (§26.1, PRETEST)', () => {
  it('grammar and chunks get the sequence; lexemes do not (pretest off by default)', () => {
    expect(firstEncounterEnabled({ kind: 'grammar' })).toBe(true);
    expect(firstEncounterEnabled({ kind: 'chunk' })).toBe(true);
    expect(firstEncounterEnabled({ kind: 'lexeme' })).toBe(false);
  });
  it('correct and sure collapses the explanation; anything else keeps it full', () => {
    expect(explanationCollapsed({ correct: true, confidence: 'sure' })).toBe(true);
    expect(explanationCollapsed({ correct: true, confidence: 'unsure' })).toBe(false);
    expect(explanationCollapsed({ correct: false, confidence: 'sure' })).toBe(false);
    expect(explanationCollapsed(undefined)).toBe(false);
  });
});

describe('pretest and notice events', () => {
  const base = { clock, rng: seededRng(1), profileId: 'p', lang: 'xx', deviceId: 'd', sessionId: 's', unitId: 'xx.g1', contextId: 'xx.g1#2', taskType: 'seed-cloze' };
  it('pretest: weight 0.3, no rating, never mastery-eligible; replay leaves the card New', () => {
    const e = evidenceOnlyEvent({ ...base, kind: 'pretest', facet: 'W', correct: true, confidence: 'sure', response: 'x', rtMs: 4000 });
    expect([e.kind, e.evidenceWeight, e.rating, e.masteryEligible]).toEqual(['pretest', 0.3, undefined, false]);
    const card = introduceUnit({ id: 'xx.g1', kind: 'grammar', order: 0 }, 'p', new Date(T))[0]!;
    const [rebuilt] = new ReplayService(sched).rebuild([card], [e]);
    expect([rebuilt!.state, rebuilt!.reps]).toEqual([0, 0]);
  });
  it('"I don\'t know" is a wrong pretest without confidence', () => {
    const e = evidenceOnlyEvent({ ...base, kind: 'pretest', facet: 'W', correct: false, response: '', rtMs: 2000 });
    expect([e.correct, e.confidence]).toEqual([false, undefined]);
  });
  it('notice: exposure on facet R, weight 0.15, not evidence of recall', () => {
    const e = evidenceOnlyEvent({ ...base, kind: 'exposure', facet: 'R', taskType: 'notice', correct: true, rtMs: 3000 });
    expect([e.kind, e.facet, e.evidenceWeight, e.masteryEligible, e.rating]).toEqual(['exposure', 'R', 0.15, false, undefined]);
  });
});

describe('notice span taps (no options: any span can be tapped)', () => {
  it('spaced text → words (punctuation trimmed); unspaced text → characters without punctuation', () => {
    expect(tapSegments('Ayer, fui al cine.').map((s) => s.text)).toEqual(['Ayer', 'fui', 'al', 'cine']);
    expect(tapSegments('Ayer, fui al cine.')[3]).toEqual({ text: 'cine', start: 13, end: 17 });
    expect(tapSegments('明日、行く。').map((s) => s.text)).toEqual(['明', '日', '行', 'く']);
  });
  it('a tap counts when the segment overlaps the target span', () => {
    expect(noticeHit([9, 12], { start: 10, end: 12 })).toBe(true);
    expect(noticeHit([9, 12], { start: 12, end: 15 })).toBe(false);
    expect(noticeHit([9, 12], { start: 0, end: 9 })).toBe(false);
  });
});
