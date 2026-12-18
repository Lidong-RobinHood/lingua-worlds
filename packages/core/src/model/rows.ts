// DATA_MODEL §2–§3 row types: the single source for Dexie and the backup schemas.
import type {
  CardStatus,
  FacetCode,
  FsrsState,
  KnownLevel,
  Mode,
  PackRole,
  PickerContext,
  Profile,
} from './enums';

export interface KnownLanguage {
  lang: string;
  level: KnownLevel;
  scripts?: string[];
  skills?: Partial<Record<'reading' | 'listening' | 'speaking' | 'writing', 'native' | 'strong' | 'medium' | 'weak'>>;
  source: 'self' | 'pack';
  acquisition: 'native' | 'learned';
  lastActiveAt?: number;
}
export interface LanguageBackground {
  languages: KnownLanguage[];
}

interface Mutable {
  updatedAt: number;
  deletedAt?: number;
}

// ---------------------------------------------------------------- core DB
export interface MetaRow {
  key: 'deviceId' | 'schemaVersion' | 'firstRunAt' | 'persistGranted' | 'lastBackupAt' | 'activeProfileId';
  value: unknown;
}

export interface ProfileRow extends Mutable {
  id: string;
  displayName: string;
  repertoire: LanguageBackground;
  /** @deprecated ADR-0059: profiles written before core DB v2 only; the migration folds it into `uiLang`. Never read. */
  supportLangs?: string[];
  /** ADR-0059: the app language — the ONE language of everything that is not the target language. */
  uiLang: string;
  goals: string[];
  contexts: PickerContext[];
  defaultMinutes: number;
  createdAt: number;
}

export interface ProfileLangRow extends Mutable {
  profileId: string;
  lang: string;
  enabled: boolean;
  role: PackRole;
  profile: Profile;
  selfRatedLevel?: string;
  lexemeEntry: 'read' | 'listen';
  targetD: number;
  targetLabel?: string;
  deadline?: number;
  weeklyMinutesTarget: number;
  strandTargets: { input: number; output: number; language: number; fluency: number };
  immersionDial: 1 | 2 | 3 | 4;
  slang: 'off' | 'recognition' | 'on';
  furigana: 'always' | 'tap' | 'never' | 'auto-known';
  accentStrictness: 'strict' | 'lenient';
  worldTheme: string;
  mascotId: string;
  calendarRegion?: string;
  contrastModules: string[];
  transferProfile?: unknown; // ALGORITHMS §23 (M4)
  placement: 'none' | 'running' | 'done';
  startedAt: number;
}

export interface SettingRow {
  profileId: string;
  key: string;
  value: unknown;
  updatedAt: number;
}

export interface BlockSummary {
  id: string;
  kind: string;
  lang?: string;
  minutes: number;
  items: number;
}

export type FloorSlot = 'voiceFirst' | 'scene' | 'natural' | 'culture' | 'output';
export interface FloorReport {
  slots: Partial<Record<FloorSlot, string>>;
  voiceFirst: 'audio' | 'text-fallback';
  naturalSource: 'tts' | 'human' | 'pd-recording' | 'text';
  output: 'verified' | 'prompted';
  /** ADR-0084: the learner tapped "Can't listen now" on this plan item; the rest of the lesson ran sound-off. */
  soundOffAt?: string;
  /** ADR-0084: the learner tapped "Can't speak now" on this plan item; no speaking step after it. */
  speakingOffAt?: string;
}

export interface SessionRow {
  id: string;
  profileId: string;
  dayKey: string;
  startedAt: number;
  endedAt?: number;
  plannedMinutes: number;
  actualMinutes: number;
  context: PickerContext;
  mode: Mode;
  langs: string[];
  explicitLang?: string;
  soundOff: boolean;
  blocks: BlockSummary[];
  floor?: FloorReport; // enforced from M2a
  explanation: string[];
  completed: boolean;
  endedEarly: boolean;
  engineParamsVersion?: number;
}

export interface RequestLogRow {
  seq?: number;
  ts: number;
  providerId?: string;
  purpose: string;
  origin: string;
  method: string;
  bytesOut: number;
  status: number | 'error';
}

export interface AppErrorRow {
  seq?: number;
  ts: number;
  where: string;
  message: string;
  stack?: string;
}

