// ALGORITHMS §26.1 first encounter for new grammar and chunks: guess-first pretest, explanation, notice, entry task.
import { describe, expect, it } from 'vitest';
import { ReplayService, SchedulerService, evidenceOnlyEvent, explanationCollapsed, firstEncounterEnabled, introExample, introduceUnit, noticeHit, seededRng, tapSegments } from '../../src';
import type { Clock, ContentContextRow } from '../../src';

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

describe('introExample: an example sentence for a new item that has none of its own (learner check S6)', () => {
  const ctx = (id: string, text: string, over: Partial<ContentContextRow> = {}): ContentContextRow => ({ id, unitIds: ['u1'], text, heldOut: false, gloss: { en: `en ${id}` }, review: 'unreviewed', ...over }) as ContentContextRow;
  const pool = [
    ctx('c1', 'a long sentence without a clip here'),
    ctx('c2', 'short, with clip', { audio: { clipHash: 'h2', durMs: 900 } }),
    ctx('c3', 'the held-out one', { heldOut: true, audio: { clipHash: 'h3', durMs: 900 } }),
    ctx('c4', 'longer sentence, also with a clip', { audio: { clipHash: 'h4', durMs: 900 } }),
    ctx('c5', 'x', { gloss: {} }),
  ];
  it('prefers a sentence with a clip, then the shortest', () => {
    expect(introExample(pool, 'u1', [])?.id).toBe('c2');
  });
  it('never the sentence the learner is about to be asked on, and never a held-out one (ALGORITHMS §4)', () => {
    expect(introExample(pool, 'u1', ['c2'])?.id).toBe('c4');
    expect(introExample(pool, 'u1', ['c2', 'c4'])?.id).toBe('c1');
    expect(introExample([pool[2]!], 'u1', [])).toBeUndefined();
  });
  it('needs a translation; nothing is shown otherwise', () => {
    expect(introExample([pool[4]!], 'u1', [])).toBeUndefined();
  });
});
