// ADR-0061 grammar quiz: evidence ("counts a little"), the mastery fold, the checker of the five types and the round.
import { describe, expect, it } from 'vitest';
import { EVIDENCE_WEIGHT, QUIZ, ENGINE_PARAMS_VERSION } from '../../src/config/defaults';
import { evaluate, type Grade } from '../../src/scheduler/EvidenceService';
import { foldMastery } from '../../src/engine/MasteryService';
import { buildQuizRound, quizCorrect, quizEvent, quizCard, type PackQuiz, type PackQuizItem } from '../../src/quiz/Quiz';
import { checkPackQuiz, packQuizSchema } from '../../src/quiz/quizSchema';
import { SchedulerService, newCardRow } from '../../src/scheduler/SchedulerService';
import { applyEventToCard } from '../../src/scheduler/ReplayService';
import type { ReviewEvent } from '../../src/model/events';
import type { CardRow } from '../../src/model/rows';

const DAY = 86_400_000;
const T0 = Date.UTC(2026, 0, 1, 9);
const dayOf = (ts: number) => new Date(ts).toISOString().slice(0, 10);
const g = (o: Partial<Grade>): Grade => ({ kind: 'quiz', facet: 'W', taskFormat: 'choice', hintsUsed: 0, replays: 0, overridden: false, mode: 'screen', ...o });
const gloss = { en: 'e', de: 'd', zh: 'z' };

const items: PackQuizItem[] = [
  { id: 'xx.quiz.choose.1', type: 'choose', unitId: 'u1', before: 'A ', after: ' B.', options: ['p', 'q', 'r'], answer: 1, notes: [gloss, gloss, gloss], explain: gloss, review: 'ai-draft' },
  { id: 'xx.quiz.nuance.1', type: 'nuance', unitId: 'u2', situation: gloss, before: 'A ', after: ' B.', options: ['p', 'q'], answer: 0, explain: gloss, review: 'ai-draft' },
  { id: 'xx.quiz.order.1', type: 'order', unitId: 'u3', before: 'A ', after: ' B.', pieces: ['w', 'x', 'y', 'z'], star: 2, explain: gloss, review: 'ai-draft' },
  { id: 'xx.quiz.particle.1', type: 'particle', unitId: 'u4', before: 'A', after: 'B.', options: ['p', 'q', 'r'], answer: 2, explain: gloss, review: 'ai-draft' },
  { id: 'xx.quiz.mistake.1', type: 'mistake', unitId: 'u5', parts: ['A', 'bad', 'B.'], wrong: 1, fix: 'good', explain: gloss, review: 'ai-draft' },
];
const quiz: PackQuiz = { join: ' ', items };

const rng = (seed = 1) => {
  let s = seed;
  const r = { next: () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646, int: (n: number) => Math.floor(r.next() * n), fork: () => rng(s + 7) };
  return r;
};

describe('defaults (ADR-0061)', () => {
  it('a quiz answer weighs 0.5 either way; a round has 8 questions; params version 10', () => {
    expect(EVIDENCE_WEIGHT.quiz).toBe(0.5);
    expect(EVIDENCE_WEIGHT.quizMiss).toBe(0.5);
    expect(QUIZ.items).toBe(8);
    expect(ENGINE_PARAMS_VERSION).toBeGreaterThanOrEqual(10);
  });
});

describe('evaluate: kind quiz (ALGORITHMS §3.3)', () => {
  const ctx = { sttCheckPassed: true };
  it('right → Hard at 0.5, never eligible, whatever the confidence or speed', () => {
    for (const rt of ['fast', 'normal', 'slow'] as const) expect(evaluate(g({ correct: true, confidence: 'sure' }), rt, ctx)).toEqual({ rating: 2, weight: 0.5, masteryEligible: false });
  });
  it('wrong → Again at 0.5, not eligible, never a misconception', () => {
    expect(evaluate(g({ correct: false, confidence: 'sure' }), 'normal', ctx)).toEqual({ rating: 1, weight: 0.5, masteryEligible: false });
  });
});

