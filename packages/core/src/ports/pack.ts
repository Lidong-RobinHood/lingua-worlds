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

import type { CoreErrorGroup, FewShot, Persona, RegisterLevel } from '../prompts/shared';
import type { SpeechData } from '../ai/SpeechGrading';

/** §3.14 writing task card (UI_SPEC §3.7): situation + register target; `modelAnswer` feeds the offline path. */
export interface WritingTaskDef {
  id: string;
  /** Task prompt in the target language. */
  prompt: string;
  /** Situation line (target language), also sent to the writing prompt. */
  situation: string;
  register: RegisterLevel;
  targetUnitIds: string[];
  modelAnswer: string;
  /** Short help per support language (optional). */
  help?: Record<string, string>;
}
/** §3.14 / PROMPTS §3 scenario card ("cartes du jour"): persona + situation + goal. */
export interface ScenarioDef {
  id: string;
  personaId: string;
  /** Card title in the target language. */
  title: string;
  situation: string;
  goal: string;
  targetUnitIds: string[];
  help?: Record<string, string>;
}
/** LANGUAGE_PACK_SPEC §3.14 AI profile (persona records inline instead of `personaIds`). */
export interface AiProfile {
  tutorNotes: Record<string, string>;
  registerDefault: string;
  forbiddenProduction: string[];
  varietyRule: string;
  personas: Persona[];
  scenarios: ScenarioDef[];
  writingTasks: WritingTaskDef[];
  correctionExamples: FewShot[];
}
/** LANGUAGE_PACK_SPEC §3.12 error taxonomy: every pack tag maps to a core group. */
export interface ErrorTaxonomy {
  tags: Record<string, { group: CoreErrorGroup; label: Record<string, string> }>;
}

export interface LanguagePack {
  manifest: PackManifestLite;
  /** §3.9 (optional until every pack declares it). */
  input?: InputMethod;
  text: { typography: Typography; normalise(input: string): NormaliseResult };
  check: AnswerChecker;
  /** LANGUAGE_PACK_SPEC §3 MemoryAids (subset): the pack's hook pool for the §14 rescue sheet. */
  aids?: { mnemonicPool: PoolHook[] };
  /** §3.14 (M5; optional until every pack declares it). */
  ai?: AiProfile;
  /** §3.12 (M5; optional until every pack declares it). */
  errors?: ErrorTaxonomy;
  /** §3.4 transcript-sensitive list for STT grading (empty until the owner checked it). */
  speech?: SpeechData & { note: string };
}
