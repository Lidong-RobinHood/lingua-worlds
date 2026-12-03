// Generic answer checker (LANGUAGE_PACK_SPEC §3.4) parameterised by the pack's normaliser.
// Strict match → correct; folded-only match → lenient: correct with the pack's fold partial (default 'accent', tag
// ACC), strict: wrong.
import type { AnswerChecker, CheckMode, CheckResult, Expected, NormaliseResult } from '../ports/pack';

export function makeChecker(normalise: (s: string) => NormaliseResult, fold: { partial: 'accent' | 'minor'; tag: string } = { partial: 'accent', tag: 'ACC' }): AnswerChecker {
  return {
    check(answer: string, expected: Expected, opts: { mode: CheckMode }): CheckResult {
      const a = normalise(answer);
      if (!a.strict) return { correct: false, partial: null, errorTags: [] };
      for (const f of expected.forms) if (normalise(f).strict === a.strict) return { correct: true, partial: null, acceptedAs: f, errorTags: [] };
      for (const f of expected.forms)
        if (normalise(f).folded === a.folded)
          return { correct: opts.mode === 'lenient', partial: fold.partial, acceptedAs: f, errorTags: [fold.tag] };
      return { correct: false, partial: null, errorTags: [] };
    },
  };
}

/** Support-language gloss alternatives ("company, business; firm" → ["company", "business", "firm"]). */
export function glossAlternatives(gloss: string): string[] {
  return gloss
    .split(/[;,/、，；]/)
    .map((g) => g.replace(/\(.*?\)|（.*?）/g, '').trim().replace(/^(to|the|a|an)\s+/i, '').trim())
    .filter(Boolean);
}

/** Generic support-language normaliser for meaning-recall answers (R facet). */
export function normaliseGloss(s: string): NormaliseResult {
  const strict = s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/\(.*?\)/g, '')
    .replace(/^(to|the|a|an)\s+/, '')
    .replace(/[\s\p{P}]+/gu, ' ')
    .trim();
  return { strict, folded: strict.normalize('NFD').replace(/\p{M}/gu, '') };
}
