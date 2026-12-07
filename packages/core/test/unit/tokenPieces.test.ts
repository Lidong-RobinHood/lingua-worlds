// ADR-0059: word pieces and notice tap targets from a pack's build-time tokens (packs without a runtime word
// splitter): whole tokens only, never letter fragments; synthetic data (no language literals).
import { describe, expect, it } from 'vitest';
import { buildPieces, noticeSegments, piecesMeaningful, piecesTokenizer, seededRng, tokenRunSegmenter, type PreToken } from '../../src';

const tokens: Record<string, PreToken[]> = {
  'xx.c1': [['ab'], ['c'], ['def', 'de'], ['g']],
  'xx.c2': [['hi'], ['jk'], ['l']],
};

describe('tokenRunSegmenter', () => {
  const seg = tokenRunSegmenter(tokens);
  it('cuts an answer into whole tokens when a run of one line spells it exactly', () => {
    expect(seg('cdef').map((s) => s.text)).toEqual(['c', 'def']);
    expect(seg('cdef').map((s) => [s.start, s.end])).toEqual([[0, 1], [1, 4]]);
    expect(seg('abcdefg').map((s) => s.text)).toEqual(['ab', 'c', 'def', 'g']);
  });
  it('no run (mid-token start or end, or across lines) → no segments, so the answer stays whole and typed', () => {
    expect(seg('bc')).toEqual([]);
    expect(seg('cde')).toEqual([]);
    expect(seg('ghi')).toEqual([]);
    expect(piecesMeaningful('bc', seg)).toBe(false);
  });
  it('a single token stays one piece (no pieces offered)', () => {
    expect(piecesMeaningful('def', seg)).toBe(false);
    expect(piecesMeaningful('cdef', seg)).toBe(true);
  });
  it('pieces rebuild the answer; distractors are whole tokens of other answers', () => {
    const set = buildPieces({ answer: 'cdef', tokenize: seg, pool: [{ text: 'hijk', near: true }], rng: seededRng(3) });
    expect(set.answer).toEqual(['c', 'def']);
    expect(set.join).toBe('');
    for (const d of set.options.filter((o) => !set.answer.includes(o))) expect(['hi', 'jk']).toContain(d);
  });
});

describe('piecesTokenizer', () => {
  it('prefers the pack word splitter; else the build-time tokens; else none', async () => {
    const split = (t: string) => [{ text: t, start: 0, end: t.length }];
    expect(await piecesTokenizer({ text: { segmentWords: split } as never })).toBe(split);
    const viaTokens = await piecesTokenizer({ text: {} as never, tokens: { load: async () => tokens } });
    expect(viaTokens?.('cdef').map((s) => s.text)).toEqual(['c', 'def']);
    expect(await piecesTokenizer({ text: {} as never })).toBeUndefined();
  });
});

describe('noticeSegments', () => {
  it('uses the given word/token segments when there are any', () => {
    const segs = [{ text: 'ab', start: 0, end: 2 }, { text: 'cd', start: 2, end: 4 }];
    expect(noticeSegments('abcd', [1, 3], segs)).toBe(segs);
  });
  it('none → the text cut at the span edges and punctuation (never single characters)', () => {
    expect(noticeSegments('abc def, gh', [4, 7], []).map((s) => s.text)).toEqual(['abc', 'def', 'gh']);
  });
});
