// LANGUAGE_PACK_SPEC §3.3 (ja minimal normaliser, M1) and §3.6 typography.
import type { NormaliseResult } from '@lw/core';

const kataToHira = (s: string) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));

const step = (s: string) =>
  s
    .normalize('NFKC')
    .replace(/\s+/g, '')
    .replace(/[。．.！!？?、,]+$/u, '');

export function normalise(input: string): NormaliseResult {
  // NFKC can emit whitespace (e.g. U+FE74 → space + mark); removing it may enable a new composition,
  // so repeat until stable (idempotence, LANGUAGE_PACK_SPEC §4).
  let strict = step(input);
  for (let k = 0; k < 4; k++) {
    const again = step(strict);
    if (again === strict) break;
    strict = again;
  }
  return { strict, folded: kataToHira(strict) };
}

const CJK = '\\u3040-\\u30FF\\u3400-\\u9FFF';
export const typography = {
  display(text: string): string {
    return text
      .replace(new RegExp(`([${CJK}])\\s*,\\s*`, 'g'), '$1、')
      .replace(new RegExp(`([${CJK}])\\s*\\.`, 'g'), '$1。')
      .replace(new RegExp(`([${CJK}])\\s*!`, 'g'), '$1！')
      .replace(new RegExp(`([${CJK}])\\s*\\?`, 'g'), '$1？');
  },
};
