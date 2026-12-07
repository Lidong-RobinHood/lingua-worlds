// DATA_MODEL §6: export a bundle from the repositories; import = validate → merge → load → replay.
import type { Clock } from '../ports/platform';
import { migrateAppLanguage } from '../profile/appLanguage';
import type { Repos } from '../ports/repositories';
import type { CardRow } from '../model/rows';
import type { ReviewEvent } from '../model/events';
import type { SchedulerService } from '../scheduler/SchedulerService';
import { ReplayService } from '../scheduler/ReplayService';
import { createBundle, type BackupBundle } from './bundle';
import type { Sha256Hex } from './canonical';
import { mergeTables, type TableMergeStats } from './merge';
import { CORE_BACKUP_TABLES } from './tables';

type Rows = Record<string, unknown>[];

export interface BackupPreview {
  createdAt: number;
  deviceId: string;
  profiles: number;
  langs: { lang: string; events: number; from?: number; to?: number }[];
}

export class BackupService {
  constructor(
    private readonly repos: Repos,
    private readonly sched: SchedulerService,
    private readonly sha: Sha256Hex,
    private readonly clock: Clock,
    private readonly appVersion: string,
  ) {}

  async export(): Promise<BackupBundle> {
    const core = this.repos.core;
    const tables = (await core.dumpTables(Object.keys(CORE_BACKUP_TABLES))) as Record<string, Rows>;
    const versions = (await core.getMeta<Record<string, number>>('schemaVersion')) ?? {};
    const langs: BackupBundle['langs'] = {};
    for (const l of await this.repos.langDbNames()) {
      const repo = await this.repos.lang(l);
      const meta = await repo.contentMeta();
      langs[l] = {
        schemaVersion: versions[`lang-${l}`] ?? 1,
        packVersion: typeof meta?.packVersion === 'string' ? meta.packVersion : '0.0.0',
        tables: (await repo.dumpUserTables()) as Record<string, Rows>,
      };
    }
    const profileIds = ((tables.profiles ?? []) as { id: string }[]).map((p) => p.id);
    return createBundle(
      {
        appVersion: this.appVersion,
        createdAt: this.clock.now().getTime(),
        deviceId: (await core.getMeta<string>('deviceId')) ?? 'unknown',
        scope: { profileIds, langs: Object.keys(langs) },
        core: { schemaVersion: versions.core ?? 1, tables },
        langs,
      },
      this.sha,
    );
  }

  /** §6.2 step 2. */
  async preview(b: BackupBundle): Promise<BackupPreview> {
    return {
      createdAt: b.createdAt,
      deviceId: b.deviceId,
      profiles: b.core.tables.profiles?.length ?? 0,
      langs: Object.entries(b.langs).map(([lang, l]) => {
        const ts = ((l.tables.reviewLog ?? []) as { ts: number }[]).map((e) => e.ts);
        return { lang, events: ts.length, ...(ts.length ? { from: Math.min(...ts), to: Math.max(...ts) } : {}) };
      }),
    };
  }

  /** §6.2 steps 3–4. The bundle must already be validated with parseBundle. */
  async import(b: BackupBundle): Promise<Record<string, Record<string, TableMergeStats>>> {
    const stats: Record<string, Record<string, TableMergeStats>> = {};
    const core = this.repos.core;
    const localCore = (await core.dumpTables(Object.keys(b.core.tables))) as Record<string, Rows>;
    // ADR-0058: a backup written before the one-app-language change carries the old gloss-language list
    const incomingCore = b.core.tables.profiles ? { ...b.core.tables, profiles: b.core.tables.profiles.map((p) => migrateAppLanguage(p as { uiLang?: string; supportLangs?: string[] }) as Record<string, unknown>) } : b.core.tables;
    const mc = mergeTables(localCore, incomingCore);
    await core.loadTables(mc.tables);
    stats.core = mc.stats;

    const replay = new ReplayService(this.sched);
    for (const [l, incoming] of Object.entries(b.langs)) {
      const repo = await this.repos.lang(l);
      const local = (await repo.dumpUserTables()) as Record<string, Rows>;
      const m = mergeTables(local, incoming.tables);
      // Step 4: card FSRS state is recomputed from the merged log.
      const cards = (m.tables.cards ?? []) as unknown as CardRow[];
      const events = (m.tables.reviewLog ?? []) as unknown as ReviewEvent[];
      const profiles = new Set([...cards.map((c) => c.profileId), ...events.map((e) => e.profileId)]);
      const rebuilt: CardRow[] = [];
      for (const p of profiles) {
        rebuilt.push(...replay.rebuild(cards.filter((c) => c.profileId === p), events.filter((e) => e.profileId === p)));
      }
      m.tables.cards = rebuilt as unknown as Rows;
      await repo.loadUserTables(m.tables);
      stats[l] = m.stats;
    }
    return stats;
  }
}
