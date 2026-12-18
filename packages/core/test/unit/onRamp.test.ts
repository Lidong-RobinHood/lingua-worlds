// ADR-0088 beginner on-ramp (ALGORITHMS §6.3b): who is on it, which new units come first, how long the sentences are.
import { describe, expect, it } from 'vitest';
import { ONRAMP, onRampActive, onRampCeiling, onRampLine, onRampPick, sentenceTokens } from '../../src';
import type { WordSegment } from '../../src';

const levels = [
  { label: 'A1', d0: 12 },
  { label: 'A2', d0: 35 },
  { label: 'B1', d0: 53 },
];
const u = (id: string, difficulty: number, extra: Record<string, unknown> = {}) => ({ id, kind: 'lexeme', order: difficulty, difficulty, ...extra });

describe('onRampActive', () => {
  it('is on for seed 0 ("New to it", "Not sure") until ONRAMP.units units were met or a placement ran', () => {
    expect(onRampActive({ d0: 0, introduced: 0, probed: false })).toBe(true);
    expect(onRampActive({ d0: 0, introduced: ONRAMP.units - 1, probed: false })).toBe(true);
    expect(onRampActive({ d0: 0, introduced: ONRAMP.units, probed: false })).toBe(false);
    expect(onRampActive({ d0: 0, introduced: 0, probed: true })).toBe(false);
  });
  it('is off for any self-rated level (its seed)', () => {
    expect(onRampActive({ d0: 12, introduced: 0, probed: false })).toBe(false);
  });
});

describe('onRampCeiling', () => {
  it('is the second level seed (the top of the first band), else the default', () => {
    expect(onRampCeiling(levels)).toBe(35);
    expect(onRampCeiling([{ label: 'X', d0: 10 }])).toBe(ONRAMP.maxDifficulty);
    expect(onRampCeiling([])).toBe(ONRAMP.maxDifficulty);
  });
});

describe('sentenceTokens', () => {
  it('counts the pack tokens with a letter or digit when a segmenter is given', () => {
    const seg = (t: string): WordSegment[] => [...t].map((ch, k) => ({ text: ch, start: k, end: k + 1 }));
    expect(sentenceTokens('ab。', seg)).toBe(2);
  });
  it('counts words of a spaced text without a segmenter', () => {
    expect(sentenceTokens('Hola, ¿qué tal?')).toBe(3);
    expect(sentenceTokens("l'eau est là")).toBe(3);
  });
  it('estimates unspaced text by ONRAMP.charsPerToken letters per token', () => {
    expect(sentenceTokens('明日の会議です。')).toBe(Math.ceil(7 / ONRAMP.charsPerToken));
  });
});

describe('onRampPick', () => {
  const shortest = (m: Record<string, number>) => (id: string) => m[id];
  it('never picks a unit above the ceiling, easiest first', () => {
    const units = [u('c', 30), u('hard', 60), u('a', 2), u('b', 9)];
    const got = onRampPick({ units, introduced: new Set(), ceiling: 35, n: 10, shortest: () => 5, maxTokens: 8 });
    expect(got.map((x) => x.id)).toEqual(['a', 'b', 'c']);
  });
  it('puts units with a sentence of ≤ maxTokens before the others (then by difficulty)', () => {
    const units = [u('long', 2), u('short', 4), u('short2', 3)];
    const got = onRampPick({ units, introduced: new Set(), ceiling: 35, n: 10, shortest: shortest({ long: 15, short: 6, short2: 8 }), maxTokens: 8 });
    expect(got.map((x) => x.id)).toEqual(['short2', 'short', 'long']);
  });
  it('skips introduced units, slang/vulgar register and units whose installed prerequisite is not met yet', () => {
    const units = [u('met', 1), u('slang', 2, { register: 'slang' }), u('pre', 3), u('needs', 4, { prereqs: ['pre'] }), u('outside', 5, { prereqs: ['not-installed'] })];
    const got = onRampPick({ units, introduced: new Set(['met']), ceiling: 35, n: 10, shortest: () => 5, maxTokens: 8 });
    expect(got.map((x) => x.id)).toEqual(['pre', 'outside']);
  });
  it('takes at most n and breaks ties by curriculum order, then id', () => {
    const units = [u('y', 3), { ...u('x', 3), order: 1 }, u('z', 3)];
    const got = onRampPick({ units, introduced: new Set(), ceiling: 35, n: 2, shortest: () => 5, maxTokens: 8 });
    expect(got.map((x) => x.id)).toEqual(['x', 'y']);
  });
  it('a unit without difficulty counts as the ceiling (kept, last)', () => {
    const units = [{ id: 'nod', kind: 'lexeme', order: 0 }, u('a', 2)];
    expect(onRampPick({ units, introduced: new Set(), ceiling: 35, n: 5, shortest: () => 5, maxTokens: 8 }).map((x) => x.id)).toEqual(['a', 'nod']);
  });
});

describe('onRampPick: the pack\'s first units (ADR-0088 addendum, owner 18 Dec 2026)', () => {
  it('puts the pack-declared first units (greetings, courtesy, yes/no) first, in their list order', () => {
    const units = [u('easy', 1), u('thanks', 9), u('hello', 9), u('yes', 20)];
    const got = onRampPick({ units, introduced: new Set(), ceiling: 35, n: 10, shortest: () => 5, maxTokens: 8, first: ['hello', 'thanks', 'yes'] });
    expect(got.map((x) => x.id)).toEqual(['hello', 'thanks', 'yes', 'easy']);
  });
  it('a first unit already met, above the ceiling or not installed is skipped; the rest keep the usual order', () => {
    const units = [u('b', 3), u('hello', 9), u('hard', 60), u('a', 2)];
    const got = onRampPick({ units, introduced: new Set(['hello']), ceiling: 35, n: 10, shortest: () => 5, maxTokens: 8, first: ['hello', 'hard', 'missing'] });
    expect(got.map((x) => x.id)).toEqual(['a', 'b']);
  });
  it('a first unit leads even when its sentence is longer than maxTokens', () => {
    const units = [u('short', 1), u('hello', 9)];
    const got = onRampPick({ units, introduced: new Set(), ceiling: 35, n: 10, shortest: (id) => (id === 'hello' ? 12 : 3), maxTokens: 8, first: ['hello'] });
    expect(got.map((x) => x.id)).toEqual(['hello', 'short']);
  });
});

describe('onRampLine (ADR-0088 addendum: the echo line on the on-ramp)', () => {
  const words = (t: string) => sentenceTokens(t);
  it('keeps a line of at most maxTokens tokens', () => {
    expect(onRampLine('Hola, buenos días.', words, 8)).toBe('Hola, buenos días.');
  });
  it('takes the first clause of a longer line (split at ; : or a comma; a part shorter than ONRAMP.clauseMinTokens is no clause)', () => {
    expect(onRampLine('Es por la mañana y el mercado ya está abierto; hay fruta, pan y mucha gente.', words, 8)).toBe('Es por la mañana y el mercado ya está abierto');
    expect(onRampLine('Dans la boulangerie, la file d\'attente s\'allonge, et l\'odeur du pain chaud remplit la rue.', words, 8)).toBe('la file d\'attente s\'allonge');
  });
  it('keeps the whole line when it has no clause of at least ONRAMP.clauseMinTokens tokens', () => {
    const long = 'Es lunes y en la oficina todos llegan con su abrigo y un café en la mano.';
    expect(onRampLine(long, words, 8)).toBe(long);
  });
});
