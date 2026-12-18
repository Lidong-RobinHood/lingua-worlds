// DATA_MODEL §1 shared enums.
export type FacetCode = 'R' | 'L' | 'S' | 'W' | 'D' | 'V' | 'A' | 'C' | 'P' | 'H';
export const FACETS: readonly FacetCode[] = ['R', 'L', 'S', 'W', 'D', 'V', 'A', 'C', 'P', 'H'];

export type CardStatus = 'locked' | 'ready' | 'active' | 'suspended' | 'parked' | 'orphaned';
export type FsrsState = 0 | 1 | 2 | 3; // New, Learning, Review, Relearning
export type Rating = 1 | 2 | 3 | 4; // Again, Hard, Good, Easy
export type Profile = 'grow' | 'maintain' | 'pause';
export type RegisterValue = 'formal' | 'neutral' | 'casual' | 'slang' | 'vulgar';
export type PickerContext = 'transit-audio' | 'transit-screen' | 'walk' | 'gym' | 'home' | 'desk' | 'car';
export type Mode = 'screen' | 'audio';
export type PackRole = 'study' | 'trial';
export type EvidenceKind =
  | 'review'
  | 'self_report'
  | 'exposure'
  | 'probe'
  | 'pretest'
  | 'challenge'
  | 'audit'
  | 'why'
  | 'transfer'
  | 'mock'
  | 'manual'
  /** ADR-0061 grammar quiz answer: Hard / Again at weight 0.5, never mastery-eligible, never starts needs-refresh. */
  | 'quiz'
  | 'void';
/** `pieces` (ADR-0047): the answer built by tapping pieces into order — an easier step, never mastery-eligible. */
export type TaskFormat = 'choice' | 'typedShort' | 'typedSentence' | 'spoken' | 'pieces';
export type SpokenRoute = 'stt' | 'typedConfirm' | 'selfCompare';
export type Confidence = 'sure' | 'unsure';
export type BacklogLevel = 'ok' | 'mild' | 'severe';

/** CEFR Companion Volume skills (curriculum schema `Skill`). */
export type Skill =
  | 'listening'
  | 'reading'
  | 'spoken_interaction'
  | 'spoken_production'
  | 'written_interaction'
  | 'written_production'
  | 'mediation'
  | 'online_interaction';

export type KnownLevel = 'native' | 'C2' | 'C1' | 'B2' | 'B1' | 'A2' | 'A1';
