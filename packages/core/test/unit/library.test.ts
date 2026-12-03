// UI_SPEC §3.17a Library (ADR-0049 Proposed): read-only helpers over a pack's trimmed curriculum data and the
// learner's real evidence. No engine behaviour: statuses come from the same §8 fold as Progress.
import { describe, expect, it } from 'vitest';
import { foldForSearch, levelCounts, libraryLevelOf, libraryMatches, libraryStatuses, statusOf, usedIn } from '../../src';
import type { LibraryGrammar, ReviewEvent } from '../../src';

const levels = [
  { label: 'L1', upTo: 24 },
  { label: 'L2', upTo: 44 },
  { label: 'L3', upTo: 62 },
];

describe('libraryLevelOf', () => {
  it('puts a difficulty in the first band whose upper bound it does not exceed', () => {
    expect(libraryLevelOf(0, levels)).toBe('L1');
    expect(libraryLevelOf(24, levels)).toBe('L1');
    expect(libraryLevelOf(25, levels)).toBe('L2');
    expect(libraryLevelOf(62, levels)).toBe('L3');
  });
  it('clamps above the last band and ignores band order in the data', () => {
    expect(libraryLevelOf(99, levels)).toBe('L3');
    expect(libraryLevelOf(30, [...levels].reverse())).toBe('L2');
    expect(libraryLevelOf(30, [])).toBeUndefined();
  });
});

describe('foldForSearch / libraryMatches', () => {
  it('folds case and Latin accents but keeps other scripts (kana voicing stays distinct)', () => {
    expect(foldForSearch('Pequeño ÉTÉ')).toBe('pequeno ete');
    expect(foldForSearch('が')).not.toBe(foldForSearch('か'));
    expect(foldForSearch('ｶﾞ')).toBe(foldForSearch('ガ'));
  });
  it('matches when every query word appears in one of the fields', () => {
    expect(libraryMatches('', ['anything'])).toBe(true);
    expect(libraryMatches('  ', ['anything'])).toBe(true);
    expect(libraryMatches('pasado', ['pretérito', 'pasado perfecto'])).toBe(true);
    expect(libraryMatches('preterito past', ['pretérito', 'simple past'])).toBe(true);
    expect(libraryMatches('preterito future', ['pretérito', 'simple past'])).toBe(false);
    expect(libraryMatches('限って', ['~に限って'])).toBe(true);
    expect(libraryMatches('x', [undefined, ''])).toBe(false);
  });
});

const ev = (over: Partial<ReviewEvent>): ReviewEvent =>
  ({ id: over.id ?? 'e', profileId: 'p', unitId: 'u1', facet: 'R', kind: 'review', ts: 0, correct: true, rating: 3, masteryEligible: false, ...over }) as ReviewEvent;
const DAY = 86_400_000;
const dayOf = (ts: number) => String(Math.floor(ts / DAY));

describe('libraryStatuses / statusOf', () => {
  const units = [
    { id: 'u1', kind: 'grammar' },
    { id: 'u2', kind: 'grammar' },
  ];
  it('course units without evidence are "new"; ids outside the course are "not in your course yet"', () => {
    const st = libraryStatuses({ units, events: [], dayOf });
    expect(statusOf('u1', st)).toBe('new');
    expect(statusOf('zz', st)).toBe('not-in-course');
  });
  it('evidence makes a unit "learning"; a pool-short unit is never mastered', () => {
    // grammar's mastery facet is W (FacetService §2.2)
    const events = [ev({ id: 'a', unitId: 'u1', facet: 'W' })];
    const st = libraryStatuses({ units, events, dayOf });
    expect(statusOf('u1', st)).toBe('learning');
    expect(statusOf('u2', st)).toBe('new');
  });
  it('agrees with the honest-mastery fold: two spaced recalls in new contexts + one transfer → mastered', () => {
    const unit = [{ id: 'u1', kind: 'grammar' }];
    const events: ReviewEvent[] = [
      ev({ id: 'w0', facet: 'W', ts: 0 }),
      ev({ id: 'w1', facet: 'W', ts: 8 * DAY, masteryEligible: true, contextId: 'c1' }),
      ev({ id: 'w2', facet: 'W', ts: 16 * DAY, masteryEligible: true, contextId: 'c2' }),
    ];
    // two spaced recalls alone are not mastery
    expect(statusOf('u1', libraryStatuses({ units: unit, events, dayOf }))).toBe('learning');
    events.push(ev({ id: 'w3', facet: 'W', ts: 17 * DAY, kind: 'transfer', transferSource: 'sentence', rating: undefined }));
    const st = libraryStatuses({ units: unit, events, dayOf });
    expect(statusOf('u1', st)).toBe('mastered');
    // first lapse → needs refresh
    const lapsed = libraryStatuses({ units: unit, events: [...events, ev({ id: 'w4', facet: 'W', ts: 30 * DAY, rating: 1, correct: false })], dayOf });
    expect(statusOf('u1', lapsed)).toBe('needs-refresh');
    const poolShort = libraryStatuses({ units: unit, events, dayOf, poolStatus: () => 'learning' });
    expect(statusOf('u1', poolShort)).toBe('learning');
  });
});

describe('levelCounts', () => {
  it('counts per level: total, in course, learning, mastered, needs refresh (never invented)', () => {
    const entries = [
      { id: 'a', d: 10 },
      { id: 'b', d: 20 },
      { id: 'c', d: 30 },
      { id: 'd', d: 40 },
    ];
    const st = new Map([
      ['a', 'mastered' as const],
      ['b', 'learning' as const],
      ['c', 'new' as const],
    ]);
    const out = levelCounts(entries, levels, st);
    expect(out.L1).toEqual({ total: 2, inCourse: 2, learning: 1, mastered: 1, needsRefresh: 0 });
    expect(out.L2).toEqual({ total: 2, inCourse: 1, learning: 0, mastered: 0, needsRefresh: 0 });
    expect(out.L3).toEqual({ total: 0, inCourse: 0, learning: 0, mastered: 0, needsRefresh: 0 });
  });
});

describe('usedIn', () => {
  it('lists the items that name this one as a prerequisite, in difficulty order', () => {
    const g = (id: string, d: number, prereqs: string[]): LibraryGrammar => ({ id, clusterId: 'c', form: id, gloss: {}, d, prereqs });
    const all = [g('a', 10, []), g('c', 40, ['a']), g('b', 20, ['a']), g('x', 50, ['b'])];
    expect(usedIn('a', all).map((x) => x.id)).toEqual(['b', 'c']);
    expect(usedIn('x', all)).toEqual([]);
  });
});
