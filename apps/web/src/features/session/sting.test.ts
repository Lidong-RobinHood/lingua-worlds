// ADR-0082 (owner 17 Dec 2026, design A): which lesson cards get the short sting, and at which step of the lesson.
import { describe, expect, it } from 'vitest';
import { stingFor } from './sting';

const items = [
  { id: 'opener', kind: 'opener' },
  { id: 'a', kind: 'review' },
  { id: 'b', kind: 'new' },
  { id: 'reask:a|W', kind: 'review' },
  { id: 'c', kind: 'natural' },
  { id: 'd', kind: 'culture' },
];

describe('stingFor', () => {
  it('golden rule 7: the lesson opens on the target-language voice — no sting on the first card or any opener', () => {
    expect(stingFor(items, 0, true)).toBeUndefined();
    expect(stingFor([{ id: 'x', kind: 'review' }, { id: 'o', kind: 'opener' }], 1, true)).toBeUndefined();
    expect(stingFor([{ id: 'x', kind: 'review' }], 0, true)).toBeUndefined();
  });
  it('every later card gets its step of the planned cards (a re-ask does not grow the total)', () => {
    expect(stingFor(items, 1, true)).toEqual({ step: 1, total: 5 });
    expect(stingFor(items, 2, true)).toEqual({ step: 2, total: 5 });
    expect(stingFor(items, 3, true)).toEqual({ step: 3, total: 5 });
    expect(stingFor(items, 5, true)).toEqual({ step: 4, total: 5 });
  });
  it('no sting where reward sounds are not allowed (sound off, car, audio-only) and none after the last card', () => {
    expect(stingFor(items, 2, false)).toBeUndefined();
    expect(stingFor(items, 6, true)).toBeUndefined();
  });
  it('the closing three-note run only once: the last planned card gets it, a re-ask before or after it does not', () => {
    // the Sfx adapter plays the run when step >= total - 1 (WebSfx cardSting)
    const run = (x: { step: number; total: number } | undefined) => !!x && x.step >= x.total - 1;
    const tail = [
      { id: 'opener', kind: 'opener' },
      { id: 'a', kind: 'review' },
      { id: 'b', kind: 'new' },
      { id: 'reask:a|W', kind: 'review' },
      { id: 'c', kind: 'new' },
      { id: 'reask:b|W', kind: 'review' },
      { id: 'retest:c|W', kind: 'review' },
    ];
    const runs = tail.map((_, k) => run(stingFor(tail, k, true)));
    expect(runs).toEqual([false, false, false, false, true, false, false]);
    // the trailing re-asks still get their (two-note) sting
    expect(stingFor(tail, 5, true)).toBeDefined();
    expect(stingFor(tail, 6, true)).toBeDefined();
  });
  it('the first card shown in this run gets none (a lesson picked up again starts on its first shown card)', () => {
    expect(stingFor(items, 2, true, 2)).toBeUndefined();
    expect(stingFor(items, 3, true, 2)).toEqual({ step: 3, total: 5 });
  });
});
