// ALGORITHMS §13 error bank. Tags are generic pack tags; the pack map decides the core group.
import { describe, expect, it } from 'vitest';
import { addError, clozeAt, diffSpan, ERROR_GROUPS, feedbackCategories, focusCategories, groupForTag, normaliseErrorText, piecesFromRows, recurrenceAlert, type ErrorBankRow, type NewError } from '../../src';

const DAY = 86_400_000;
const T = Date.UTC(2026, 5, 1, 9);
const ctx = (k: number, extra: object = {}) => ({ now: T + k * 1000, id: `row-${k}`, profileId: 'p', clozeUnitId: `user:cloze-${k}`, ...extra });
const err = (extra: Partial<NewError> = {}): NewError => ({ tag: 'GR-x', original: 'he go home', corrected: 'he goes home', explanation: 'agreement', source: 'writing', ...extra });

describe('core groups and tag mapping (§13)', () => {
  it('lists the 11 language-agnostic groups', () => {
    expect([...ERROR_GROUPS].sort()).toEqual(['ACC', 'CD', 'GR', 'INT', 'LX', 'OR', 'PR', 'PU', 'RG', 'SP', 'TK']);
  });
  it('pack map first, then a core-group prefix, then the fallback', () => {
    expect(groupForTag('AGR-PP', { 'AGR-PP': 'GR' })).toBe('GR');
    expect(groupForTag('INT-other')).toBe('INT');
    expect(groupForTag('XYZ-1')).toBe('GR');
    expect(groupForTag('XYZ-1', undefined, 'LX')).toBe('LX');
    expect(groupForTag('PU')).toBe('PU');
  });
});

describe('add (§13)', () => {
  it('duplicate errors increment one row (key = tag + normalised original)', () => {
    const a = addError(err(), [], ctx(1));
    expect(a.created).toBe(true);
    expect(a.row.occurrences).toBe(1);
    const b = addError(err({ original: '  he  go\thome ' }), [a.row], ctx(2));
    expect(b.created).toBe(false);
    expect(b.row.id).toBe('row-1');
    expect(b.row.occurrences).toBe(2);
    expect(b.row.lastSeen).toBe(T + 2000);
    expect(b.row.firstSeen).toBe(T + 1000);
    const c = addError(err({ tag: 'LX-y' }), [b.row], ctx(3));
    expect(c.created).toBe(true);
    expect(c.row.id).toBe('row-3');
  });
  it('error cloze created once, only for writing/conversation/speaking', () => {
    const a = addError(err(), [], ctx(1));
    expect(a.errorCloze).toBeDefined();
    expect(a.row.errorClozeUnitId).toBe('user:cloze-1');
    expect(a.errorCloze).toMatchObject({ unitId: 'user:cloze-1', kind: 'errorCloze', facetPlan: 'W', contexts: ['he goes home'] });
    expect(a.errorCloze?.cloze).toEqual({ before: 'he go', answer: 'es', after: ' home' });
    const b = addError(err(), [a.row], ctx(2));
    expect(b.errorCloze).toBeUndefined();
    expect(b.row.errorClozeUnitId).toBe('user:cloze-1');
    for (const source of ['conversation', 'speaking'] as const) expect(addError(err({ source }), [], ctx(4)).errorCloze).toBeDefined();
    for (const source of ['review', 'dictation'] as const) {
      const r = addError(err({ source }), [], ctx(5));
      expect(r.errorCloze).toBeUndefined();
      expect(r.row.errorClozeUnitId).toBeUndefined();
    }
  });
  it('a later writing error on a review-only row creates the cloze then', () => {
    const a = addError(err({ source: 'review' }), [], ctx(1));
    const b = addError(err(), [a.row], ctx(2));
    expect(b.errorCloze?.unitId).toBe('user:cloze-2');
    expect(b.row.errorClozeUnitId).toBe('user:cloze-2');
  });
  it('no cloze without a cloze unit id or when nothing differs', () => {
    expect(addError(err(), [], { now: T, id: 'r', profileId: 'p' }).errorCloze).toBeUndefined();
    expect(addError(err({ corrected: 'he go home' }), [], ctx(1)).errorCloze).toBeUndefined();
  });
  it('category from the pack map; unitId kept', () => {
    const r = addError(err({ tag: 'AGR-PP', unitId: 'u1' }), [], ctx(1, { groupMap: { 'AGR-PP': 'GR' } }));
    expect(r.row.category).toBe('GR');
    expect(r.row.unitId).toBe('u1');
  });
});

describe('normalise, diffSpan, clozeAt', () => {
  it('normalise is NFC + trimmed + collapsed whitespace and idempotent', () => {
    const s = ' été  x ';
    expect(normaliseErrorText(s)).toBe('été x');
    expect(normaliseErrorText(normaliseErrorText(s))).toBe(normaliseErrorText(s));
  });
  it('diffSpan is the changed span inside the corrected text (code points)', () => {
    expect(diffSpan('he go home', 'he goes home')).toEqual([5, 7]);
    expect(diffSpan('abc', 'abc')).toEqual([3, 3]);
    expect(diffSpan('a😀c', 'a😀dc')).toEqual([2, 3]);
  });
  it('a pure deletion widens to the neighbouring characters', () => {
    const [s, e] = diffSpan('abxcd', 'abcd');
    expect(clozeAt('abcd', [s, e])).toEqual({ before: 'a', answer: 'bc', after: 'd' });
  });
});

describe('focusCategories and recurrenceAlert (§13)', () => {
  const row = (tag: string, occurrences: number, ageDays: number, id = `${tag}-${ageDays}`): ErrorBankRow => ({
    id, profileId: 'p', category: 'GR', tag, source: 'writing', original: id, corrected: 'x', explanation: '', occurrences, firstSeen: T - ageDays * DAY, lastSeen: T - ageDays * DAY, updatedAt: T,
  });
  it('focus = top 3 tags by occurrences in the last 28 days', () => {
    const rows = [row('A', 5, 1), row('B', 2, 3), row('B', 2, 4), row('C', 3, 2), row('D', 1, 0), row('E', 50, 40)];
    expect(focusCategories(rows, T)).toEqual(['A', 'B', 'C']);
  });
  it('ties break by most recent, then tag', () => {
    expect(focusCategories([row('Z', 2, 5), row('Y', 2, 1), row('X', 2, 1)], T)).toEqual(['X', 'Y', 'Z']);
  });
  it('recurrence alert when more than 3 pieces in 28 days carry the tag', () => {
    const p = (tags: string[], ageDays: number) => ({ tags, ts: T - ageDays * DAY });
    const three = [p(['A'], 1), p(['A', 'B'], 2), p(['A'], 27)];
    expect(recurrenceAlert('A', three, T)).toBe(false);
    expect(recurrenceAlert('A', [...three, p(['A'], 3)], T)).toBe(true);
    expect(recurrenceAlert('A', [...three, p(['A'], 29)], T)).toBe(false);
  });
  it('piecesFromRows approximates one piece per recent row', () => {
    const pieces = piecesFromRows([row('A', 9, 1), row('A', 1, 30)]);
    expect(pieces).toHaveLength(2);
    expect(recurrenceAlert('A', pieces, T)).toBe(false);
  });
  it('feedback shows at most 3 categories per piece, most frequent first', () => {
    const tags = ['LX-a', 'GR-b', 'GR-c', 'PU-d', 'OR-e', 'OR-f', 'OR-g'];
    expect(feedbackCategories(tags)).toEqual(['OR', 'GR', 'LX']);
  });
});
