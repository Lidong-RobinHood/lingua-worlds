// LangRepo on Dexie (DATA_MODEL §3).
import type Dexie from 'dexie';
import { ContentUnavailable, LANG_BACKUP_TABLES, base64ToBytes, bytesToBase64, unitOfContextId } from '@lw/core';
import type { ContentRemote, SearchColumns, ShardIndex } from '@lw/core';
import type { CornerArticleRow } from '@lw/core';
import type { AuditRow, AuditStatus, CaptureRow, CardRow, ChallengeRow, KnowledgeRow, ContentContextRow, ContentUnitRow, ContextSeenRow, ConversationRow, ErrorBankRow, JournalEntryRow, JournalVoiceRow, LangRepo, MasteryRow, MnemonicRow, ReviewEvent, ReviewSideWrites, UserUnitRow, WritingRow, PlateauRow, SeenRow, StampRow } from '@lw/core';

const C_TABLES = ['c_meta', 'c_units', 'c_contexts'] as const;

export class DexieLangRepo implements LangRepo {
  /** Content units change only in replaceContent; a full pack has thousands, and sessions read them on every step. */
  private units?: Promise<ContentUnitRow[]>;
  /** ADR-0097: the hosted-sentences index (small), read once. */
  private shards?: Promise<ShardIndex | undefined>;
  private readonly pieces = new Map<number, Promise<void>>();
  constructor(
    readonly lang: string,
    readonly db: Dexie,
    /** Where missing sentences come from (a hosted static piece); without it the device holds everything (tests, old builds). */
    private readonly remote?: ContentRemote,
  ) {}

