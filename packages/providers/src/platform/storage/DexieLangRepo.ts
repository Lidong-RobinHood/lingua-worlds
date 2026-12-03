// LangRepo on Dexie (DATA_MODEL §3).
import type Dexie from 'dexie';
import { LANG_BACKUP_TABLES } from '@lw/core';
import type { CaptureRow, CardRow, ContentContextRow, ContentUnitRow, ContextSeenRow, ConversationRow, ErrorBankRow, LangRepo, MnemonicRow, ReviewEvent, UserUnitRow, WritingRow } from '@lw/core';

const C_TABLES = ['c_meta', 'c_units', 'c_contexts'] as const;

export class DexieLangRepo implements LangRepo {
  constructor(
    readonly lang: string,
    readonly db: Dexie,
  ) {}

  /** DATA_MODEL §5.3 step 2: one transaction clears the content tables and inserts the new content. */
  async replaceContent(content: { units: ContentUnitRow[]; contexts: ContentContextRow[]; meta: Record<string, unknown> }): Promise<void> {
    await this.db.transaction('rw', [...C_TABLES], async () => {
      for (const t of C_TABLES) await this.db.table(t).clear();
      await this.db.table('c_units').bulkAdd(content.units);
      await this.db.table('c_contexts').bulkAdd(content.contexts);
      await this.db.table('c_meta').bulkPut(Object.entries(content.meta).map(([key, value]) => ({ key, value })));
    });
  }
  async contentMeta(): Promise<Record<string, unknown> | undefined> {
    const rows = (await this.db.table('c_meta').toArray()) as { key: string; value: unknown }[];
    return rows.length ? Object.fromEntries(rows.map((r) => [r.key, r.value])) : undefined;
  }
  listUnits(): Promise<ContentUnitRow[]> {
    return this.db.table<ContentUnitRow>('c_units').toArray();
  }
  getUnit(id: string): Promise<ContentUnitRow | undefined> {
    return this.db.table('c_units').get(id);
  }
  contextsForUnit(unitId: string): Promise<ContentContextRow[]> {
    return this.db.table<ContentContextRow>('c_contexts').where('unitIds').equals(unitId).toArray();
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
  async recordReview(event: ReviewEvent, cards: CardRow[]): Promise<void> {
    await this.db.transaction('rw', ['reviewLog', 'cards'], async () => {
      await this.db.table('reviewLog').add(event);
      if (cards.length) await this.db.table('cards').bulkPut(cards);
    });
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

  async dumpUserTables(): Promise<Record<string, unknown[]>> {
    const out: Record<string, unknown[]> = {};
    for (const t of Object.keys(LANG_BACKUP_TABLES)) out[t] = await this.db.table(t).toArray();
    return out;
  }
  async loadUserTables(tables: Record<string, unknown[]>): Promise<void> {
    const names = Object.keys(tables).filter((t) => t in LANG_BACKUP_TABLES);
    if (names.length === 0) return;
    await this.db.transaction('rw', names, async () => {
      for (const t of names) await this.db.table(t).bulkPut(tables[t]!);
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
  async putCapture(row: CaptureRow): Promise<void> {
    await this.db.table('captures').put(row);
  }
}
