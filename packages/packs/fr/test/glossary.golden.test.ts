// ADR-0051 (Proposed): reader tap-lookup over the fr glossary, through the same core code the reader uses
// (rule segmenter → units → glossary). Golden taps plus the hit rate over every word of the PD retellings.
import { describe, expect, it } from 'vitest';
import { buildLexicon, foldOf, indexGlossary, lookupAt, readerSegmentsOf, retellingTexts } from '@lw/core';
import type { ContentUnitRow, PackGlossary, PackPdText } from '@lw/core';
import units from '../content/seed/units.json';
import glossary from '../content/lookup/glossary.json';
import retellings from '../content/pd/retellings.json';
import { pack } from '../src';

const fold = foldOf(pack);
const lx = buildLexicon(units as ContentUnitRow[], fold);
const gx = indexGlossary(glossary as PackGlossary, fold);
const opts = { fold, lemmaCandidates: pack.text.lemmaCandidates!, glossary: gx };
const texts = retellingTexts({ sentenceSeparator: ' ', texts: retellings as PackPdText[] });

const tap = (textId: string, word: string) => {
  const t = texts.find((x) => x.id === textId)!;
  const segs = readerSegmentsOf(pack, t);
  const k = segs.findIndex((s) => s.text === word);
  expect(k, `${word} in ${textId}`).toBeGreaterThanOrEqual(0);
  return lookupAt(t.text, segs, k, lx, opts);
};
const headwords = (h: ReturnType<typeof tap>) => [...h.entries.map((e) => e.headword), ...(h.gloss ?? []).map((e) => e.h)];

describe('fr reader lookup (golden taps)', () => {
  it('finds the words of the field report: il, et, barbe', () => {
    for (const w of ['il', 'et', 'barbe']) {
      const t = texts.find((x) => readerSegmentsOf(pack, x).some((s) => s.text === w))!;
      expect(headwords(tap(t.id, w)).length, w).toBeGreaterThan(0);
    }
  });
  it('maps inflected and irregular forms to their lemma', () => {
    const find = (w: string) => texts.find((x) => readerSegmentsOf(pack, x).some((s) => s.text === w))!.id;
    expect(headwords(tap(find('était'), 'était'))).toContain('être');
    expect(headwords(tap(find('fit'), 'fit'))).toContain('faire');
    expect(headwords(tap(find('dévora'), 'dévora'))).toContain('dévorer');
  });
  it('splits elision so the noun is its own tap', () => {
    const t = texts.find((x) => /l[’']herbe/.test(x.text))!;
    expect(headwords(tap(t.id, 'herbe'))).toContain('herbe');
  });
});

describe('fr retellings: hit rate (ADR-0051 target ≥ 90 % of content-word taps)', () => {
  let n = 0;
  let hits = 0;
  let content = 0;
  let contentHits = 0;
  let guessed = 0;
  for (const t of texts) {
    const segs = readerSegmentsOf(pack, t);
    segs.forEach((s, k) => {
      if (/^\p{N}+$/u.test(s.text)) return;
      const h = lookupAt(t.text, segs, k, lx, opts);
      const ok = h.via !== 'none';
      const c = !pack.text.alwaysKnown!(s.text);
      n++;
      hits += ok ? 1 : 0;
      content += c ? 1 : 0;
      contentHits += c && ok ? 1 : 0;
      guessed += h.guessed ? 1 : 0;
    });
  }
  it(`every word: ${hits}/${n}; content words: ${contentHits}/${content}; guesses: ${guessed}`, () => {
    expect(contentHits / content).toBeGreaterThanOrEqual(0.95);
    expect(hits / n).toBeGreaterThanOrEqual(0.95);
    expect(guessed / n).toBeLessThan(0.02);
  });
});
