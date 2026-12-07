// ADR-0051 (Proposed): reader lookup over the pack glossary and build-time tokens (UI_SPEC §3.5, LANGUAGE_PACK_SPEC §3.1).
import { describe, expect, it } from 'vitest';
import { buildLexicon, indexGlossary, lookupAt, readerSegments, readerSegmentsOf, retellingTexts, tapSegments, textLemmaCounts, withTextKeys } from '../../src';
import type { ContentUnitRow, LanguagePack, PackGlossary, PackPdText, PreToken, ReaderText } from '../../src';

const fold = (s: string) => s.toLowerCase();
const glossary: PackGlossary = {
  entries: [
    { h: 'barbe', g: { en: 'beard', de: 'Bart' }, src: 'drafted' },
    { h: 'être', g: { en: 'to be' }, src: 'drafted' },
    { h: 'est', g: { en: 'east' }, src: 'curriculum' },
    { h: 'il', g: { en: 'he; it' }, src: 'drafted' },
    { h: 'l’', g: { en: 'the (before a vowel)' }, src: 'drafted' },
    { h: '日', r: 'ひ', g: { en: 'day' }, src: 'drafted' },
    { h: '日', r: 'にち', g: { en: 'day (counter)' }, src: 'drafted' },
    { h: '流れる', r: 'ながれる', g: { en: 'to flow' }, src: 'drafted' },
    { h: 'pêche', g: { en: 'peach' }, src: 'drafted' },
    { h: 'pêcher', g: { en: 'to fish' }, src: 'drafted' },
  ],
  forms: { est: [1], était: [1], pêche: [8, 9] },
};
const gx = indexGlossary(glossary, fold);
const lx = buildLexicon([], fold);

describe('indexGlossary', () => {
  it('finds a surface by its listed form first, then by headword', () => {
    expect(gx.find(['est']).map((e) => e.h)).toEqual(['être']);
    expect(gx.find(['Barbe']).map((e) => e.h)).toEqual(['barbe']);
    expect(gx.find(['pêche']).map((e) => e.h)).toEqual(['pêche', 'pêcher']);
    expect(gx.find(['zzz'])).toEqual([]);
  });
  it('treats the straight and the typographic apostrophe alike', () => {
    expect(gx.find(["L'"]).map((e) => e.h)).toEqual(['l’']);
  });
  it('prefers the entry whose reading matches when headwords repeat', () => {
    expect(gx.find(['日'], 'にち').map((e) => e.r)).toEqual(['にち']);
    expect(gx.find(['日']).length).toBe(2);
  });
});

describe('lookupAt with a glossary (after units, before nothing)', () => {
  const text = 'Il était une fois une barbe.';
  const segs = tapSegments(text);
  const at = (w: string) => lookupAt(text, segs, segs.findIndex((s) => s.text === w), lx, { fold, glossary: gx });
  it('returns glossary entries for function and content words', () => {
    expect(at('Il')).toMatchObject({ via: 'glossary', gloss: [{ h: 'il' }] });
    expect(at('était')).toMatchObject({ via: 'glossary', gloss: [{ h: 'être' }] });
    expect(at('barbe')).toMatchObject({ via: 'glossary', gloss: [{ h: 'barbe' }] });
  });
  it('marks an entry found only through a lemma-candidate guess', () => {
    const t = 'Les barbes.';
    const sg = tapSegments(t);
    const r = lookupAt(t, sg, 1, lx, { fold, glossary: gx, lemmaCandidates: (w) => [w.toLowerCase(), w.toLowerCase().replace(/s$/, '')] });
    expect(r).toMatchObject({ via: 'glossary', guessed: true, gloss: [{ h: 'barbe' }] });
    expect(at('barbe').guessed).toBeUndefined();
  });
  it('still says none (never invented) when nothing matches', () => {
    expect(at('fois')).toMatchObject({ via: 'none', entries: [] });
  });
  it('pack units still come first', () => {
    const unit: ContentUnitRow = { id: 'xx.lexeme.barbe', kind: 'lexeme', difficulty: 9, lemmaKey: 'barbe||n', json: { record: { lemma: 'barbe', glosses: { en: 'beard' } } } };
    const r = lookupAt(text, segs, 5, buildLexicon([unit], fold), { fold, glossary: gx });
    expect(r).toMatchObject({ via: 'unit', entries: [{ unitId: 'xx.lexeme.barbe' }] });
  });
});

