// ARCHITECTURE §6: the engine-facing view of a curriculum record, produced by fromCurriculum.ts.
import type { FacetCode, RegisterValue, Skill } from './enums';

export type UnitKind =
  | 'lexeme'
  | 'chunk'
  | 'grammar'
  | 'script'
  | 'pron'
  | 'variant'
  | 'culture'
  | 'pragmatics'
  | 'proverb'
  | 'errorCloze'
  | 'mined';

export type RegisterFlag =
  | 'written'
  | 'spoken'
  | 'literary'
  | 'business'
  | 'youth'
  | 'regional'
  | 'gender_coded'
  | 'age_coded'
  | 'online_only'
  | 'dated';

export interface ContextRef {
  id: string;
  heldOut: boolean;
  register?: RegisterValue;
}

export type UnitTier = 'tracked' | 'receptive';

export interface UnitRef {
  id: string;
  lang: string;
  kind: UnitKind;
  difficulty: number; // 0–100
  prereqs: string[];
  spiralOf?: string;
  clusterId?: string;
  skills: Skill[];
  skillOffsets?: Partial<Record<FacetCode, number>>;
  register?: RegisterValue;
  registerFlags?: RegisterFlag[];
  variantGroupId?: string;
  contexts: ContextRef[];
  lemmaKey?: string;
  culture3P?: ('P1' | 'P2' | 'P3')[];
  recognitionOnly?: boolean;
  hard?: boolean;
  /** Lexemes: tracked tier (productive facets). */
  active?: boolean;
  tier?: UnitTier;
  sliceId?: string;
  /** Position in the release slice (M1: curriculum order for new units). */
  order?: number;
}
