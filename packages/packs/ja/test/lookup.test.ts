// LANGUAGE_PACK_SPEC §3.1 (ja, M3): particles always count as known; tap-lookup finds compounds over characters.
import { describe, expect, it } from 'vitest';
import { buildLexicon, foldOf, lookupAt, segmentsOf } from '@lw/core';
import type { ContentUnitRow } from '@lw/core';
import units from '../content/seed/units.json';
import { alwaysKnown } from '../src/capabilities/lookup';
import { pack } from '../src';

describe('ja closed class', () => {
  it.each(['は', 'が', 'を', 'から', 'です', 'よ', 'って', 'けど', 'たら'])('%s is always known', (w) => expect(alwaysKnown(w)).toBe(true));
  // particles that are study targets at higher levels are not closed class
  it.each(['納期', '発', 'ばかり', 'さえ', 'ほど'])('%s is not', (w) => expect(alwaysKnown(w)).toBe(false));
});

describe('ja tap-lookup over the seed lexicon', () => {
  it('a tap on any character of a compound finds the compound unit with its reading', () => {
    const lx = buildLexicon(units as ContentUnitRow[], foldOf(pack));
    const text = '来週の納期を確認します。';
    const segs = segmentsOf(pack, text);
    const hit = lookupAt(text, segs, segs.findIndex((s) => s.text === '期'), lx, { fold: foldOf(pack) });
    expect(hit).toMatchObject({ surface: '納期', via: 'unit' });
    expect(hit.entries[0]!.reading).toBeTruthy();
  });
  it('reading aids come from build-time tokens only (ADR-0052): a word without a token reading gets none', () => {
    expect(pack.readingAids?.defaultMode).toBe('auto-known');
    expect(pack.readingAids?.annotate({ text: '納期' })).toBeUndefined();
  });
});
