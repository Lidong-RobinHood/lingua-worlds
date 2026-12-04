// ADR-0052: per-character notes come from the build-time tokens only; a reading is listed only where the alignment
// is certain (one Han character, kana around it matching the word's reading).
import { describe, expect, it } from 'vitest';
import { scriptNotes } from '../src/lookup/build';

describe('scriptNotes', () => {
  const notes = JSON.parse(
    scriptNotes([
      [['流れてきました', '流れる', 'ながれる'], ['村', '', 'むら'], ['お願い', 'お願い', 'おねがい']],
      [['物流', '', 'ぶつりゅう'], ['流れる', '', 'ながれる'], ['おばあさん'], ['二人', '', 'ふたり']],
    ]),
  ) as Record<string, { r?: string[]; w: string[] }>;
  it('lists the words of the texts that contain the character, most frequent first', () => expect(notes['流']!.w).toEqual(['流れる ながれる', '物流 ぶつりゅう']));
  it('gives a reading where one Han character sits between matching kana', () => {
    expect(notes['流']!.r).toEqual(['なが']);
    expect(notes['村']!.r).toEqual(['むら']);
    expect(notes['願']!.r).toEqual(['ねが']);
  });
  it('gives no per-character reading for compounds (no guessed split)', () => {
    expect(notes['物']!.r).toBeUndefined();
    expect(notes['二']!.r).toBeUndefined();
    expect(notes['人']!.w).toEqual(['二人 ふたり']);
  });
  it('skips words without a reading or without Han characters', () => expect(Object.keys(notes).sort()).toEqual(['二', '人', '村', '流', '物', '願'].sort()));
});
