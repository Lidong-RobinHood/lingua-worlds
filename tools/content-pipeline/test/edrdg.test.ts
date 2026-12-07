// Owner decision 7 Dec 2026 (ADR-0052 addendum 2): the ja glossary takes meanings from JMdict and the character notes
// from KANJIDIC2 (EDRDG, CC BY-SA 4.0). These tests pin the matching and reduction rules on small hand-made records in
// the jmdict-simplified shape (no third-party data in the test).
import { describe, expect, it } from 'vitest';
import { indexJmdict, kanjiInfo, matchJmdict, posCodes, sensesOf, type JmWord, type KdChar } from '../src/lookup/edrdg';

const sense = (pos: string[], gloss: [string, string][], extra: Partial<JmWord['sense'][number]> = {}): JmWord['sense'][number] => ({
  partOfSpeech: pos,
  appliesToKanji: ['*'],
  appliesToKana: ['*'],
  misc: [],
  gloss: gloss.map(([lang, text]) => ({ lang, text })),
  ...extra,
});
const word = (id: string, kanji: [string, boolean][], kana: [string, boolean, string[]?][], senses: JmWord['sense']): JmWord => ({
  id,
  kanji: kanji.map(([text, common]) => ({ text, common })),
  kana: kana.map(([text, common, applies]) => ({ text, common, appliesToKanji: applies ?? ['*'] })),
  sense: senses,
});

const W: JmWord[] = [
  word('1', [['上手', true]], [['じょうず', true]], [sense(['adj-na', 'n'], [['eng', 'skillful'], ['eng', 'skilled']]), sense([], [['eng', 'flattery']]), sense(['adj-na'], [['ger', 'geschickt'], ['ger', 'geschickt']])]),
  word('2', [['上手', false]], [['うわて', false], ['かみて', false]], [sense(['n'], [['eng', 'upper part']]), sense(['n'], [['eng', 'stage left']], { appliesToKana: ['かみて'] })]),
  word('3', [['為る', false]], [['する', true]], [sense(['vs-i'], [['eng', 'to do'], ['eng', 'to carry out']], { misc: ['uk'] }), sense(['vs-i'], [['ger', 'tun'], ['ger', 'machen']], { misc: ['uk'] })]),
  word('4', [['刷る', false]], [['する', true]], [sense(['v5r', 'vt'], [['eng', 'to print']])]),
  word('5', [], [['は', true]], [sense(['prt'], [['eng', 'indicates sentence topic']])]),
  word('6', [['歯', true]], [['は', true]], [sense(['n'], [['eng', 'tooth']])]),
  word('7', [['食べる', true]], [['たべる', true]], [sense(['v1', 'vt'], [['eng', 'to eat']]), sense(['v1', 'vt'], [['eng', 'rude sense']], { misc: ['X'] }), sense(['v1', 'vt'], [['eng', 'to live on'], ['eng', 'to live off'], ['eng', 'to subsist on'], ['eng', 'to get by']]), sense(['v1', 'vt'], [['eng', 'fourth']])]),
];
const ix = indexJmdict(W);
const vxStrict = () => indexJmdict([word('8', [['箱', true]], [['はこ', true]], [sense(['n'], [['eng', 'box']])])]);

