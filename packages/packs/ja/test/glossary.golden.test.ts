// ADR-0051 (Proposed) / LANGUAGE_PACK_SPEC §3.1: ja reader texts are segmented by the build-time tokens (fugashi +
// UniDic), not per character, and every tap word has a lemma, a UniDic reading (for kanji) and a glossary entry.
import { describe, expect, it } from 'vitest';
import { buildLexicon, foldOf, indexGlossary, lookupAt, readerSegmentsOf, retellingTexts } from '@lw/core';
import type { ContentUnitRow, PackGlossary, PackPdText, PreToken } from '@lw/core';
import units from '../content/seed/units.json';
import glossary from '../content/lookup/glossary.json';
import tokensJson from '../content/lookup/tokens.json';
import retellings from '../content/pd/retellings.json';
import floorNatural from '../content/floor/natural.json';
import contexts from '../content/seed/contexts.json';
import { pack } from '../src';

const tokens = tokensJson as unknown as Record<string, PreToken[]>;
const fold = foldOf(pack);
const lx = buildLexicon(units as ContentUnitRow[], fold);
const gx = indexGlossary(glossary as PackGlossary, fold);
const opts = { fold, glossary: gx };
const texts = retellingTexts({ sentenceSeparator: '', texts: retellings as PackPdText[] });
const KANJI = /[㐀-鿿]/u;
const NUMERAL = /^[一二三四五六七八九十百千万何数]/u;

describe('ja build-time tokens (segmentation golden)', () => {
  it('cover every retelling sentence, floor passage and shown context, and still match the text', () => {
    const ids = [...(retellings as PackPdText[]).flatMap((r) => r.sentences.map((s) => [s.id, s.text] as const)), ...floorNatural.map((x) => [x.id, x.text] as const), ...contexts.filter((c) => !c.heldOut).map((c) => [c.id, c.text] as const)];
    for (const [id, text] of ids) {
      const toks = tokens[id];
      expect(toks, id).toBeDefined();
      let pos = 0;
      for (const [surface] of toks!) {
        const at = text.indexOf(surface, pos);
        expect(at, `${id}: ${surface}`).toBeGreaterThanOrEqual(0);
        pos = at + surface.length;
      }
    }
  });
  it('splits a sentence into words with lemma and reading, not characters', () => {
    const t = texts.find((x) => x.id === 'ja.pd.momotaro.n5')!;
    const segs = readerSegmentsOf(pack, t, tokens);
    const s1 = segs.filter((s) => s.end <= t.sentences![0]!.end).map((s) => s.text);
    expect(s1).toEqual(['むかしむかし', 'ある', '村', 'に', 'おじいさん', 'と', 'おばあさん', 'が', '住んでいました']);
    expect(segs.find((s) => s.text === '流れてきました')).toMatchObject({ lemma: '流れる', reading: 'ながれる' });
  });
  it('every kanji tap word in the retellings has a reading, except numeral + counter groups (never a wrong one)', () => {
    for (const t of texts) for (const s of readerSegmentsOf(pack, t, tokens)) if (KANJI.test(s.lemma ?? s.text) && !NUMERAL.test(s.text)) expect(s.reading, s.text).toBeTruthy();
    const ippon = readerSegmentsOf(pack, texts.find((x) => x.id === 'ja.pd.kaguya.n2')!, tokens).find((s) => s.text === '一本');
    expect(ippon?.reading).toBeUndefined();
  });
  it('a て-form joins only auxiliary verbs, not a second content verb', () => {
    const segs = readerSegmentsOf(pack, texts.find((x) => x.id === 'ja.pd.kaguya.n2')!, tokens).map((s) => s.text);
    expect(segs).toContain('思って');
    expect(segs).toContain('切ってみる');
  });
});

describe('ja reader lookup (golden taps)', () => {
  const t = texts.find((x) => x.id === 'ja.pd.momotaro.n5')!;
  const segs = readerSegmentsOf(pack, t, tokens);
  const tap = (w: string) => lookupAt(t.text, segs, segs.findIndex((s) => s.text === w), lx, opts);
  it('an inflected verb chain finds its dictionary form with reading', () => {
    const h = tap('流れてきました');
    expect(h.via).toBe('glossary');
    expect(h.reading).toBe('ながれる');
    expect(h.gloss![0]!.h).toBe('流れる');
    expect(h.gloss![0]!.r).toBe('ながれる');
  });
  it('nouns and particles have entries', () => {
    expect(tap('桃').gloss![0]!.g.en).toMatch(/peach/);
    expect(tap('おばあさん').via).not.toBe('none');
    expect(tap('が').via).not.toBe('none');
  });
});

describe('ja retellings: hit rate (ADR-0051 target ≥ 90 % of content-word taps)', () => {
  let n = 0;
  let hits = 0;
  let content = 0;
  let contentHits = 0;
  for (const t of texts) {
    const segs = readerSegmentsOf(pack, t, tokens);
    segs.forEach((s, k) => {
      if (/^\p{N}+$/u.test(s.text)) return;
      const ok = lookupAt(t.text, segs, k, lx, opts).via !== 'none';
      const c = !pack.text.alwaysKnown!(s.text);
      n++;
      hits += ok ? 1 : 0;
      content += c ? 1 : 0;
      contentHits += c && ok ? 1 : 0;
    });
  }
  it(`every word: ${hits}/${n}; content words: ${contentHits}/${content}`, () => {
    expect(contentHits / content).toBeGreaterThanOrEqual(0.95);
    expect(hits / n).toBeGreaterThanOrEqual(0.95);
  });
});
