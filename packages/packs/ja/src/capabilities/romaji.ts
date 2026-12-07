// ADR-0052 addendum 2 / LANGUAGE_PACK_SPEC §3.7 (owner decision 7 Dec 2026, "Show romaji"): modified Hepburn for
// kana readings, shown only in the word sheet when the learner turns romaji on. Own code (MIT, no dependency), loaded
// on demand. Macrons for long aa/uu/ee/oo/ou (ii and ei stay as written); a verb's final う is not a long vowel;
// っ doubles the next consonant (tch before ch) and is not written at the end; ん before a vowel or y is n';
// particles (pack code `prt`) ending in は/へ read wa/e, and を is always o. A reading with anything but kana gets no
// romaji (undefined) rather than a guess.
import type { Romaniser } from '@lw/core';

const ROWS: Record<string, string> = {
  あ: 'a', い: 'i', う: 'u', え: 'e', お: 'o',
  か: 'ka', き: 'ki', く: 'ku', け: 'ke', こ: 'ko', が: 'ga', ぎ: 'gi', ぐ: 'gu', げ: 'ge', ご: 'go',
  さ: 'sa', し: 'shi', す: 'su', せ: 'se', そ: 'so', ざ: 'za', じ: 'ji', ず: 'zu', ぜ: 'ze', ぞ: 'zo',
  た: 'ta', ち: 'chi', つ: 'tsu', て: 'te', と: 'to', だ: 'da', ぢ: 'ji', づ: 'zu', で: 'de', ど: 'do',
  な: 'na', に: 'ni', ぬ: 'nu', ね: 'ne', の: 'no',
  は: 'ha', ひ: 'hi', ふ: 'fu', へ: 'he', ほ: 'ho', ば: 'ba', び: 'bi', ぶ: 'bu', べ: 'be', ぼ: 'bo', ぱ: 'pa', ぴ: 'pi', ぷ: 'pu', ぺ: 'pe', ぽ: 'po',
  ま: 'ma', み: 'mi', む: 'mu', め: 'me', も: 'mo', や: 'ya', ゆ: 'yu', よ: 'yo',
  ら: 'ra', り: 'ri', る: 'ru', れ: 're', ろ: 'ro', わ: 'wa', ゐ: 'i', ゑ: 'e', を: 'o', ゔ: 'vu',
  ぁ: 'a', ぃ: 'i', ぅ: 'u', ぇ: 'e', ぉ: 'o', ゃ: 'ya', ゅ: 'yu', ょ: 'yo', ゎ: 'wa',
};
/** Consonant part used before small ゃゅょ (き+ゃ = kya, し+ゃ = sha, ち+ゃ = cha, じ+ゃ = ja). */
const YOON: Record<string, string> = { き: 'ky', ぎ: 'gy', し: 'sh', じ: 'j', ち: 'ch', ぢ: 'j', に: 'ny', ひ: 'hy', び: 'by', ぴ: 'py', み: 'my', り: 'ry' };
/** Loanword combinations with small vowels (katakana in the source). */
const SMALL_VOWEL: Record<string, string> = {
  ふぁ: 'fa', ふぃ: 'fi', ふぇ: 'fe', ふぉ: 'fo', てぃ: 'ti', でぃ: 'di', とぅ: 'tu', どぅ: 'du', うぃ: 'wi', うぇ: 'we', うぉ: 'wo',
  ゔぁ: 'va', ゔぃ: 'vi', ゔぇ: 've', ゔぉ: 'vo', しぇ: 'she', じぇ: 'je', ちぇ: 'che', つぁ: 'tsa', つぃ: 'tsi', つぇ: 'tse', つぉ: 'tso', いぇ: 'ye', くぁ: 'kwa', ぐぁ: 'gwa',
};
const MACRON: Record<string, string> = { a: 'ā', i: 'ī', u: 'ū', e: 'ē', o: 'ō' };
const KANA = /^[ぁ-ゖァ-ヺー]+$/u;

type Unit = { k: 'syl'; r: string } | { k: 'tsu' } | { k: 'n' } | { k: 'long' };

export const romaji: Romaniser = {
  romanise(reading, hint) {
    if (!reading || !KANA.test(reading)) return undefined;
    // katakana → hiragana (ー stays)
    const kana = [...reading].map((c) => (c >= 'ァ' && c <= 'ヶ' ? String.fromCharCode(c.charCodeAt(0) - 0x60) : c));
    const units: Unit[] = [];
    for (let i = 0; i < kana.length; i++) {
      const c = kana[i]!;
      const next = kana[i + 1] ?? '';
      if (c === 'っ') units.push({ k: 'tsu' });
      else if (c === 'ん') units.push({ k: 'n' });
      else if (c === 'ー') units.push({ k: 'long' });
      else if ('ゃゅょ'.includes(next) && next && YOON[c]) {
        units.push({ k: 'syl', r: YOON[c]! + ROWS[next]!.slice(1) }); // ya/yu/yo → a/u/o after the consonant part
        i++;
      } else if (next && 'ぁぃぅぇぉ'.includes(next) && SMALL_VOWEL[c + next]) {
        units.push({ k: 'syl', r: SMALL_VOWEL[c + next]! });
        i++;
      } else {
        const r = ROWS[c];
        if (r === undefined) return undefined;
        units.push({ k: 'syl', r });
      }
    }
    // particles: は → wa, へ → e at the end of a particle (では, には); を is always o (table)
    const last = units[units.length - 1];
    if (hint?.pos === 'prt' && last?.k === 'syl') {
      if (kana[kana.length - 1] === 'は') last.r = 'wa';
      else if (kana[kana.length - 1] === 'へ') last.r = 'e';
    }
    const verb = /^v/.test(hint?.pos ?? '');
    let out = '';
    for (let i = 0; i < units.length; i++) {
      const u = units[i]!;
      const nextSyl = units[i + 1]?.k === 'syl' ? (units[i + 1] as { r: string }).r : undefined;
      if (u.k === 'tsu') {
        if (nextSyl && !/^[aiueo]/.test(nextSyl)) out += nextSyl.startsWith('ch') ? 't' : nextSyl[0];
      } else if (u.k === 'n') {
        out += nextSyl && /^[aiueoy]/.test(nextSyl) ? "n'" : 'n';
      } else if (u.k === 'long') {
        const v = out.slice(-1);
        if (MACRON[v]) out = out.slice(0, -1) + MACRON[v];
      } else {
        const prev = out.slice(-1);
        const isLast = i === units.length - 1;
        const prevUnit = units[i - 1];
        const lengthens = prevUnit?.k === 'syl' && ((u.r === 'u' && (prev === 'o' || prev === 'u')) || (u.r === prev && 'aeo'.includes(u.r)));
        if (lengthens && !(verb && isLast && u.r === 'u')) out = out.slice(0, -1) + MACRON[prev]!;
        else out += u.r;
      }
    }
    return out || undefined;
  },
};