describe('JMdict matching (kanji form + reading, then the form with a voiced reading)', () => {
  it('matches form and reading first', () => {
    expect(matchJmdict(ix, '上手', 'じょうず')).toMatchObject({ word: { id: '1' }, how: 'form+reading' });
    expect(matchJmdict(ix, '上手', 'うわて')).toMatchObject({ word: { id: '2' }, how: 'form+reading' });
  });
  it('falls back to the form with a reading that differs only by sequential voicing (箱 ばこ ~ はこ)', () => {
    const vx = indexJmdict([word('8', [['箱', true]], [['はこ', true]], [sense(['n'], [['eng', 'box']])])]);
    expect(matchJmdict(vx, '箱', 'ばこ')).toMatchObject({ word: { id: '8' }, how: 'form', reading: 'はこ' });
  });
  it('homographs: our own English gloss picks the entry; with no shared word among several entries there is no match', () => {
    const hx = indexJmdict([word('10', [['所', true]], [['ところ', true]], [sense(['n'], [['eng', 'place'], ['eng', 'spot']], { misc: ['uk'] })]), word('11', [['野老', false]], [['ところ', false]], [sense(['n'], [['eng', 'Dioscorea tokoro (wild yam)']], { misc: ['uk'] })])]);
    expect(matchJmdict(hx, 'ところ', undefined, undefined, false, 'place; time')?.word.id).toBe('10');
    expect(matchJmdict(hx, 'ところ', undefined, undefined, false, 'wild yams')?.word.id).toBe('11');
    expect(matchJmdict(hx, 'ところ', undefined, undefined, false, 'location (idea)')).toBeUndefined();
  });
  it('a form whose reading does not match (or that has none) is a different word: no entry', () => {
    expect(matchJmdict(ix, '上手', 'ちがう')).toBeUndefined();
    expect(matchJmdict(ix, '上手')).toBeUndefined();
  });
  it('a kana headword prefers the entry usually written in kana, and the part of speech the glossary knows', () => {
    expect(matchJmdict(ix, 'する')?.word.id).toBe('3');
    expect(matchJmdict(ix, 'は', undefined, 'prt')?.word.id).toBe('5');
    expect(matchJmdict(ix, 'は', undefined, 'n')?.word.id).toBe('6');
  });
  it('no match for an unknown word, and a strict call never falls back to the form alone', () => {
    expect(matchJmdict(ix, '桃太郎', 'ももたろう')).toBeUndefined();
    expect(matchJmdict(vxStrict(), '箱', 'ばこ', undefined, true)).toBeUndefined();
  });
});

describe('JMdict senses', () => {
  it('up to three senses per language, three distinct glosses each, part-of-speech codes only where they change', () => {
    expect(sensesOf(W[0]!, '上手', 'じょうず')).toEqual({ en: [['skillful; skilled', 'adj-na n'], ['flattery']], de: [['geschickt', 'adj-na']] });
  });
  it('never shows senses tagged X and keeps only senses that apply to the reading', () => {
    expect(sensesOf(W[6]!, '食べる', 'たべる').en).toEqual([['to eat', 'v1 tr'], ['to live on; to live off; to subsist on'], ['fourth']]);
    expect(sensesOf(W[1]!, '上手', 'うわて').en).toEqual([['upper part', 'n']]);
  });
  it('maps JMdict part-of-speech tags to the pack codes in plain groups', () => {
    expect(posCodes(['v5k-s', 'vi'])).toBe('v5 intr');
    expect(posCodes(['n', 'vs', 'vt'])).toBe('vs tr');
    expect(posCodes(['vs-i'])).toBe('vi');
    expect(posCodes(['adj-no', 'n'])).toBe('adj-no n');
    expect(posCodes(['n-suf', 'ctr'])).toBe('suf ctr');
    expect(posCodes(['unc'])).toBe('');
  });
});

describe('KANJIDIC2 character info', () => {
  const c: KdChar = {
    literal: '亜',
    misc: { grade: 8, strokeCounts: [7], jlptLevel: 1 },
    readingMeaning: {
      groups: [
        {
          readings: [
            { type: 'pinyin', value: 'ya4' },
            { type: 'ja_on', value: 'ア' },
            { type: 'ja_kun', value: 'つ.ぐ' },
          ],
          meanings: [
            { lang: 'en', value: 'Asia' },
            { lang: 'en', value: 'rank next' },
            { lang: 'fr', value: 'Asie' },
          ],
        },
      ],
    },
  };
  it('keeps English meanings (KANJIDIC2 has no German), on and kun readings, strokes, grade and the old JLPT level', () =>
    expect(kanjiInfo(c)).toEqual({ m: { en: 'Asia; rank next' }, rd: { on: ['ア'], kun: ['つ(ぐ)'] }, n: 7, lv: { grade: 8, jlpt: 1 } }));
});