export interface BackupMetaRow {
  id: string;
  ts: number;
  kind: 'file' | 'gist';
  bytes: number;
  includedSecrets: boolean;
}

export interface SecretRow {
  profileId: string;
  providerId: string;
  ciphertext: ArrayBuffer;
  iv: Uint8Array;
  keyRef: 'device' | 'passphrase';
  salt?: Uint8Array;
  createdAt: number;
}

export interface PackInstalledRow {
  lang: string;
  shardId: string;
  version: string;
  contentHash: string;
  bytes: number;
  installedAt: number;
}

// ---------------------------------------------------------------- language DBs
export interface CardRow {
  profileId: string;
  unitId: string;
  facet: FacetCode;
  status: CardStatus;
  state: FsrsState;
  due: number;
  stability: number;
  difficulty: number;
  elapsedDays: number;
  scheduledDays: number;
  reps: number;
  lapses: number;
  learningSteps: number;
  lastReview?: number;
  introducedAt?: number;
  unlockedAt?: number;
  buriedUntilDay?: string;
  parkedUntil?: number;
  seededBy?: 'probe' | 'placement' | 'transfer' | 'challenge';
  probationUntil?: number;
  schedulerVersion: string;
  paramsGroup: string;
  lapseRescueOffered: number;
  updatedAt: number;
}

export interface CardSnapshot {
  state: FsrsState;
  due: number;
  stability: number;
  difficulty: number;
  reps: number;
  lapses: number;
}

export type ErrorCategory = 'OR' | 'PU' | 'GR' | 'LX' | 'RG' | 'CD' | 'PR' | 'TK' | 'SP' | 'ACC' | 'INT';
/** DATA_MODEL §3.2 errorBank (lang-<id>); ALGORITHMS §13, §26.4. */
export interface ErrorBankRow {
  id: string;
  profileId: string;
  category: ErrorCategory;
  tag: string;
  unitId?: string;
  source: 'writing' | 'conversation' | 'review' | 'dictation' | 'speaking';
  original: string;
  corrected: string;
  explanation: string;
  errorClozeUnitId?: string;
  occurrences: number;
  firstSeen: number;
  lastSeen: number;
  updatedAt: number;
}

/**
 * DATA_MODEL §3.2 mastery (lang-<id>): the cached §8 fold of one facet plus the §17 audit counters. The fold is
 * reproducible from the review log; the audit counters are stored here (AuditService.onAuditEvent).
 */
export interface MasteryRow {
  profileId: string;
  unitId: string;
  facet: FacetCode;
  track: 'unit' | 'spoken';
  recalls: { eventId: string; ts: number; contextId?: string }[];
  transferEventId?: string;
  masteredAt?: number;
  needsRefreshSince?: number;
  refreshedAt?: number;
  revokedAt?: number;
  usedHeldOutIds: string[];
  lastAuditAt?: number;
  auditPasses: number;
  auditFails: number;
  updatedAt: number;
}

/** DATA_MODEL §3.2 knowledge (lang-<id>): K per unit and skill from probes, challenges and priors (§6.4, §26). */
export interface KnowledgeRow {
  profileId: string;
  unitId: string;
  skill: string;
  K: number;
  source: 'fsrs' | 'probe' | 'inferred' | 'manual' | 'transfer';
  inferred: 0 | 1;
  confidence: 'normal' | 'low';
  updatedAt: number;
}

/** DATA_MODEL §3.2 challenges (lang-<id>): one row per jump-ahead challenge or "I know this" (§26.2; cooldown per scope). */
export interface ChallengeRow {
  id: string;
  profileId: string;
  scopeKey: string;
  ts: number;
  itemIds: string[];
  score: number;
  passed: boolean;
  probationUntil?: number;
}

/** DATA_MODEL §3.2 captures (lang-<id>): one-tap capture inbox (the §11 close block writes `manual` rows). */
export interface CaptureRow {
  id: string;
  profileId: string;
  ts: number;
  text: string;
  lemmaKey?: string;
  source: 'reader' | 'watch' | 'conversation' | 'episode' | 'manual';
  sourceRef?: string;
  note?: string;
  status: 'inbox' | 'added' | 'dismissed';
}

