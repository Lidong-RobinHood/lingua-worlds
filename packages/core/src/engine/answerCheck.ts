// Generic answer checker (LANGUAGE_PACK_SPEC §3.4) parameterised by the pack's normaliser.
// Strict match → correct; folded-only match → lenient: correct with the pack's fold partial (default 'accent', tag
// ACC), strict: wrong.
import { glossRulesOf, type GlossRules } from '@lw/language-data/gloss';
import type { AnswerChecker, CheckMode, CheckResult, Expected, NormaliseResult } from '../ports/pack';
import { TYPO } from '../config/defaults';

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

/** Words of a support-language answer: NFKC, lower case, brackets and punctuation removed, accents folded. */
function meaningWords(s: string): string[] {
  return s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/\(.*?\)|（.*?）/gu, ' ')
    .replace(/[\s\p{P}\p{S}]+/gu, ' ')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .trim()
    .split(' ')
    .filter(Boolean);
}

function withoutLeading(ws: string[], rules: GlossRules | undefined): string[] {
  let k = 0;
  while (rules && k < ws.length - 1 && rules.leading.includes(ws[k]!)) k++;
  return ws.slice(k);
}

/** The last words differ at most by one of the language's endings (on a stem of at least `minStem` letters). */
function sameWord(a: string, b: string, rules: GlossRules | undefined): boolean {
  if (a === b) return true;
  if (!rules) return false;
  const [short, long] = a.length < b.length ? [a, b] : [b, a];
  return short.length >= rules.minStem && long.startsWith(short) && rules.suffixes.includes(long.slice(short.length));
}

function sameMeaning(answer: string[], alt: string[], rules: GlossRules | undefined): boolean {
  if (!answer.length || answer.length !== alt.length) return false;
  for (let k = 0; k < answer.length - 1; k++) if (answer[k] !== alt[k]) return false;
  return sameWord(answer[answer.length - 1]!, alt[alt.length - 1]!, rules);
}

/**
 * Meaning recall (R facet, learner check 9 Dec 2026, ADR-0063): the WHOLE answer must be one of the listed meanings —
 * up to case, punctuation, accents, the support language's leading articles and one inflection ending on the last
 * word (language-data `glossRules`). Several alternatives may be given at once ("house / home"); each must be listed.
 * An answer that merely contains a listed word ("not green at all") is a miss (honest mastery, golden rule 6).
 */
export function checkMeaning(response: string, alternatives: readonly string[], lang?: string): CheckResult {
  const rules = glossRulesOf(lang);
  const parts = response
    .split(/[,;/、，；]/u)
    .map((p) => withoutLeading(meaningWords(p), rules))
    .filter((p) => p.length > 0);
  if (!parts.length) return { correct: false, partial: null, errorTags: [] };
  const alts = alternatives.map((a) => ({ a, ws: withoutLeading(meaningWords(a), rules) })).filter((x) => x.ws.length > 0);
  let first: string | undefined;
  for (const p of parts) {
    const hit = alts.find((x) => sameMeaning(p, x.ws, rules));
    if (!hit) return { correct: false, partial: null, errorTags: [] };
    first ??= hit.a;
  }
  return { correct: true, partial: null, ...(first !== undefined ? { acceptedAs: first } : {}), errorTags: [] };
}

/** Optimal string alignment distance (insert, delete, substitute, swap neighbours) on code points, capped at `max + 1`. */
export function slipDistance(a: string, b: string, max: number): number {
  const x = [...a];
  const y = [...b];
  if (Math.abs(x.length - y.length) > max) return max + 1;
  const d: number[][] = Array.from({ length: x.length + 1 }, (_, i) => Array.from({ length: y.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= x.length; i++) {
    let rowMin = Infinity;
    for (let j = 1; j <= y.length; j++) {
      const cost = x[i - 1] === y[j - 1] ? 0 : 1;
      let v = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1, d[i - 1]![j - 1]! + cost);
      if (i > 1 && j > 1 && x[i - 1] === y[j - 2] && x[i - 2] === y[j - 1]) v = Math.min(v, d[i - 2]![j - 2]! + 1);
      d[i]![j] = v;
      rowMin = Math.min(rowMin, v);
    }
    if (rowMin > max) return max + 1;
  }
  return d[x.length]![y.length]!;
}

/**
 * ADR-0070: the accepted form a typed answer misses by a small slip (`TYPO`), or undefined. Compared after the pack
 * normaliser, accents folded. Not forgiven when a word that differs from the form is itself a word the pack knows
 * (`isKnown`, e.g. the pack glossary): a wrong ending or another real word is a mistake, not a typo.
 */
export function typoMatch(answer: string, forms: readonly string[], normalise: (s: string) => NormaliseResult, isKnown?: (word: string) => boolean, cfg: { minLen: number; maxEdits: number } = TYPO): string | undefined {
  const a = normalise(answer).folded;
  if (!a) return undefined;
  for (const f of forms) {
    const nf = normalise(f).folded;
    if ([...nf].length < cfg.minLen || a === nf) continue;
    if (slipDistance(a, nf, cfg.maxEdits) > cfg.maxEdits) continue;
    if (isKnown) {
      const typed = answer.trim().split(/\s+/);
      const want = f.trim().split(/\s+/);
      const differing = typed.length === want.length ? typed.filter((w, k) => normalise(w).folded !== normalise(want[k]!).folded) : typed;
      if (differing.some((w) => isKnown(w))) continue;
    }
    return f;
  }
  return undefined;
}
