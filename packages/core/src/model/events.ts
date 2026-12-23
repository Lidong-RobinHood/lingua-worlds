// DATA_MODEL §4: the append-only review-log event.
import type { Confidence, EvidenceKind, FacetCode, Mode, PickerContext, Rating, RegisterValue, SpokenRoute, TaskFormat } from './enums';
import type { CardSnapshot } from './rows';

export interface ReviewEvent {
  id: string; // UUIDv7
  profileId: string;
  lang: string;
  ts: number;
  dayKey: string;
  sessionId?: string;
  deviceId: string;
  kind: EvidenceKind;
  /** ADR-0108: the answer was given in Revise. A unit whose only events have this origin does not open cities; without a
   * card and without a rating it is practice only (no unit state). Absent on every other (and every older) event. */
  origin?: 'revise';
  unitId: string;
  facet: FacetCode;
  // what was shown
  taskType: string;
  contextId?: string;
  register?: RegisterValue;
  heldOut?: boolean;
  mode: Mode;
  pickerContext?: PickerContext;
  taskFormat?: TaskFormat;
  spokenRoute?: SpokenRoute;
  reorderTask?: boolean;
  nearest?: boolean;
  cueLang?: string;
  cueMode?: 'text' | 'paraphrase' | 'audio' | 'picture';
  // what the learner did
  response?: { text?: string; choiceId?: string; audioRef?: string; selfReport?: 'knew' | 'again' | 'unsure' | 'skip' };
  correct?: boolean;
  partial?: 'register' | 'accent' | 'minor' | null;
  confidence?: Confidence;
  rtMs?: number;
  hintsUsed?: number;
  replays?: number;
  overridden?: boolean;
  errorTags?: string[];
  // what the engine concluded
  rating?: Rating;
  evidenceWeight: number;
  masteryEligible: boolean;
  track?: 'unit' | 'spoken';
  misconception?: boolean;
  challengeId?: string;
  fsrsBefore?: CardSnapshot;
  fsrsAfter?: CardSnapshot;
  retrievabilityAtReview?: number;
  schedulerVersion: string;
  desiredRetention?: number;
  // links
  voidsEventId?: string;
  why?: { prompt: string; answer: string; verdict: 'ok' | 'partial' | 'wrong' | 'self' };
  transferSource?: 'heldOut' | 'conversation' | 'writing' | 'sentence';
  providerIds?: string[];
}
