// Golden fixtures for the fr rule segmenter (LANGUAGE_PACK_SPEC §3.1): offsets always point back into the text.
import { describe, expect, it } from 'vitest';
import fixtures from '../fixtures/segment.json';
import { segmentWords } from '../src/capabilities/segment';

describe('fr segmentWords', () => {
  it.each(fixtures.cases as [string, string[]][])('%s', (text, words) => {
    const segs = segmentWords(text);
    expect(segs.map((s) => s.text)).toEqual(words);
    for (const s of segs) expect(text.slice(s.start, s.end)).toBe(s.text);
  });
});
