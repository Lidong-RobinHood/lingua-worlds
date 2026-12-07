// ADR-0051 (Proposed) / LANGUAGE_PACK_SPEC §3.1: ja reader texts are segmented by the build-time tokens (fugashi +
// UniDic), not per character, and every tap word has a lemma, a UniDic reading (for kanji) and a glossary entry.
import { describe, expect, it } from 'vitest';
import { buildLexicon, foldOf, indexGlossary, lookupAt, readerSegmentsOf, retellingTexts, withTextKeys } from '@lw/core';
import type { ContentUnitRow, PackGlossary, PackPdText, PreToken } from '@lw/core';
import units from '../content/seed/units.json';
import glossary from '../content/lookup/glossary.json';
import tokensJson from '../content/lookup/tokens.json';
import retellings from '../content/pd/retellings.json';
import floorNatural from '../content/floor/natural.json';
import floorCulture from '../content/floor/culture.json';
import floorScenes from '../content/floor/scenes.json';
import hooks from '../content/hooks/hooks.json';
import themes from '../content/hooks/themes.json';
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
    expect(tap('桃').gloss![0]!.s!.en![0]![0]).toMatch(/peach/);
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

// ADR-0052 addendum: lesson lines (floor scene / natural-speed / culture lines, feedback sentences, a new item's
// example, memory-hook anchors, theme titles) are found by their text, with the same words as the reader.
describe('ja lesson texts: build-time words for every target-language line a lesson shows', () => {
  const byText = withTextKeys(tokens);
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
  const segsOf = (text: string) => readerSegmentsOf(pack, { id: text, text }, byText);
  it('every line has tap words from the tokens that cover all its letters (never single-character fallbacks)', () => {
    expect(lines.length).toBeGreaterThan(700);
    for (const text of lines) {
      const segs = segsOf(text);
      expect(segs.length, text).toBeGreaterThan(0);
      let rest = text;
      for (const s of segs) rest = rest.replace(s.text, '');
      expect(rest.replace(/[\p{P}\p{S}\s]/gu, ''), text).toBe('');
    }
  });
  it('a line the tokeniser never saw is shown without tap words', () => {
    expect(segsOf('これは未知の文です')).toEqual([]);
  });
  it.each([
    // [line, word, reading]: a native noun closing a Sino-Japanese compound is voiced; 塵 is the proverb's ちり
    ['塵も積もれば山となる', '塵', 'ちり'],
    [contexts.find((c) => c.text.includes('最終日'))!.text, '最終日', 'さいしゅうび'],
    [contexts.find((c) => c.text.includes('月曜日'))!.text, '月曜日', 'げつようび'],
    ['傘を忘れた日に限って、雨が降る。', '日', 'ひ'],
  ])('%s: %s reads %s', (line, word, reading) => {
    expect(segsOf(line).find((s) => s.text === word)).toMatchObject({ reading });
  });
  it('お供 reads おとも, in the dictionary form and over the word (pinned everyday reading)', () => {
    const t = Object.values(tokens).flat().find((x) => x[0] === 'お供します')!;
    expect(t.slice(1, 4)).toEqual(['お供する', 'おともする', 'おともします']);
  });
  it('お/ご + verb stem used as a noun is its own dictionary form (never お願う)', () => {
    const all = Object.values(tokens).flat();
    expect(all.filter((t) => t[0] === 'お願い').every((t) => !t[1] && t[2] === 'おねがい')).toBe(true);
    expect(all.some((t) => t[1] === 'お願う' || t[1] === 'お知る')).toBe(false);
  });
  it('an inflected word keeps its dictionary form from the tokens (限って → 限る)', () => {
    expect(segsOf('傘を忘れた日に限って、雨が降る。').find((s) => s.text === '限って')).toMatchObject({ lemma: '限る', reading: 'かぎる' });
  });
});

