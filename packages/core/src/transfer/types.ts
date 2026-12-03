// ALGORITHMS §23 transfer engine types (ADR-0022); TransferMap = LANGUAGE_PACK_SPEC §8.2.
// Pure data: no language literals. Typology comes from `@lw/language-data` (LANGUAGE_PACK_SPEC §8.1).
import type { Typology } from '@lw/language-data';
import type { FacetCode, KnownLevel, Skill } from '../model/enums';

export type { Typology };

export type ScriptTransfer = 'meaning' | 'form' | 'reading';
export type ClusterEffectKind = 'skip' | 'accelerate' | 'contrast' | 'warn';
export type InterferenceLevel = 'none' | 'medium' | 'high';
export type ScriptTrack = 'skip' | 'full' | 'meaningKnown';
export type ExplanationType = 'gloss' | 'grammar' | 'pronunciation' | 'falseFriend' | 'culture' | 'register' | 'scriptNote';
export const EXPLANATION_TYPES: readonly ExplanationType[] = ['gloss', 'grammar', 'pronunciation', 'falseFriend', 'culture', 'register', 'scriptNote'];

/** LANGUAGE_PACK_SPEC §8.2. A typology default map (§23.1) has the same shape with `quality: 'typology'`. */
export interface TransferMap {
  sourceLang: string;
  targetLang: string;
  version: string;
  quality: 'curated' | 'typology';
  reviewState?: 'draft' | 'auto-verified' | 'approved';
  /** Overrides the typology-derived interference watch when set. */
  interference?: InterferenceLevel;
  cognates: { unitId: string; sourceForm: string; confidence: number; pattern?: string; note?: string }[];
  cognatePatterns?: { pattern: string; example: [string, string]; reliability: number }[];
  falseFriends: { unitId: string; sourceForm: string; sourceMeaning: string; targetMeaning: string; severity: 'high' | 'medium' }[];
  sharedScript?: {
    targetScript: string;
    sourceScript: string;
    transfers: ScriptTransfer[];
    exceptions: { unitId: string; kind: 'meaningDiffers' | 'formDiffers' | 'notInSource' }[];
  };
  grammar: { clusterId: string; unitIds?: string[]; effect: ClusterEffectKind; sourceStructure: string; note: Record<string, string> }[];
  tips: { unitId: string; text: Record<string, string>; kind: 'helps' | 'interferes' | 'neutral' }[];
  phonology: { pronUnitId?: string; sound: string; difficulty: 'easy' | 'hard' | 'interference'; helper?: string; note: Record<string, string> }[];
  supportRecommendation: Partial<Record<ExplanationType, 'source' | 'avoid'>>;
  sources: string[];
}

/** Typology features a pack can tie to a "foundation" cluster for the typology default map (§23.1). */
export type StructuralFeature = 'wordOrder' | 'articles' | 'gender' | 'honorifics' | 'caseMarking' | 'proDrop' | 'morphology';
export type ProsodyFeature = Typology['prosody'][number];

/** What the engine needs from the target pack (manifest + curriculum), LANGUAGE_PACK_SPEC §2, §8. */
export interface TransferTarget {
  typology: Typology;
  /** pack version (part of `inputsHash`). */
  version: string;
  /** pronunciation unit ids of the pack. */
  pronUnits: readonly string[];
  /** cluster ids in probing order (manifest `placementOrder`). */
  placementOrder: readonly string[];
  hoursByCategory: Record<1 | 2 | 3 | 4 | 5, { label: string; from: number; to: number }[]>;
  hoursSource: string;
  /** gloss/explanation languages of the pack (§23.4: the chosen language must be covered). */
  supportLanguages: readonly string[];
  /** number of lexical units in the pack (denominator of the cognate coverage share, §23.2 step 9). */
  lexemeCount: number;
  /** For `defaultMapFromTypology`: the cluster that teaches each structural feature, and the pron unit per prosody feature. */
  featureClusters?: Partial<Record<StructuralFeature, string>>;
  prosodyPronUnits?: Partial<Record<ProsodyFeature, string>>;
  /** Skills whose cluster cells placement probes (default `MINI_PLACEMENT.skills`). */
  probeSkills?: readonly Skill[];
}

export interface TransferSource {
  lang: string;
  level: KnownLevel;
  weight: number;
  distance: number;
  quality: 'curated' | 'typology';
  map: TransferMap;
  typology?: Typology;
}

export interface ClusterEffect {
  effect: ClusterEffectKind;
  fromLang: string;
  /** property-level effect (map entry `unitIds`); absent = whole cluster. */
  unitIds?: string[];
}

export interface TransferNote {
  fromLang: string;
  kind: 'cognate' | 'falseFriend' | 'grammar' | 'tip';
  /** text per support language (from the map's tip / grammar note / cognate note); may be empty: the UI then renders a template from the fields below. */
  text: Record<string, string>;
  sourceForm?: string;
  sourceMeaning?: string;
  targetMeaning?: string;
}

/** ALGORITHMS §23.2 (fields marked "ext." are additive extensions needed by §23.4/§23.5). */
export interface TransferProfile {
  sources: { lang: string; weight: number; distance: number; quality: 'curated' | 'typology' }[];
  scriptTracks: Record<string, ScriptTrack>;
  cognateFastTrack: { unitId: string; fromLang: string; confidence: number }[];
  falseFriends: { unitId: string; fromLang: string; severity: 'high' | 'medium' }[];
  grammarOrdering: 'contrastiveFirst' | 'foundationsFirst' | 'mixed';
  clusterEffects: Record<string, ClusterEffect>;
  /** weight > 1 emphasise, < 1 de-emphasise (never 0). ext.: `helperLang` = a source in which the sound is easy (§23.4 pronunciation). */
  pronunciationTargets: { unitId: string; weight: number; reason: string; helperLang?: string }[];
  supportPolicy: Record<ExplanationType, string[]>;
  expectedHours: { category: 1 | 2 | 3 | 4 | 5; perMilestone: { label: string; from: number; to: number }[]; source: string };
  interferenceWatch: Record<string, InterferenceLevel>;
  intakeMultiplier: number;
  thetaBoost: Partial<Record<Skill, number>>;
  probeOrder: string[];
  notes: Record<string, TransferNote>;
  computedAt: number;
  inputsHash: string;
}

/** §23.3 prior operations. A plan is pure data; the composition root applies it through repositories. No op writes mastery. */
export type PriorOp =
  | { op: 'scriptTrack'; script: string; track: ScriptTrack }
  | { op: 'knowledge'; unitId: string; aspect: 'reading' | 'reading-meaning'; k: number; source: 'transfer'; confidence: 'low'; fromLang?: string }
  | {
      op: 'seedCard';
      unitId: string;
      facet: Extract<FacetCode, 'R'>;
      state: 2;
      stability: number;
      difficulty: number;
      due: number;
      seededBy: 'transfer';
      taskVariant: 'quickCheck';
      fromLang: string;
    }
  | { op: 'clusterPrior'; clusterId: string; unitIds?: string[]; k: number; source: 'transfer'; confidence: 'low'; fromLang: string }
  | { op: 'contrastCard'; clusterId?: string; unitIds?: string[]; fromLang: string }
  | { op: 'thetaBoost'; cellKey: string; delta: number }
  | {
      op: 'interferenceItem';
      unitId: string;
      fromLang: string;
      severity: 'high' | 'medium';
      frontierWeight: number;
      auditWeight: number;
      extraHeldOutProbe: true;
      contrastCard: true;
    };