  /** DATA_MODEL §5.3 step 2: one transaction clears the content tables and inserts the new content (ADR-0097: the sentences stay when asked to, e.g. the hosted pieces are unchanged). */
  async replaceContent(content: { units: ContentUnitRow[]; contexts: ContentContextRow[]; meta: Record<string, unknown>; shards?: ShardIndex; keepContexts?: boolean }): Promise<void> {
    this.units = undefined;
    const keep = content.keepContexts === true && content.contexts.length === 0;
    await this.db.transaction('rw', [...C_TABLES], async () => {
      for (const t of C_TABLES) if (!(keep && t === 'c_contexts')) await this.db.table(t).clear();
      await this.db.table('c_units').bulkAdd(content.units);
      if (!keep) await this.db.table('c_contexts').bulkAdd(content.contexts);
      await this.db.table('c_meta').bulkPut(Object.entries({ ...content.meta, ...(content.shards ? { shards: content.shards } : {}) }).map(([key, value]) => ({ key, value })));
    });
    if (content.shards) this.shards = Promise.resolve(content.shards);
    else if (!keep) this.shards = undefined;
    this.units = undefined; // a read that started during the write may hold the old rows
  }
  async contentMeta(): Promise<Record<string, unknown> | undefined> {
    const rows = (await this.db.table('c_meta').toArray()) as { key: string; value: unknown }[];
    return rows.length ? Object.fromEntries(rows.map((r) => [r.key, r.value])) : undefined;
  }
  async listUnits(): Promise<ContentUnitRow[]> {
    if (!this.units) {
      const p = this.db.table<ContentUnitRow>('c_units').toArray();
      this.units = p;
      p.catch(() => {
        if (this.units === p) this.units = undefined;
      });
    }
    return [...(await this.units)];
  }
  getUnit(id: string): Promise<ContentUnitRow | undefined> {
    return this.db.table('c_units').get(id);
  }
  private localFor(unitId: string): Promise<ContentContextRow[]> {
    return this.db.table<ContentContextRow>('c_contexts').where('unitIds').equals(unitId).toArray();
  }
  async contextsForUnit(unitId: string, opts?: { fetch?: boolean }): Promise<ContentContextRow[]> {
    const rows = await this.localFor(unitId);
    if (rows.length || !this.remote || opts?.fetch === false) return rows;
    await this.warmUnits([unitId]); // every unit has sentences (QC Q22): none on the device means "not fetched yet"
    return this.localFor(unitId);
  }
  async contextsPage(after: string | undefined, limit: number): Promise<ContentContextRow[]> {
    const t = this.db.table<ContentContextRow>('c_contexts');
    return (after === undefined ? t.limit(limit) : t.where(':id').above(after).limit(limit)).toArray();
  }
  async contextsByIds(ids: readonly string[]): Promise<ContentContextRow[]> {
    const t = this.db.table<ContentContextRow>('c_contexts');
    let rows = await t.bulkGet([...ids]);
    const missing = [...new Set(ids.filter((_, k) => !rows[k]).map(unitOfContextId))];
    if (missing.length && this.remote) {
      await this.warmUnits(missing);
      rows = await t.bulkGet([...ids]);
    }
    return rows.filter((r): r is ContentContextRow => r !== undefined);
  }
  contextsLocal(): Promise<ContentContextRow[]> {
    return this.db.table<ContentContextRow>('c_contexts').toArray();
  }
  shardIndex(): Promise<ShardIndex | undefined> {
    return (this.shards ??= this.db.table<{ key: string; value: ShardIndex }>('c_meta').get('shards').then((r) => r?.value));
  }
  async setShardIndex(index: ShardIndex): Promise<void> {
    await this.db.table('c_meta').bulkPut([
      { key: 'shards', value: index },
      { key: 'contexts', value: index.contexts },
      { key: 'unreviewedContexts', value: index.unreviewed },
    ]);
    this.shards = Promise.resolve(index);
  }
  async warmUnits(unitIds: readonly string[]): Promise<void> {
    if (!this.remote) return;
    const idx = await this.shardIndex();
    if (!idx) throw new ContentUnavailable('index');
    const need = new Set<number>();
    for (const u of unitIds) {
      const n = idx.unit[u];
      if (n !== undefined && (await this.db.table('c_contexts').where('unitIds').equals(u).count()) === 0) need.add(n);
    }
    await Promise.all([...need].map((n) => this.loadPiece(idx, n)));
  }
  private loadPiece(idx: ShardIndex, n: number): Promise<void> {
    let p = this.pieces.get(n);
    if (!p) {
      p = (async () => {
        const rows = await this.remote!.shard(this.lang, idx.ver, n);
        await this.db.table('c_contexts').bulkPut(rows);
      })();
      this.pieces.set(n, p);
      const done = () => this.pieces.delete(n);
      p.then(done, done);
    }
    return p;
  }
  async pruneContexts(keep: ReadonlySet<string>): Promise<number> {
    if (!this.remote || !(await this.shardIndex())) return 0; // nothing can be fetched again: keep everything
    const t = this.db.table<ContentContextRow>('c_contexts');
    const units = (await t.orderBy('unitIds').uniqueKeys()) as string[];
    const drop = units.filter((u) => !keep.has(u));
    if (!drop.length) return 0;
    return t.where('unitIds').anyOf(drop).filter((r) => !r.unitIds.some((u) => keep.has(u))).delete();
  }
  async searchColumns(glossLang: string): Promise<SearchColumns | undefined> {
    const idx = await this.shardIndex();
    if (!this.remote || !idx) return undefined;
    return this.remote.search(this.lang, idx.ver, glossLang);
  }

