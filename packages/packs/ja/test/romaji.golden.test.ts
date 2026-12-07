// ADR-0052 addendum 2 (owner decision 7 Dec 2026, "Show romaji"): Hepburn romanisation of kana readings as a pack
// capability (LANGUAGE_PACK_SPEC §3.7). Modified Hepburn with macrons; own code, no dependency.
import { describe, expect, it } from 'vitest';
import { romaji } from '../src/capabilities/romaji';

const r = (kana: string, pos?: string) => romaji.romanise(kana, pos ? { pos } : undefined);

describe('ja romaji (Hepburn) golden', () => {
  it('basic syllables and the Hepburn spellings shi, chi, tsu, fu, ji', () => {
    expect(r('すし')).toBe('sushi');
    expect(r('ちかてつ')).toBe('chikatetsu');
    expect(r('ふじさん')).toBe('fujisan');
    expect(r('ちぢみ')).toBe('chijimi');
    expect(r('つづく')).toBe('tsuzuku');
    expect(r('むかしむかし')).toBe('mukashimukashi');
  });
  it('small ya/yu/yo combinations', () => {
    expect(r('きゃく')).toBe('kyaku');
    expect(r('しゃしん')).toBe('shashin');
    expect(r('じゃま')).toBe('jama');
    expect(r('りょこう')).toBe('ryokō');
    expect(r('ちゃわん')).toBe('chawan');
  });
  it('long vowels with macrons (aa, uu, ee, oo, ou), ii and ei stay as written', () => {
    expect(r('とうきょう')).toBe('tōkyō');
    expect(r('おかあさん')).toBe('okāsan');
    expect(r('おねえさん')).toBe('onēsan');
    expect(r('おおきい')).toBe('ōkii');
    expect(r('しゅうまつ')).toBe('shūmatsu');
    expect(r('くうき')).toBe('kūki');
    expect(r('せんせい')).toBe('sensei');
    expect(r('おにいさん')).toBe('oniisan');
  });
  it('a verb ending う is not a long vowel', () => {
    expect(r('おもう', 'v5')).toBe('omou');
    expect(r('いう', 'v5')).toBe('iu');
    expect(r('おもう')).toBe('omō');
  });
  it('っ doubles the next consonant (tch before ch); at the end of a word it is not written', () => {
    expect(r('がっこう')).toBe('gakkō');
    expect(r('きって')).toBe('kitte');
    expect(r('まっちゃ')).toBe('matcha');
    expect(r('いっしょ')).toBe('issho');
    expect(r('ぱかっ')).toBe('paka');
  });
  it("ん before a vowel or y is n' ; before other consonants n", () => {
    expect(r('きんえん')).toBe("kin'en");
    expect(r('こんや')).toBe("kon'ya");
    expect(r('しんぶん')).toBe('shinbun');
    expect(r('さんぽ')).toBe('sanpo');
    expect(r('ほん')).toBe('hon');
  });
  it('particles は, へ, を read wa, e, o when the word is a particle', () => {
    expect(r('は', 'prt')).toBe('wa');
    expect(r('へ', 'prt')).toBe('e');
    expect(r('を', 'prt')).toBe('o');
    expect(r('では', 'prt')).toBe('dewa');
    expect(r('には', 'prt')).toBe('niwa');
    expect(r('は', 'n')).toBe('ha');
    expect(r('へや')).toBe('heya');
    expect(r('を')).toBe('o');
  });
  it('katakana, the long-vowel mark and loanword combinations', () => {
    expect(r('ラーメン')).toBe('rāmen');
    expect(r('コンピューター')).toBe('konpyūtā');
    expect(r('ティー')).toBe('tī');
    expect(r('ファイル')).toBe('fairu');
    expect(r('ウェブ')).toBe('webu');
    expect(r('チェック')).toBe('chekku');
    expect(r('ヴァイオリン')).toBe('vaiorin');
  });
  it('no romaji for a reading that is not all kana (never a guess)', () => {
    expect(r('食べる')).toBeUndefined();
    expect(r('')).toBeUndefined();
    expect(r('abc')).toBeUndefined();
  });
});
