// ALGORITHMS §26.4 misconception flag: re-ask position, unseen contexts for the next two reviews, error-bank row.
import { describe, expect, it } from 'vitest';
import { errorBankEntry, insertReask, needsUnseenContext, reaskOffset, rotateContext, seededRng } from '../../src';
import type { ContentContextRow, ContextSeenRow, PlanItem, ReviewEvent } from '../../src';

const ev = (over: Partial<ReviewEvent>): ReviewEvent => ({ id: over.id ?? 'e', profileId: 'p', lang: 'xx', ts: 1, dayKey: 'd', deviceId: 'x', kind: 'review', unitId: 'u', facet: 'W', taskType: 'seed-cloze', mode: 'screen', evidenceWeight: 1, masteryEligible: false, schedulerVersion: 'v', ...over });

describe('re-ask (§26.4 (2))', () => {
  it('offset is always 3–5', () => {
    const rng = seededRng(9);
    const seen = new Set<number>();
    for (let k = 0; k < 200; k++) seen.add(reaskOffset(rng));
    expect([...seen].sort()).toEqual([3, 4, 5]);
  });
  it('inserts 3–5 items later but before the natural/culture tail; never past the end', () => {
    const r = (id: string): PlanItem => ({ kind: 'echo', id, line: { id, text: id }, seconds: 1 });
    const items: PlanItem[] = [r('o'), r('a'), r('b'), r('c'), r('d'), r('e'), r('f'), { kind: 'natural', id: 'nat', items: [], textFirst: true, seconds: 1, tokens: 0 }, { kind: 'culture', id: 'cul', item: { id: 'c', kind: 'x', text: '', gloss: {} }, seconds: 1 }];
    expect(insertReask(items, 1, 3, r('X')).map((x) => x.id)).toEqual(['o', 'a', 'b', 'c', 'd', 'X', 'e', 'f', 'nat', 'cul']);
    expect(insertReask(items, 5, 5, r('X')).map((x) => x.id)).toEqual(['o', 'a', 'b', 'c', 'd', 'e', 'f', 'X', 'nat', 'cul']);
  });
});

describe('unseen contexts for the next two reviews (§26.4 (3))', () => {
  it('true until two later-session reviews followed the misconception', () => {
    const m = ev({ id: 'm', ts: 10, sessionId: 's1', correct: false, confidence: 'sure', misconception: true });
    expect(needsUnseenContext([m], 'u', 'W')).toBe(true);
    const sameSession = ev({ id: 'r0', ts: 11, sessionId: 's1', correct: true });
    expect(needsUnseenContext([m, sameSession], 'u', 'W')).toBe(true);
    const r1 = ev({ id: 'r1', ts: 20, sessionId: 's2', correct: true });
    expect(needsUnseenContext([m, sameSession, r1], 'u', 'W')).toBe(true);
    const r2 = ev({ id: 'r2', ts: 30, sessionId: 's3', correct: true });
    expect(needsUnseenContext([m, sameSession, r1, r2], 'u', 'W')).toBe(false);
    expect(needsUnseenContext([m], 'u', 'R')).toBe(false);
  });
  it('a voided misconception does not count', () => {
    const m = ev({ id: 'm', ts: 10, sessionId: 's1', correct: false, confidence: 'sure', misconception: true });
    expect(needsUnseenContext([m, ev({ id: 'v', kind: 'void', voidsEventId: 'm', ts: 11 })], 'u', 'W')).toBe(false);
  });
  it('rotateContext(requireUnseen) picks a never-shown context when one exists', () => {
    const ctx = (id: string): ContentContextRow => ({ id, unitIds: ['u'], text: 'abc def ghi jkl', register: 'neutral', situation: '', medium: 'chat', heldOut: false, gloss: {}, review: 'unreviewed', json: { targetSpan: [0, 3] } });
    const seen: ContextSeenRow[] = ['a', 'b', 'c', 'd'].map((id, k) => ({ profileId: 'p', unitId: 'u', contextId: id, facet: 'W', lastShownAt: 100 - k * 50, count: 1, lastResult: 'ok' }));
    const contexts = ['a', 'b', 'c', 'd', 'e'].map(ctx);
    for (let s = 0; s < 20; s++) expect(rotateContext({ unit: { id: 'u' }, facet: 'W', purpose: 'practice', slang: 'recognition', contexts, seen, ownRegisterSuccesses: 0, variantActive: false, rng: seededRng(s), requireUnseen: true })!.id).toBe('e');
  });
});

describe('error bank (§26.4 (4))', () => {
  it('sure+wrong creates a review-sourced row; a repeat of the same error counts an occurrence', () => {
    const m = ev({ id: 'm', ts: 10, correct: false, confidence: 'sure', misconception: true, response: { text: 'livraisons' }, errorTags: ['GR-agreement'] });
    const row = errorBankEntry({ event: m, expected: 'livraison', kind: 'lexeme', explanation: '', existing: [], id: 'id1' })!;
    expect(row).toMatchObject({ id: 'id1', profileId: 'p', category: 'GR', tag: 'GR-agreement', unitId: 'u', source: 'review', original: 'livraisons', corrected: 'livraison', occurrences: 1, firstSeen: 10, lastSeen: 10 });
    const again = errorBankEntry({ event: { ...m, id: 'm2', ts: 50 }, expected: 'livraison', kind: 'lexeme', explanation: '', existing: [row], id: 'id2' })!;
    expect(again).toMatchObject({ id: 'id1', occurrences: 2, firstSeen: 10, lastSeen: 50 });
  });
  it('no diagnosis → category from the unit kind; unsure+wrong → no row', () => {
    const m = ev({ correct: false, confidence: 'sure', misconception: true, response: { text: 'x' } });
    expect(errorBankEntry({ event: m, expected: 'y', kind: 'grammar', explanation: '', existing: [], id: 'i' })!.category).toBe('GR');
    expect(errorBankEntry({ event: m, expected: 'y', kind: 'lexeme', explanation: '', existing: [], id: 'i' })!.category).toBe('LX');
    expect(errorBankEntry({ event: { ...m, misconception: false, confidence: 'unsure' }, expected: 'y', kind: 'lexeme', explanation: '', existing: [], id: 'i' })).toBeUndefined();
  });
});