  getCard(profileId: string, unitId: string, facet: string): Promise<CardRow | undefined> {
    return this.db.table('cards').get([profileId, unitId, facet]);
  }
  listCards(profileId: string): Promise<CardRow[]> {
    return this.db.table<CardRow>('cards').where('[profileId+due]').between([profileId, -Infinity], [profileId, Infinity]).toArray();
  }
  dueCards(profileId: string, dueBefore: number): Promise<CardRow[]> {
    return this.db.table<CardRow>('cards').where('[profileId+due]').between([profileId, -Infinity], [profileId, dueBefore], true, true).toArray();
  }
  async putCards(rows: CardRow[]): Promise<void> {
    await this.db.table('cards').bulkPut(rows);
  }
  /** Golden rule 5: the event is written first, then the card cache, in one transaction. */
  async recordReview(event: ReviewEvent, cards: CardRow[], extra: ReviewSideWrites = {}): Promise<void> {
    await this.db.transaction('rw', ['reviewLog', 'cards', 'audits', 'mastery'], async () => {
      await this.db.table('reviewLog').add(event);
      if (cards.length) await this.db.table('cards').bulkPut(cards);
      if (extra.audits?.length) await this.db.table('audits').bulkPut(extra.audits);
      if (extra.mastery?.length) await this.db.table('mastery').bulkPut(extra.mastery);
    });
  }
  /** With `status`, uses the v2 [profileId+status] index (e.g. open audits of earlier weeks). */
  listAudits(profileId: string, status?: AuditStatus): Promise<AuditRow[]> {
    if (status) return this.db.table<AuditRow>('audits').where('[profileId+status]').equals([profileId, status]).toArray();
    return this.db.table<AuditRow>('audits').where('[profileId+weekKey]').between([profileId, ''], [profileId, '\uffff']).toArray();
  }
  async putAudits(rows: AuditRow[]): Promise<void> {
    if (rows.length) await this.db.table('audits').bulkPut(rows);
  }
  listMastery(profileId: string): Promise<MasteryRow[]> {
    return this.db.table<MasteryRow>('mastery').where('[profileId+unitId+facet]').between([profileId, '', ''], [profileId, '\uffff', '\uffff']).toArray();
  }
  listEvents(profileId: string): Promise<ReviewEvent[]> {
    return this.db.table<ReviewEvent>('reviewLog').where('[profileId+ts]').between([profileId, -Infinity], [profileId, Infinity]).toArray();
  }
  async putContextSeen(row: ContextSeenRow): Promise<void> {
    await this.db.table('contextsSeen').put(row);
  }
  listContextsSeen(profileId: string, unitId: string): Promise<ContextSeenRow[]> {
    return this.db.table<ContextSeenRow>('contextsSeen').where('[profileId+unitId]').equals([profileId, unitId]).toArray();
  }
  async putErrorEntry(row: ErrorBankRow): Promise<void> {
    await this.db.table('errorBank').put(row);
  }
  listErrorBank(profileId: string): Promise<ErrorBankRow[]> {
    return this.db.table<ErrorBankRow>('errorBank').where('[profileId+category]').between([profileId, ''], [profileId, '\uffff']).toArray();
  }
  async putMnemonic(row: MnemonicRow): Promise<void> {
    await this.db.table('mnemonics').put(row);
  }
  listMnemonics(profileId: string, unitId: string): Promise<MnemonicRow[]> {
    return this.db.table<MnemonicRow>('mnemonics').where('[profileId+unitId]').equals([profileId, unitId]).toArray();
  }

  listKnowledge(profileId: string): Promise<KnowledgeRow[]> {
    return this.db.table<KnowledgeRow>('knowledge').where('[profileId+unitId+skill]').between([profileId, '', ''], [profileId, '\uffff', '\uffff']).toArray();
  }
  async putKnowledge(rows: KnowledgeRow[]): Promise<void> {
    if (rows.length) await this.db.table('knowledge').bulkPut(rows);
  }
  listChallenges(profileId: string): Promise<ChallengeRow[]> {
    return this.db.table<ChallengeRow>('challenges').where('[profileId+scopeKey]').between([profileId, ''], [profileId, '\uffff']).toArray();
  }
  async putChallenge(row: ChallengeRow): Promise<void> {
    await this.db.table('challenges').put(row);
  }
  async listCaptures(profileId: string): Promise<CaptureRow[]> {
    return (await this.db.table<CaptureRow>('captures').orderBy('ts').toArray()).filter((r) => r.profileId === profileId);
  }
  async putCapture(row: CaptureRow): Promise<void> {
    await this.db.table('captures').put(row);
  }

  listPlateau(profileId: string): Promise<PlateauRow[]> {
    return this.db.table<PlateauRow>('plateauState').where('[profileId+skill]').between([profileId, ''], [profileId, '\uffff']).toArray();
  }
  async putPlateau(rows: PlateauRow[]): Promise<void> {
    if (rows.length) await this.db.table('plateauState').bulkPut(rows);
  }
  listSeen(profileId: string): Promise<SeenRow[]> {
    return this.db.table<SeenRow>('seen').where('profileId').equals(profileId).toArray();
  }
  async putSeen(row: SeenRow): Promise<void> {
    await this.db.table('seen').put(row);
  }

