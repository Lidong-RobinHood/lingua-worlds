// ARCHITECTURE §7 repository ports (Dexie implementation in providers/platform/storage).
// Methods cover what is built so far; later milestones add theirs.
import type { ProviderConfigRow } from '../ai/AiAccess';
import type { ReviewEvent } from '../model/events';
import type { SearchColumns, ShardIndex } from './content';
import type { AuditRow, AuditStatus } from '../engine/AuditService';
import type { CollectibleRow } from '../fun/Collectibles';
import type { QuestRow } from '../fun/Quests';
import type { JournalEntryRow, JournalVoiceRow, StampRow } from '../journey/types';
import type { CornerArticleRow } from '../corner/types';
import type {
  AppErrorRow,
  BackupMetaRow,
  CaptureRow,
  CardRow,
  ChallengeRow,
  ContentContextRow,
  ContentUnitRow,
  ContextSeenRow,
  ConversationRow,
  ErrorBankRow,
  KnowledgeRow,
  MasteryRow,
  MnemonicRow,
  MetaRow,
  PlateauRow,
  ProfileLangRow,
  SeenRow,
  ProfileRow,
  RequestLogRow,
  SessionRow,
  SettingRow,
  UserUnitRow,
  WritingRow,
} from '../model/rows';

/** Rows written in the same transaction as a review event, after it (golden rule 5). */
export interface ReviewSideWrites {
  audits?: AuditRow[];
  mastery?: MasteryRow[];
}

export interface CoreRepo {
  getMeta<T = unknown>(key: MetaRow['key']): Promise<T | undefined>;
  setMeta(key: MetaRow['key'], value: unknown): Promise<void>;

  getProfile(id: string): Promise<ProfileRow | undefined>;
  listProfiles(): Promise<ProfileRow[]>;
  putProfile(row: ProfileRow): Promise<void>;

  listProfileLangs(profileId: string): Promise<ProfileLangRow[]>;
  putProfileLang(row: ProfileLangRow): Promise<void>;

  getSetting<T = unknown>(profileId: string, key: string): Promise<T | undefined>;
  putSetting(row: SettingRow): Promise<void>;

  putSession(row: SessionRow): Promise<void>;
  listSessions(profileId: string, limit?: number): Promise<SessionRow[]>;

  appendRequestLog(row: RequestLogRow): Promise<void>;
  listRequestLog(limit?: number): Promise<RequestLogRow[]>;
  clearRequestLog(): Promise<void>;

  appendAppError(row: AppErrorRow): Promise<void>;
  // ALGORITHMS §22 quests and collectibles (M6)
  listQuests(profileId: string): Promise<QuestRow[]>;
  putQuests(rows: QuestRow[]): Promise<void>;
  listCollectibles(profileId: string): Promise<CollectibleRow[]>;
  /** Adds only ids that do not exist yet: collectibles are never removed or overwritten. */
  putCollectibles(rows: CollectibleRow[]): Promise<void>;
  putBackupMeta(row: BackupMetaRow): Promise<void>;

  // M5: Settings → AI provider chains (DATA_MODEL §3.1 `providerConfigs`)
  listProviderConfigs(profileId: string): Promise<ProviderConfigRow[]>;
  putProviderConfig(row: ProviderConfigRow): Promise<void>;

  /** Export: every row of the named user tables (secrets, deviceKeys and requestLog excluded unless asked). */
  dumpTables(tables: string[]): Promise<Record<string, unknown[]>>;
  /** Import: bulk put rows (merge already applied by core/backup). */
  loadTables(tables: Record<string, unknown[]>): Promise<void>;
  /** "Delete all data": core DB only; the caller deletes the language DBs. */
  deleteDatabase(): Promise<void>;
}

export interface LangRepo {
  readonly lang: string;
  // content (c_*)
  /** `shards`: the hosted-sentences index (ADR-0097); `keepContexts`: leave the sentences already on the device as they are. */
  replaceContent(content: { units: ContentUnitRow[]; contexts: ContentContextRow[]; meta: Record<string, unknown>; shards?: ShardIndex; keepContexts?: boolean }): Promise<void>;
  contentMeta(): Promise<Record<string, unknown> | undefined>;
  listUnits(): Promise<ContentUnitRow[]>;
  getUnit(id: string): Promise<ContentUnitRow | undefined>;
  /** A unit's sentences: from the device, else fetched from the hosted piece and kept (ADR-0097). Rejects with ContentUnavailable when it cannot be fetched. */
  contextsForUnit(unitId: string, opts?: { fetch?: boolean }): Promise<ContentContextRow[]>;
  /** Sentences on the device only (never fetches): rows in id order after `after` (undefined = from the start), at most `limit`. */
  contextsPage(after: string | undefined, limit: number): Promise<ContentContextRow[]>;
  /** By id; ids that are not on the device are fetched through their unit (ids carry their unit before the `#`). */
  contextsByIds(ids: readonly string[]): Promise<ContentContextRow[]>;
  /** Ids of the units whose sentences are on the device (an index read: cheap even for a whole course). */
  localUnitIds(): Promise<Set<string>>;
  /** Everything on the device right now, never fetching. */
  contextsLocal(): Promise<ContentContextRow[]>;
  shardIndex(): Promise<ShardIndex | undefined>;
  setShardIndex(index: ShardIndex): Promise<void>;
  /** Fetches (in parallel) the pieces of these units that are not on the device yet. Rejects with ContentUnavailable. */
  warmUnits(unitIds: readonly string[]): Promise<void>;
  /** Drops the sentences of every unit not in `keep` (content only, refetchable); no-op without a hosted index. Returns the rows dropped. */
  pruneContexts(keep: ReadonlySet<string>): Promise<number>;
  /**
   * ADR-0097 the reader's example sentences (practice sentences in id order), the first `upTo` (and through `through` when
   * given) and how many there are in all. A hosted course answers from the hosted pages (online: the same list as with every
   * sentence on the device); offline, or with a bundled pack, from the sentences on the device.
   */
  readerContexts(opts: { upTo: number; through?: string }): Promise<{ rows: ContentContextRow[]; total: number }>;
  /** The hosted search file of an app language ("How do I say…?"); in memory of the caller only, never stored. */
  searchColumns(glossLang: string): Promise<SearchColumns | undefined>;

