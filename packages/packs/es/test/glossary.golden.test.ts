// ADR-0051 (Proposed): reader tap-lookup over the es glossary, through the same core code the reader uses
// (segmenter → units → glossary). ES proof: golden taps plus the hit rate over every word of the PD retellings.
import { describe, expect, it } from 'vitest';
import { buildLexicon, foldOf, indexGlossary, lookupAt, readerSegmentsOf, retellingTexts } from '@lw/core';
import type { ContentUnitRow, PackGlossary, PackPdText } from '@lw/core';
import units from '../content/seed/units.json';
import glossary from '../content/lookup/glossary.json';
import retellings from '../content/pd/retellings.json';
import floorCulture from '../content/floor/culture.json';
import floorNatural from '../content/floor/natural.json';
import floorScenes from '../content/floor/scenes.json';
import hooks from '../content/hooks/hooks.json';
import themes from '../content/hooks/themes.json';
import contexts from '../content/seed/contexts.json';
import { pack } from '../src';

const fold = foldOf(pack);
const lx = buildLexicon(units as ContentUnitRow[], fold);
const gx = indexGlossary(glossary as PackGlossary, fold);
const opts = { fold, lemmaCandidates: pack.text.lemmaCandidates!, glossary: gx };
const texts = retellingTexts({ sentenceSeparator: ' ', texts: retellings as PackPdText[] });

const tapFirst = (word: string) => {
  const t = texts.find((x) => readerSegmentsOf(pack, x).some((s) => s.text === word))!;
  expect(t, word).toBeDefined();
  const segs = readerSegmentsOf(pack, t);
  const h = lookupAt(t.text, segs, segs.findIndex((s) => s.text === word), lx, opts);
  return [...h.entries.map((e) => e.headword), ...(h.gloss ?? []).map((e) => e.h)];
};

describe('es reader lookup (golden taps)', () => {
  it.each([
    ['pidió', 'pedir'],
    ['cayó', 'caer'],
    ['hizo', 'hacer'],
    ['es', 'ser'],
    ['ratón', 'ratón'],
    ['la', 'la'],
  ])('%s → %s', (form, lemma) => expect(tapFirst(form)).toContain(lemma));
});

describe('es retellings: hit rate (ADR-0051 target ≥ 90 % of content-word taps)', () => {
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

// ADR-0052 addendum: the lines a lesson shows (floor scene / natural-speed / culture lines, example sentences, a new
// item's example, memory-hook anchors, theme titles) through the same lookup: golden words and the hit rate.
describe('es lesson texts: lookup (golden words and hit rate)', () => {
  const example = (u: (typeof units)[number]) => (u.json.record as { examplePattern?: string }).examplePattern?.trim();
  const lines: string[] = [
    ...floorScenes.map((x) => x.text),
    ...floorNatural.map((x) => x.text),
    ...floorCulture.map((x) => x.text),
    ...contexts.map((c) => c.text),
    ...units.map(example).filter((x): x is string => !!x),
    ...(hooks as { tl?: string }[]).map((h) => h.tl).filter((x): x is string => !!x),
    ...themes.themes.map((t) => t.title.text),
  ];
  const look = (line: string, word: string) => {
    const segs = readerSegmentsOf(pack, { id: line, text: line });
    const k = segs.findIndex((s) => s.text === word);
    expect(k, `${word} in ${line}`).toBeGreaterThanOrEqual(0);
    return lookupAt(line, segs, k, lx, opts);
  };
  const first = (word: string) => look(lines.find((l) => readerSegmentsOf(pack, { id: l, text: l }).some((s) => s.text === word))!, word);
  it.each([['normalmente', 'normalmente'], ['quería', 'querer'], ['tengo', 'tener'], ['favor', 'por favor'], ['puedo', 'poder']] as [string, string][])('%s is found as %s, not as a guess', (word, head) => {
    const h = first(word);
    expect(h.via).not.toBe('none');
    expect(h.guessed ?? false).toBe(false);
    expect([...h.entries.map((e) => e.headword), ...(h.gloss ?? []).map((e) => e.h)]).toContain(head);
  });
  let n = 0;
  let hits = 0;
  let guessed = 0;
  for (const line of lines) {
    const segs = readerSegmentsOf(pack, { id: line, text: line });
    segs.forEach((s, k) => {
      if (/^\p{N}+$/u.test(s.text)) return;
      const h = lookupAt(line, segs, k, lx, opts);
      n++;
      hits += h.via !== 'none' ? 1 : 0;
      guessed += h.guessed ? 1 : 0;
    });
  }
  it(`every word of the lesson texts: ${hits}/${n} found, ${guessed} of them as a labelled guess`, () => {
    expect(hits / n).toBeGreaterThanOrEqual(0.93);
    expect(guessed / n).toBeLessThan(0.02);
  });
});