  // ADR-0056 Journey shell (v3 stores). Stamps and journal pages are only ever added.
  async recordVisit(stamp: StampRow, entry: JournalEntryRow): Promise<{ added: boolean }> {
    return this.db.transaction('rw', ['stamps', 'journal'], async () => {
      const had = await this.db.table('stamps').get(stamp.id);
      if (!had) await this.db.table('stamps').add(stamp);
      if (!(await this.db.table('journal').get(entry.id))) await this.db.table('journal').add(entry);
      return { added: !had };
    });
  }
  listStamps(profileId: string): Promise<StampRow[]> {
    return this.db.table<StampRow>('stamps').where('[profileId+ts]').between([profileId, -Infinity], [profileId, Infinity]).toArray();
  }
  listJournal(profileId: string): Promise<JournalEntryRow[]> {
    return this.db.table<JournalEntryRow>('journal').where('[profileId+ts]').between([profileId, -Infinity], [profileId, Infinity]).toArray();
  }
  async putJournalVoice(row: JournalVoiceRow): Promise<void> {
    await this.db.table('journalVoice').put(row);
  }
  getJournalVoice(entryId: string): Promise<JournalVoiceRow | undefined> {
    return this.db.table<JournalVoiceRow>('journalVoice').get(entryId);
  }
  async listJournalVoiceIds(profileId: string): Promise<string[]> {
    const ids: string[] = [];
    // only the small fields are read: a row with a tombstone or without audio is not a note
    await this.db.table<JournalVoiceRow>('journalVoice').where('profileId').equals(profileId).each((r) => void (!r.deletedAt && r.bytes > 0 && ids.push(r.entryId)));
    return ids;
  }

  // ADR-0058 Library corner (v4 store): the learner's own AI-written articles; deleted for good on request.
  listCornerArticles(profileId: string): Promise<CornerArticleRow[]> {
    return this.db.table<CornerArticleRow>('cornerArticles').where('[profileId+ts]').between([profileId, -Infinity], [profileId, Infinity]).toArray();
  }
  async putCornerArticles(rows: CornerArticleRow[]): Promise<void> {
    await this.db.table('cornerArticles').bulkPut(rows);
  }
  async deleteCornerArticles(ids: string[]): Promise<void> {
    await this.db.table('cornerArticles').bulkDelete(ids);
  }

  async dumpUserTables(): Promise<Record<string, unknown[]>> {
    const out: Record<string, unknown[]> = {};
    for (const t of Object.keys(LANG_BACKUP_TABLES)) out[t] = await this.db.table(t).toArray();
    // the backup file is JSON: the voice note's bytes travel as base64 text
    out.journalVoice = (out.journalVoice as JournalVoiceRow[]).map(({ data, ...rest }) => (data ? { ...rest, data: bytesToBase64(new Uint8Array(data)) } : rest));
    return out;
  }
  async loadUserTables(tables: Record<string, unknown[]>): Promise<void> {
    const names = Object.keys(tables).filter((t) => t in LANG_BACKUP_TABLES);
    if (names.length === 0) return;
    const rowsOf = (t: string) =>
      t === 'journalVoice' ? (tables[t] as (Omit<JournalVoiceRow, 'data'> & { data?: string | ArrayBuffer })[]).map((r) => (typeof r.data === 'string' ? { ...r, data: base64ToBytes(r.data).buffer } : r)) : tables[t]!;
    await this.db.transaction('rw', names, async () => {
      for (const t of names) await this.db.table(t).bulkPut(rowsOf(t));
    });
  }
  async deleteDatabase(): Promise<void> {
    await this.db.delete();
  }

  // M5: writing coach, conversation, error clozes, capture inbox (existing v1 stores, no schema change)
  async putWriting(row: WritingRow): Promise<void> {
    await this.db.table('writings').put(row);
  }
  listWritings(profileId: string): Promise<WritingRow[]> {
    return this.db.table<WritingRow>('writings').where('[profileId+ts]').between([profileId, -Infinity], [profileId, Infinity]).toArray();
  }
  async putConversation(row: ConversationRow): Promise<void> {
    await this.db.table('conversations').put(row);
  }
  async putUserUnit(row: UserUnitRow): Promise<void> {
    await this.db.table('userUnits').put(row);
  }
  listUserUnits(profileId: string): Promise<UserUnitRow[]> {
    return this.db.table<UserUnitRow>('userUnits').where('profileId').equals(profileId).toArray();
  }
}