// ADR-0052 addendum: the lines a lesson shows (floor scene / natural-speed / culture lines, example sentences, a new
// item's example, memory-hook anchors, theme titles) through the same lookup: golden words and the hit rate.
describe('ja lesson texts: lookup (golden words and hit rate)', () => {
  const byText = withTextKeys(tokens);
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
    const segs = readerSegmentsOf(pack, { id: line, text: line }, byText);
    const k = segs.findIndex((s) => s.text === word);
    expect(k, `${word} in ${line}`).toBeGreaterThanOrEqual(0);
    return lookupAt(line, segs, k, lx, opts);
  };
  const first = (word: string) => look(lines.find((l) => readerSegmentsOf(pack, { id: l, text: l }, byText).some((s) => s.text === word))!, word);
  it.each([['セール', 'セール'], ['やわらか', 'やわらか'], ['限って', '限る'], ['お願い', 'お願い'], ['最終日', '最終日']] as [string, string][])('%s is found as %s, not as a guess', (word, head) => {
    const h = first(word);
    expect(h.via).not.toBe('none');
    expect(h.guessed ?? false).toBe(false);
    expect([...h.entries.map((e) => e.headword), ...(h.gloss ?? []).map((e) => e.h)]).toContain(head);
  });
  let n = 0;
  let hits = 0;
  let guessed = 0;
  for (const line of lines) {
    const segs = readerSegmentsOf(pack, { id: line, text: line }, byText);
    segs.forEach((s, k) => {
      if (/^\p{N}+$/u.test(s.text)) return;
      const h = lookupAt(line, segs, k, lx, opts);
      n++;
      hits += h.via !== 'none' ? 1 : 0;
      guessed += h.guessed ? 1 : 0;
    });
  }
  it(`every word of the lesson texts: ${hits}/${n} found, ${guessed} of them as a labelled guess`, () => {
    expect(hits / n).toBeGreaterThanOrEqual(0.9);
    expect(guessed / n).toBeLessThan(0.02);
  });
});

describe('ja glossary meanings from JMdict (owner decision 7 Dec 2026, ADR-0052 addendum 2)', () => {
  const g = glossary as PackGlossary;
  it('names the dictionary and its licence once for the whole glossary', () => expect(g.credit).toBe('JMdict / KANJIDIC2 (EDRDG, CC BY-SA 4.0)'));
  it('most headwords have JMdict senses (English; German where JMdict has it), at most three per language', () => {
    const withS = g.entries.filter((e) => e.s);
    expect(withS.length / g.entries.length).toBeGreaterThan(0.9);
    for (const e of withS) {
      expect(e.s!.en?.length ?? 0, e.h).toBeLessThanOrEqual(3);
      expect(e.s!.de?.length ?? 0, e.h).toBeLessThanOrEqual(3);
    }
    expect(withS.filter((e) => e.s!.de).length / withS.length).toBeGreaterThan(0.8);
  });
  it('an AI draft is kept only for languages JMdict does not cover, and stays labelled as drafted', () => {
    for (const e of g.entries.filter((x) => x.src === 'drafted' && x.s)) for (const l of Object.keys(e.s!)) expect(e.g[l], `${e.h} ${l}`).toBeUndefined();
    expect(g.entries.some((e) => e.src === 'drafted' && !e.s && e.g.en)).toBe(true); // names and onomatopoeia JMdict lacks
  });
  it('golden senses: homographs written in kana take the entry our own gloss points to', () => {
    const first = (h: string) => g.entries.find((e) => e.h === h)?.s?.en?.[0]?.[0];
    expect(first('ところ')).toMatch(/place/);
    expect(first('きじ')).toMatch(/pheasant/);
    expect(first('は')).toMatch(/topic/);
    expect(first('食べる')).toMatch(/to eat/);
    expect(g.entries.find((e) => e.h === 'たいじ')?.s).toBeUndefined(); // 退治 written in kana: JMdict's たいじ is another word
  });
});