  // user state
  getCard(profileId: string, unitId: string, facet: string): Promise<CardRow | undefined>;
  listCards(profileId: string): Promise<CardRow[]>;
  dueCards(profileId: string, dueBefore: number): Promise<CardRow[]>;
  putCards(rows: CardRow[]): Promise<void>;
  /** Append-only evidence (golden rule 5): writes the event, then the card cache, in ONE transaction. */
  recordReview(event: ReviewEvent, cards: CardRow[], extra?: ReviewSideWrites): Promise<void>;
  listEvents(profileId: string): Promise<ReviewEvent[]>;
  putContextSeen(row: ContextSeenRow): Promise<void>;
  listContextsSeen(profileId: string, unitId: string): Promise<ContextSeenRow[]>;
  putErrorEntry(row: ErrorBankRow): Promise<void>;
  listErrorBank(profileId: string): Promise<ErrorBankRow[]>;
  putMnemonic(row: MnemonicRow): Promise<void>;
  // §17 audits and the mastery cache (audit counters)
  /** All audit rows of the profile, or only those with `status`. */
  listAudits(profileId: string, status?: AuditStatus): Promise<AuditRow[]>;
  putAudits(rows: AuditRow[]): Promise<void>;
  listMastery(profileId: string): Promise<MasteryRow[]>;
  // §6.4 / §26.2 probes and challenges
  listKnowledge(profileId: string): Promise<KnowledgeRow[]>;
  putKnowledge(rows: KnowledgeRow[]): Promise<void>;
  listChallenges(profileId: string): Promise<ChallengeRow[]>;
  putChallenge(row: ChallengeRow): Promise<void>;
  // §11 close block: the capture inbox
  listCaptures(profileId: string): Promise<CaptureRow[]>;
  putCapture(row: CaptureRow): Promise<void>;
  listMnemonics(profileId: string, unitId: string): Promise<MnemonicRow[]>;
  // §18 plateau state and the culture shelf's `seen` rows (M6)
  listPlateau(profileId: string): Promise<PlateauRow[]>;
  putPlateau(rows: PlateauRow[]): Promise<void>;
  listSeen(profileId: string): Promise<SeenRow[]>;
  putSeen(row: SeenRow): Promise<void>;

  // M5: writing coach, conversation, error clozes, capture inbox (DATA_MODEL §3.2)
  putWriting(row: WritingRow): Promise<void>;
  listWritings(profileId: string): Promise<WritingRow[]>;
  putConversation(row: ConversationRow): Promise<void>;
  putUserUnit(row: UserUnitRow): Promise<void>;
  /** M3: the capture inbox lists captured user units (existing `userUnits` store, index profileId). */
  listUserUnits(profileId: string): Promise<UserUnitRow[]>;

  // ADR-0056 Journey shell (lang DB v3). Stamps and journal entries are append-only: there is no method that
  // changes or removes one. Neither touches cards, the review log or mastery.
  /** One transaction: adds the stamp and the journal entry unless they exist (same session again = no change). */
  recordVisit(stamp: StampRow, entry: JournalEntryRow): Promise<{ added: boolean }>;
  listStamps(profileId: string): Promise<StampRow[]>;
  /** Oldest first. */
  listJournal(profileId: string): Promise<JournalEntryRow[]>;
  /** The optional voice note of an entry (opt-in per entry); a row with `deletedAt` and no data removes it. */
  putJournalVoice(row: JournalVoiceRow): Promise<void>;
  getJournalVoice(entryId: string): Promise<JournalVoiceRow | undefined>;
  /** Entry ids of this profile that have a voice note (no audio is loaded). */
  listJournalVoiceIds(profileId: string): Promise<string[]>;

  // ADR-0058 Library corner (lang DB v4): articles the learner's own AI wrote on a tap. Reading practice only.
  listCornerArticles(profileId: string): Promise<CornerArticleRow[]>;
  putCornerArticles(rows: CornerArticleRow[]): Promise<void>;
  /** Removes the rows for good (the learner's "Delete"). */
  deleteCornerArticles(ids: string[]): Promise<void>;

  dumpUserTables(): Promise<Record<string, unknown[]>>;
  loadUserTables(tables: Record<string, unknown[]>): Promise<void>;
  deleteDatabase(): Promise<void>;
}

export interface Repos {
  core: CoreRepo;
  /** Opens lang-<code> lazily. */
  lang(lang: string): Promise<LangRepo>;
  /** Language DBs that exist on this device. */
  langDbNames(): Promise<string[]>;
}
