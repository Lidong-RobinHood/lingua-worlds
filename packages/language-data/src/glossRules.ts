// Support-language tolerance for meaning-recall answers (learner check 9 Dec 2026, ADR-0062): the words a learner may
// put in front of a gloss without changing it (articles, the infinitive marker) and the inflection endings that leave
// the meaning the same ("chairs" for "chair", "Freunde" for "Freund"). Language data lives here, not in core
// (golden rule 1). A language without an entry gets no tolerance beyond case, punctuation and accents.

export interface GlossRules {
  /** Words dropped at the start of an answer and of a gloss (lower case). */
  leading: readonly string[];
  /** Endings that may be added to or dropped from the last word (lower case, letters only). */
  suffixes: readonly string[];
  /** Shortest stem an ending may attach to (shorter words must match exactly). */
  minStem: number;
}

const RULES: Readonly<Record<string, GlossRules>> = {
  en: { leading: ['to', 'the', 'a', 'an'], suffixes: ['s', 'es'], minStem: 3 },
  de: { leading: ['der', 'die', 'das', 'den', 'dem', 'des', 'ein', 'eine', 'einen', 'einem', 'einer', 'zu', 'sich'], suffixes: ['e', 'n', 'en', 'er', 'r', 'm', 's', 'es', 'nen'], minStem: 3 },
  fr: { leading: ['le', 'la', 'les', 'l', 'un', 'une', 'des', 'se', 's'], suffixes: ['s', 'x', 'e', 'es'], minStem: 3 },
  es: { leading: ['el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas'], suffixes: ['s', 'es'], minStem: 3 },
};

/** Tolerance rules of a support language (BCP-47 primary tag); undefined when none are known. */
export function glossRulesOf(lang: string | undefined): GlossRules | undefined {
  return lang ? RULES[lang.split('-')[0]!.toLowerCase()] : undefined;
}