describe('quizCorrect: the five types', () => {
  it('choose / nuance / particle: the chosen option index', () => {
    expect(quizCorrect(items[0]!, { choice: 1 })).toBe(true);
    expect(quizCorrect(items[0]!, { choice: 0 })).toBe(false);
    expect(quizCorrect(items[1]!, { choice: 0 })).toBe(true);
    expect(quizCorrect(items[3]!, { choice: 2 })).toBe(true);
    expect(quizCorrect(items[3]!, { tap: 2 })).toBe(false);
  });
  it('order: right when the piece at ★ is right (other pieces may differ), incomplete orders are wrong', () => {
    expect(quizCorrect(items[2]!, { order: [0, 1, 2, 3] })).toBe(true);
    expect(quizCorrect(items[2]!, { order: [1, 0, 2, 3] })).toBe(true);
    expect(quizCorrect(items[2]!, { order: [0, 2, 1, 3] })).toBe(false);
    expect(quizCorrect(items[2]!, { order: [0, 1, 2] })).toBe(false);
    expect(quizCorrect(items[2]!, { order: [2, 2, 2, 2] })).toBe(false);
  });
  it('order: duplicate piece texts count by text, not by index', () => {
    const it2: PackQuizItem = { ...(items[2] as Extract<PackQuizItem, { type: 'order' }>), pieces: ['a', 'b', 'a', 'c'], star: 2 };
    expect(quizCorrect(it2, { order: [2, 1, 0, 3] })).toBe(true);
  });
  it('mistake: the tapped part', () => {
    expect(quizCorrect(items[4]!, { tap: 1 })).toBe(true);
    expect(quizCorrect(items[4]!, { tap: 0 })).toBe(false);
  });
});

describe('buildQuizRound', () => {
  it('only met units; mixes the types; one question per unit; shuffled display orders are permutations', () => {
    const r = buildQuizRound({ quiz, metUnitIds: new Set(['u1', 'u2', 'u3', 'u5']), rng: rng() });
    expect(r.map((q) => q.item.unitId).sort()).toEqual(['u1', 'u2', 'u3', 'u5']);
    for (const q of r) {
      const n = 'options' in q.item ? q.item.options.length : 'pieces' in q.item ? q.item.pieces.length : 0;
      expect([...q.shown].sort()).toEqual([...Array(n).keys()]);
    }
  });
  it('caps at QUIZ.items, fills with a second question of a unit only when units run out, deterministic per seed', () => {
    const many: PackQuizItem[] = Array.from({ length: 20 }, (_, k) => ({ ...items[k % 5]!, id: `xx.quiz.${k}`, unitId: `u${k % 3}` }));
    const a = buildQuizRound({ quiz: { join: ' ', items: many }, metUnitIds: new Set(['u0', 'u1', 'u2']), rng: rng(3) });
    expect(a).toHaveLength(QUIZ.items);
    expect(new Set(a.slice(0, 3).map((q) => q.item.unitId)).size).toBe(3);
    expect(new Set(a.map((q) => q.item.id)).size).toBe(a.length);
    expect(buildQuizRound({ quiz: { join: ' ', items: many }, metUnitIds: new Set(['u0', 'u1', 'u2']), rng: rng(3) }).map((q) => q.item.id)).toEqual(a.map((q) => q.item.id));
  });
  it('no met unit → empty round', () => expect(buildQuizRound({ quiz, metUnitIds: new Set(), rng: rng() })).toEqual([]));
});

describe('quizCard + quizEvent (append-only, replayable)', () => {
  const sched = new SchedulerService({ maxIntervalDays: 365, fuzz: false, shortTerm: true });
  const card = (facet: 'W' | 'R', status: CardRow['status'] = 'active') => ({ ...newCardRow('p', 'u1', facet, new Date(T0), status) });
  it('the entry card: W first, else R; never a suspended or locked card', () => {
    expect(quizCard([card('R'), card('W')], 'u1')?.facet).toBe('W');
    expect(quizCard([card('R')], 'u1')?.facet).toBe('R');
    expect(quizCard([card('W', 'suspended')], 'u1')).toBeUndefined();
    expect(quizCard([card('W')], 'u9')).toBeUndefined();
  });
  it('right: Hard 0.5 on the card, kind quiz, taskType quiz.<type>; replaying the event gives the same card', () => {
    const c = card('W');
    const out = quizEvent({ item: items[0]!, answer: { choice: 1 }, card: c, sched, clock: { now: () => new Date(T0 + DAY), localDayKey: (d: Date) => dayOf(d.getTime()) }, rng: rng(), lang: 'xx', deviceId: 'd', sessionId: 's', profile: 'grow', rtMs: 1234 });
    expect(out.event).toMatchObject({ kind: 'quiz', taskType: 'quiz.choose', taskFormat: 'choice', contextId: 'xx.quiz.choose.1', unitId: 'u1', facet: 'W', correct: true, rating: 2, evidenceWeight: 0.5, masteryEligible: false, response: { choiceId: '1' }, rtMs: 1234, mode: 'screen' });
    expect(out.event.misconception).toBeUndefined();
    expect(applyEventToCard(sched, c, out.event)).toEqual(out.card);
  });
  it('wrong: Again 0.5', () => {
    const out = quizEvent({ item: items[2]!, answer: { order: [3, 2, 1, 0] }, card: card('W'), sched, clock: { now: () => new Date(T0), localDayKey: (d: Date) => dayOf(d.getTime()) }, rng: rng(), lang: 'xx', deviceId: 'd', sessionId: 's', profile: 'grow', rtMs: 1 });
    expect(out.event).toMatchObject({ correct: false, rating: 1, evidenceWeight: 0.5, masteryEligible: false, response: { choiceId: '3,2,1,0' } });
  });
});

