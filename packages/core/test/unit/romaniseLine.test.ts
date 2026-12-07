// ADR-0052 addendum 4 ("Show romaji" under the text, owner decision 7 Dec 2026): a TL line in Latin letters from the
// pack's romaniser — only when every word can be romanised; never for a span that must stay closed (a recall target).
import { describe, expect, it } from 'vitest';
import { romaniseLine } from '../../src';
import type { Romaniser, WordSegment } from '../../src';

// synthetic romaniser: maps a few kana; anything else is not romanisable
const MAP: Record<string, string> = { わたし: 'watashi', は: 'ha', がくせい: 'gakusei', です: 'desu', たべた: 'tabeta' };
const r: Romaniser = { romanise: (x, hint) => (hint?.pos === 'prt' && x === 'は' ? 'wa' : MAP[x]) };
const seg = (text: string, start: number, extra: Partial<WordSegment> = {}): WordSegment => ({ text, start, end: start + text.length, ...extra });

describe('romaniseLine', () => {
  const line = [seg('私', 0, { reading: 'わたし' }), seg('は', 1), seg('学生', 2, { reading: 'がくせい' }), seg('です', 4)];
  it('joins the words in Latin letters, using readings and the part of speech hint', () => {
    expect(romaniseLine(line, r, (s) => (s.text === 'は' ? 'prt' : undefined))).toBe('watashi wa gakusei desu');
  });
  it('an inflected word uses its surface reading, not the lemma reading', () => {
    expect(romaniseLine([seg('食べた', 0, { lemma: '食べる', reading: 'たべる', surfaceReading: 'たべた' })], r)).toBe('tabeta');
  });
  it('gives nothing when one word cannot be romanised (no guess)', () => {
    expect(romaniseLine([...line, seg('猫', 6)], r)).toBeUndefined();
    expect(romaniseLine([], r)).toBeUndefined();
  });
  it('never romanises words inside a blocked span (the answer of an open recall)', () => {
    expect(romaniseLine(line, r, undefined, [2, 4])).toBeUndefined();
  });
});
