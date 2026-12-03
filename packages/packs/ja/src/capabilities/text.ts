// LANGUAGE_PACK_SPEC §3.3 (ja minimal normaliser, M1) and §3.6 typography.
import type { NormaliseResult } from '@lw/core';

const kataToHira = (s: string) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));

export function normalise(input: string): NormaliseResult {
  const strict = input
    .normalize('NFKC')
    .replace(/\s+/g, '')
    .replace(/[。．.！!？?、,]+$/u, '');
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