export interface ContextSeenRow {
  profileId: string;
  unitId: string;
  contextId: string;
  facet: FacetCode;
  lastShownAt: number;
  count: number;
  lastResult: 'ok' | 'fail';
}

/** DATA_MODEL §3.2 mnemonics (lang-<id>); ALGORITHMS §14. */
export interface MnemonicRow {
  id: string;
  profileId: string;
  unitId: string;
  type: 'keyword' | 'component' | 'personal' | 'own' | 'chant' | 'palace' | 'image';
  text: string;
  status: 'mine' | 'suggested' | 'accepted' | 'retired';
  source: 'pack' | 'llm' | 'user';
  hiddenBehindHint: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface HiddenItemRow {
  id: string;
  profileId: string;
  ts: number;
  targetType: 'sentence' | 'capsule' | 'hook' | 'audio' | 'gloss';
  targetId: string;
}

/** c_units row: content, replaced on pack upgrade. */
export interface ContentUnitRow {
  id: string;
  kind: string;
  difficulty: number;
  clusterId?: string;
  variantGroupId?: string;
  lemmaKey?: string;
  register?: string;
  json: unknown;
}

/** c_contexts row (DATA_MODEL §3.1). */
export interface ContentContextRow {
  id: string;
  unitIds: string[];
  heldOutFor?: string[];
  text: string;
  register: string;
  situation: string;
  medium: 'speech' | 'chat' | 'email' | 'story' | 'news';
  heldOut: boolean;
  audio?: { clipHash: string; durMs: number; naturalClipHash?: string };
  gloss: Record<string, string>;
  review: 'approved' | 'unreviewed';
  json: unknown;
}

// ---------------------------------------------------------------- M5 (DATA_MODEL §3.2): writings, conversations, user units, captures
export interface WritingRow {
  id: string;
  profileId: string;
  ts: number;
  taskId: string;
  text: string;
  situation: string;
  /** PROMPTS §2 output (as shown); absent on the offline self-review path. */
  feedback?: unknown;
  ladderStep: 0 | 1 | 2 | 3;
  revisions: { text: string; ts: number }[];
  providerIds: string[];
}
export interface ConversationRow {
  id: string;
  profileId: string;
  ts: number;
  personaId: string;
  scenarioId: string;
  transcript: { role: 'learner' | 'persona'; text: string; ts: number; dictated?: boolean }[];
  registerReport?: unknown;
  corrections?: unknown[];
  providerIds: string[];
}
export interface UserUnitRow {
  id: string;
  profileId: string;
  kind: 'errorCloze' | 'mined' | 'captured';
  lemmaKey?: string;
  json: unknown;
  createdAt: number;
  updatedAt: number;
}
export interface CaptureRow {
  id: string;
  profileId: string;
  ts: number;
  text: string;
  lemmaKey?: string;
  source: 'reader' | 'watch' | 'conversation' | 'episode' | 'manual';
  sourceRef?: string;
  note?: string;
  /** M3: the sentence the word was captured from (becomes the user unit's first context, UI_SPEC §3.10). */
  context?: string;
  status: 'inbox' | 'added' | 'dismissed';
}

/** DATA_MODEL §3.2 plateauState (lang-<id>): one row per (profile, skill); ALGORITHMS §18 weekly state. The cursor,
 *  cooldown end, chosen actions and the evaluated ISO week are kept with the row so the weekly step is replayable. */
export interface PlateauRow {
  profileId: string;
  skill: string;
  status: 'none' | 'suspected' | 'active' | 'cooldown';
  since?: number;
  /** action kinds chosen when the state became active (at most 2). */
  actions: string[];
  /** error tag of an 'error-drill' action. */
  drillTag?: string;
  cooldownUntil?: number;
  actionCursor: number;
  /** ISO week of the last weekly step ("YYYY-Www"). */
  weekKey: string;
  updatedAt: number;
}

/** DATA_MODEL §3.2 seen (lang-<id>): culture items and other floor content the learner has met (culture shelf). */
export interface SeenRow {
  profileId: string;
  contentId: string;
  firstSeenAt: number;
  count: number;
  /** last time it was shown in a session (re-reads on the shelf do not count). */
  lastSeenAt?: number;
}
