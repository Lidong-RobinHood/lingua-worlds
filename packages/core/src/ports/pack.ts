// LANGUAGE_PACK_SPEC §3: the language-pack port (M1 subset). Later milestones add morphology, reading aids, …
import type { FacetCode, RegisterValue } from '../model/enums';

/** LANGUAGE_PACK_SPEC §3 MemoryAids.mnemonicPool entry. */
export interface PoolHook {
  unitId: string;
  type: 'keyword' | 'component' | 'chant' | 'image';
  text: Record<string, string>;
  status: 'suggested';
}

export type CheckMode = 'strict' | 'lenient';
export type Partial3 = null | 'register' | 'accent' | 'minor';

export interface NormaliseResult {
  /** Comparison key in strict mode. */
  strict: string;
  /** Comparison key with accents/variants folded (lenient mode). */
  folded: string;
}

export interface Expected {
  forms: string[];
  unitId: string;
  facet: FacetCode;
  register?: RegisterValue;
  allowKana?: boolean;
}
export interface CheckResult {
  correct: boolean;
  partial: Partial3;
  acceptedAs?: string;
  errorTags: string[];
}
export interface AnswerChecker {
  check(answer: string, expected: Expected, opts: { mode: CheckMode }): CheckResult;
}

export interface Typography {
  /** Display only; never applied to stored data (LANGUAGE_PACK_SPEC §3.6). */
  display(text: string): string;
}

import type { FrontierParams } from '../engine/LearnerModel';

export interface PackManifestLite {
  id: string;
  lang: string;
  bcp47: string;
  displayName: Record<string, string>;
  tier: 'full' | 'pilot';
  supportLanguages: string[];
  lexemeEntry: 'read' | 'listen';
  releaseSlices: { id: string; milestone: string }[];
  /**
   * Self-rated level choices (LANGUAGE_PACK_SPEC §3.18 ExamMapping subset): label, official CEFR range and the seed
   * `d0` on the shared continuity scale (ALGORITHMS §6.5 table).
   */
  levels: { label: string; cefrApprox: string; d0: number }[];
  /** The levels' framework tests reception only (e.g. JLPT): productive seeds −10 (§6.5). */
  levelsReceptionOnly: boolean;
  /** Curriculum manifest `frontier` + `skillOffsets` (+ overrides), ALGORITHMS §6. */
  frontier: FrontierParams;
  /** Pack copy shown by generic screens (UI_SPEC §3.3, §11). */
  copy: { almost: string };
}

/** LANGUAGE_PACK_SPEC §3.9 input method. */
export interface InputMethod {
  /** Inputs must ignore Enter while composing (IME languages). */
  ime: boolean;
  /** Characters offered under typed answers (tap inserts at the cursor). */
  accentBar?: string[];
  handwriting: 'none' | 'optional';
  inputAttrs: { lang: string; autocapitalize: 'off'; autocorrect: 'off'; spellcheck: false };
}

export interface LanguagePack {
  manifest: PackManifestLite;
  /** §3.9 (optional until every pack declares it). */
  input?: InputMethod;
  text: { typography: Typography; normalise(input: string): NormaliseResult };
  check: AnswerChecker;
  /** LANGUAGE_PACK_SPEC §3 MemoryAids (subset): the pack's hook pool for the §14 rescue sheet. */
  aids?: { mnemonicPool: PoolHook[] };
}
