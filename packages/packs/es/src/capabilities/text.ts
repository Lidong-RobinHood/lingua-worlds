// LANGUAGE_PACK_SPEC §3.3 (es minimal normaliser, M1) and §3.6 typography (esTypo; display only; not frTypo).
import type { NormaliseResult } from '@lw/core';

export function normalise(input: string): NormaliseResult {
  const strict = input
    .normalize('NFC')
    .toLowerCase()
    .replace(/[¿¡]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[\s.!?…]+$/u, '') // spaces between trailing marks too (". !"), so a second pass changes nothing
    .trim();
  return { strict, folded: strict.normalize('NFD').replace(/\p{M}/gu, '') };
}

/** esTypo: ¿…? and ¡…! without inner spaces, no space before ? !, « » quotes, dialogue dash. */
export function esTypo(text: string): string {
  return text
    .replace(/([¿¡])\s+/g, '$1')
    .replace(/\s+([?!])/g, '$1')
    .replace(/"([^"]*)"/g, '«$1»')
    // dialogue dash: "- " or a hyphen before a capital, ¿ ¡ or a quote — never a suffix such as "-ción" (learner check S3)
    .replace(/^\s*-(?:\s+|(?=[\p{Lu}¿¡«"]))/gmu, '—');
}
export const typography = { display: esTypo };
