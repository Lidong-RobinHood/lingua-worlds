// CoreRepo on Dexie (DATA_MODEL §2).
import type Dexie from 'dexie';
import { APP_ERRORS_MAX, REQUEST_LOG_MAX } from '@lw/core';
import type { AppErrorRow, BackupMetaRow, CoreRepo, MetaRow, ProfileLangRow, ProfileRow, ProviderConfigRow, RequestLogRow, SessionRow, SettingRow, CollectibleRow, QuestRow } from '@lw/core';

async function appendRing<T>(db: Dexie, table: string, row: T, max: number): Promise<void> {
  await db.transaction('rw', table, async () => {
    const t = db.table(table);
    await t.add(row);
    const extra = (await t.count()) - max;
    if (extra > 0) await t.orderBy(':id').limit(extra).delete();
  });
}

export class DexieCoreRepo implements CoreRepo {
  constructor(readonly db: Dexie) {}

  async getMeta<T = unknown>(key: MetaRow['key']): Promise<T | undefined> {
    return ((await this.db.table('meta').get(key)) as MetaRow | undefined)?.value as T | undefined;
  }
  async setMeta(key: MetaRow['key'], value: unknown): Promise<void> {
    await this.db.table('meta').put({ key, value });
  }

  getProfile(id: string): Promise<ProfileRow | undefined> {
    return this.db.table('profiles').get(id);
  }
  async listProfiles(): Promise<ProfileRow[]> {
    return (await this.db.table<ProfileRow>('profiles').toArray()).filter((p) => p.deletedAt === undefined);
  }
  async putProfile(row: ProfileRow): Promise<void> {
    await this.db.table('profiles').put(row);
  }

  listProfileLangs(profileId: string): Promise<ProfileLangRow[]> {
    return this.db.table<ProfileLangRow>('profileLangs').where('profileId').equals(profileId).toArray();
  }
  async putProfileLang(row: ProfileLangRow): Promise<void> {
    await this.db.table('profileLangs').put(row);
  }

  async getSetting<T = unknown>(profileId: string, key: string): Promise<T | undefined> {
    const row = (await this.db.table('settings').get([profileId, key])) as SettingRow | undefined;
    return row?.value as T | undefined;
  }
  async putSetting(row: SettingRow): Promise<void> {
    await this.db.table('settings').put(row);
  }

  async putSession(row: SessionRow): Promise<void> {
    await this.db.table('sessions').put(row);
  }
  async listSessions(profileId: string, limit = 50): Promise<SessionRow[]> {
    return this.db
      .table<SessionRow>('sessions')
      .where('[profileId+startedAt]')
      .between([profileId, -Infinity], [profileId, Infinity])
      .reverse()
      .limit(limit)
      .toArray();
  }

  appendRequestLog(row: RequestLogRow): Promise<void> {
    return appendRing(this.db, 'requestLog', row, REQUEST_LOG_MAX);
  }
  listRequestLog(limit = REQUEST_LOG_MAX): Promise<RequestLogRow[]> {
    return this.db.table<RequestLogRow>('requestLog').orderBy('seq').reverse().limit(limit).toArray();
  }
  async clearRequestLog(): Promise<void> {
    await this.db.table('requestLog').clear();
  }

  appendAppError(row: AppErrorRow): Promise<void> {
    return appendRing(this.db, 'appErrors', row, APP_ERRORS_MAX);
  }
  listQuests(profileId: string): Promise<QuestRow[]> {
    return this.db.table<QuestRow>('quests').where('[profileId+weekKey]').between([profileId, ''], [profileId, '\uffff']).toArray();
  }
  async putQuests(rows: QuestRow[]): Promise<void> {
    if (rows.length) await this.db.table('quests').bulkPut(rows);
  }
  listCollectibles(profileId: string): Promise<CollectibleRow[]> {
    return this.db.table<CollectibleRow>('collectibles').where('[profileId+earnedAt]').between([profileId, -Infinity], [profileId, Infinity]).toArray();
  }
  async putCollectibles(rows: CollectibleRow[]): Promise<void> {
    if (!rows.length) return;
    await this.db.transaction('rw', 'collectibles', async () => {
      const t = this.db.table<CollectibleRow>('collectibles');
      const have = new Set((await t.bulkGet(rows.map((r) => r.id))).flatMap((r) => (r ? [r.id] : [])));
      const fresh = rows.filter((r) => !have.has(r.id));
      if (fresh.length) await t.bulkAdd(fresh);
    });
  }
  async putBackupMeta(row: BackupMetaRow): Promise<void> {
    await this.db.table('backupsMeta').put(row);
  }

  listProviderConfigs(profileId: string): Promise<ProviderConfigRow[]> {
    return this.db.table<ProviderConfigRow>('providerConfigs').where('profileId').equals(profileId).toArray();
  }
  async putProviderConfig(row: ProviderConfigRow): Promise<void> {
    await this.db.table('providerConfigs').put(row);
  }

  async dumpTables(tables: string[]): Promise<Record<string, unknown[]>> {
    const out: Record<string, unknown[]> = {};
    for (const t of tables) out[t] = await this.db.table(t).toArray();
    return out;
  }
  async loadTables(tables: Record<string, unknown[]>): Promise<void> {
    const names = Object.keys(tables);
    if (names.length === 0) return;
    await this.db.transaction('rw', names, async () => {
      for (const t of names) await this.db.table(t).bulkPut(tables[t]!);
    });
  }
  async deleteDatabase(): Promise<void> {
    await this.db.delete();
  }
}
