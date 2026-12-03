// LANGUAGE_PACK_SPEC §3.3 (fr minimal normaliser, M1) and §3.6 typography (frTypo; display only).
import type { NormaliseResult } from '@lw/core';

export function normalise(input: string): NormaliseResult {
  const strict = input
    .normalize('NFC')
    .toLowerCase()
    .replace(/['`´ʼ‘]/g, '’')
    .replace(/[\s\u00A0\u202F]+([;:!?])/g, '$1')
    .replace(/[\s\u00A0\u202F]+/g, ' ')
    .trim()
    .replace(/[.!?…]+$/u, '')
    .trim();
  const folded = strict.normalize('NFD').replace(/\p{M}/gu, '').replace(/œ/g, 'oe').replace(/æ/g, 'ae');
  return { strict, folded };
}

/** frTypo: U+202F before ; ! ?, U+00A0 before : and inside « », typographic apostrophe. */
export function frTypo(text: string): string {
  return text
    .replace(/'/g, '’')
    .replace(/[ \u00A0\u202F]*([;!?])/g, '\u202F$1')
    .replace(/[ \u00A0\u202F]*:/g, '\u00A0:')
    .replace(/«[ \u00A0\u202F]*/g, '«\u00A0')
    .replace(/[ \u00A0\u202F]*»/g, '\u00A0»');
}
export const typography = { display: frTypo };