describe('mastery fold ignores quiz answers (ALGORITHMS §8.2, ADR-0061)', () => {
  const ev = (k: number, o: Partial<ReviewEvent>): ReviewEvent => ({ id: `e${String(k).padStart(3, '0')}`, profileId: 'p', lang: 'xx', ts: T0 + k * 8 * DAY, dayKey: dayOf(T0 + k * 8 * DAY), deviceId: 'd', kind: 'review', unitId: 'u', facet: 'W', taskType: 't', mode: 'screen', taskFormat: 'typedShort', correct: true, confidence: 'sure', hintsUsed: 0, rating: 3, evidenceWeight: 1, masteryEligible: true, schedulerVersion: 'v', ...o });
  const mastered = [ev(0, { masteryEligible: false, rating: 2 }), ev(1, { contextId: 'c1' }), ev(2, { contextId: 'c2', heldOut: true })];
  it('a correct quiz answer is never a recall or a transfer', () => {
    const m = foldMastery([ev(0, { masteryEligible: false, rating: 2 }), ev(1, { kind: 'quiz', taskFormat: 'choice', rating: 2, masteryEligible: false, contextId: 'q1' }), ev(2, { kind: 'quiz', taskFormat: 'choice', rating: 2, masteryEligible: false, heldOut: true, contextId: 'q2' })], dayOf).get('u|W')!;
    expect(m.recalls).toEqual([]);
    expect(m.transferEventId).toBeUndefined();
  });
  it('a quiz miss on a mastered facet neither starts "needs refresh" nor revokes, even on later days', () => {
    expect(foldMastery(mastered, dayOf).get('u|W')!.masteredAt).toBeDefined();
    const after = foldMastery([...mastered, ev(3, { kind: 'quiz', taskFormat: 'choice', correct: false, rating: 1, evidenceWeight: 0.5, masteryEligible: false }), ev(4, { kind: 'quiz', taskFormat: 'choice', correct: false, rating: 1, evidenceWeight: 0.5, masteryEligible: false })], dayOf).get('u|W')!;
    expect(after.masteredAt).toBeDefined();
    expect(after.needsRefreshSince).toBeUndefined();
    expect(after.revokedAt).toBeUndefined();
  });
});

describe('quiz schema + checks (LANGUAGE_PACK_SPEC §3.17g)', () => {
  const units = new Set(['u1', 'u2', 'u3', 'u4', 'u5']);
  it('the fixture validates; the checks name what is missing for a pack (6 per type)', () => {
    expect(packQuizSchema.safeParse(quiz).success).toBe(true);
    const r = checkPackQuiz(quiz, { packId: 'xx', unitIds: units, langs: ['en', 'de', 'zh'], minPerType: 1 });
    expect(r).toEqual([]);
    expect(checkPackQuiz(quiz, { packId: 'xx', unitIds: units, langs: ['en', 'de', 'zh'], minPerType: 6 }).join(' ')).toMatch(/choose: 1 < 6/);
  });
  it('rejects unknown units, duplicate options, a missing note per choose option, a missing language, bad ★ or tap index', () => {
    const bad: PackQuiz = {
      join: ' ',
      items: [
        { ...(items[0] as Extract<PackQuizItem, { type: 'choose' }>), options: ['p', 'p', 'r'] },
        { ...(items[0] as Extract<PackQuizItem, { type: 'choose' }>), id: 'xx.quiz.choose.2', notes: [gloss, gloss] },
        { ...(items[1] as Extract<PackQuizItem, { type: 'nuance' }>), unitId: 'nope' },
        { ...(items[3] as Extract<PackQuizItem, { type: 'particle' }>), explain: { en: 'e', de: 'd' } },
        { ...(items[4] as Extract<PackQuizItem, { type: 'mistake' }>), fix: 'bad' },
      ],
    };
    const msgs = checkPackQuiz(bad, { packId: 'xx', unitIds: units, langs: ['en', 'de', 'zh'], minPerType: 0 }).join('\n');
    expect(msgs).toMatch(/xx\.quiz\.choose\.1.*duplicate/);
    expect(msgs).toMatch(/xx\.quiz\.choose\.2.*note per option/);
    expect(msgs).toMatch(/nope/);
    expect(msgs).toMatch(/zh/);
    expect(msgs).toMatch(/fix/);
    expect(packQuizSchema.safeParse({ join: ' ', items: [{ ...items[2]!, star: 4 }] }).success).toBe(false);
    expect(packQuizSchema.safeParse({ join: ' ', items: [{ ...items[4]!, wrong: 3 }] }).success).toBe(false);
  });
});