describe('readerSegments (build-time tokens)', () => {
  const pd: PackPdText = {
    id: 'xx.pd.w.a',
    workId: 'xx.pd.w',
    level: 'L1',
    work: { title: 'W' },
    title: { text: 'T', gloss: { en: 'T' } },
    note: { en: 'n' },
    review: 'unreviewed',
    sentences: [
      { id: 's1', text: 'ある日、桃が流れてきました。', gloss: { en: 'One day a peach came floating.' } },
      { id: 's2', text: '川で洗濯。', gloss: { en: 'Washing in the river.' } },
    ],
  };
  const [text] = retellingTexts({ sentenceSeparator: '', texts: [pd] }) as [ReaderText];
  const tokens: Record<string, PreToken[]> = {
    s1: [['ある'], ['日', '', 'ひ'], ['桃', '', 'もも'], ['が'], ['流れてきました', '流れる', 'ながれる']],
  };
  const segs = readerSegments(text, tokens, tapSegments);
  it('uses the tokens of each sentence at its offset, with lemma and reading', () => {
    expect(segs.slice(0, 5).map((s) => s.text)).toEqual(['ある', '日', '桃', 'が', '流れてきました']);
    expect(segs[4]).toMatchObject({ lemma: '流れる', reading: 'ながれる' });
    for (const s of segs) expect(text.text.slice(s.start, s.end)).toBe(s.text);
  });
  it('falls back to the given segmenter for a sentence without tokens', () => {
    expect(segs.slice(5).map((s) => s.text)).toEqual(['川', 'で', '洗', '濯']);
  });
  it('falls back when the tokens no longer match the text (stale data)', () => {
    const stale = readerSegments(text, { s1: [['ない']] }, tapSegments);
    expect(stale[0]!.text).toBe('あ');
  });
  it('looks up a token by its lemma and keeps the UniDic reading', () => {
    const r = lookupAt(text.text, segs, 4, lx, { fold, glossary: gx });
    expect(r).toMatchObject({ via: 'glossary', surface: '流れてきました', reading: 'ながれる', gloss: [{ h: '流れる' }] });
    expect(lookupAt(text.text, segs, 1, lx, { fold, glossary: gx }).gloss!.map((e) => e.r)).toEqual(['ひ']);
  });
  it('gives the reading even when no entry is found', () => {
    const r = lookupAt(text.text, segs, 2, lx, { fold, glossary: gx });
    expect(r).toMatchObject({ via: 'none', reading: 'もも' });
  });
  it('coverage counts use the token lemma for units', () => {
    const unit: ContentUnitRow = { id: 'xx.lexeme.nagareru', kind: 'lexeme', difficulty: 9, lemmaKey: '流れる||v', json: { record: { lemma: '流れる', glosses: { en: 'flow' } } } };
    const counts = textLemmaCounts(text.text, segs, buildLexicon([unit], fold), { fold });
    expect(counts['流れる||v']).toBe(1);
  });
});

describe('tokens found by the text itself (ADR-0052 addendum: lesson lines have no stable id)', () => {
  const tokens = withTextKeys({ 'xx.scene.1': [['朝'], ['の'], ['茶屋', '', 'ちゃや'], ['で'], ['待っています', '待つ', 'まつ']] });
  it('a text shown under another id (or none) gets the same build-time words', () => {
    const segs = readerSegments({ id: '朝の茶屋で、待っています。', text: '朝の茶屋で、待っています。' }, tokens, tapSegments);
    expect(segs.map((s) => s.text)).toEqual(['朝', 'の', '茶屋', 'で', '待っています']);
    expect(segs[4]).toMatchObject({ lemma: '待つ', start: 6, end: 12 });
  });
  it('the id still wins, and punctuation or spacing differences do not matter for the text key', () => {
    expect(readerSegments({ id: 'xx.scene.1', text: '朝の茶屋で 待っています' }, tokens, tapSegments)).toHaveLength(5);
    expect(readerSegments({ id: 'other', text: '「朝の茶屋で」待っています！' }, tokens, tapSegments)).toHaveLength(5);
  });
  it('a different text is not matched', () => {
    expect(readerSegments({ id: 'other', text: '夜の茶屋' }, tokens, () => [])).toEqual([]);
  });
  const pack = (over: object) => ({ text: {}, ...over }) as unknown as LanguagePack;
  it('a pack with build-time tokens never falls back to single characters: a text without tokens has no tap words', () => {
    expect(readerSegmentsOf(pack({ tokens: { load: async () => ({}) } }), { id: 'x', text: '夜の茶屋' }, tokens)).toEqual([]);
  });
  it('a pack with its own segmenter, or with neither, keeps the old behaviour', () => {
    expect(readerSegmentsOf(pack({ text: { segmentWords: () => [{ text: 'a', start: 0, end: 1 }] } }), { id: 'x', text: 'a b' }).map((s) => s.text)).toEqual(['a']);
    expect(readerSegmentsOf(pack({}), { id: 'x', text: 'le chat' }).map((s) => s.text)).toEqual(['le', 'chat']);
  });
});
