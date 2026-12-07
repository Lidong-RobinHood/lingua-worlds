// ADR-0052 addendum 2: plain-words labels for the part-of-speech codes JMdict senses add, and KANJIDIC2 character facts.
import { describe, expect, it } from 'vitest';
import { details } from '../src/capabilities/details';

const pos = (code: string) => details.describe({ surface: 'x', headword: 'x', pos: code }).pos;

describe('ja details: JMdict part-of-speech codes and KANJIDIC2 facts (golden)', () => {
  it('labels every code the JMdict build writes', () => {
    for (const c of ['n', 'v1', 'v5', 'vi', 'vs', 'adj-i', 'adj-na', 'adj-no', 'adv', 'prt', 'aux', 'conj', 'intj', 'pron', 'num', 'ctr', 'exp', 'cop', 'adn', 'pref', 'suf', 'tr', 'intr']) expect(pos(c)?.en, c).toBeTruthy();
    expect(pos('tr')).toEqual({ en: 'takes an object', de: 'mit Objekt (transitiv)', zh: '他动词' });
  });
  it('character facts: on and kun readings, school grade, the old JLPT level with its N equivalent', () => {
    expect(details.charFacts!({ rd: { on: ['イチ', 'イツ'], kun: ['ひと(つ)'] }, lv: { grade: 1, jlpt: 4 } }).map((x) => x.en)).toEqual([
      'On reading (from Chinese): イチ、イツ',
      'Kun reading (Japanese): ひと(つ)',
      'Taught in primary school, year 1',
      'JLPT ≈ N5 (old level 4)',
    ]);
    expect(details.charFacts!({ lv: { grade: 8 } })[0]!.de).toBe('Alltags-Kanji (Jōyō), ab der Mittelschule');
    expect(details.charFacts!({})).toEqual([]);
  });
});
