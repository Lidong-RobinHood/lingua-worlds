// Repos: one core DB plus lazily opened language DBs (DATA_MODEL §0).
import Dexie from 'dexie';
import type { ContentRemote, LangRepo, Repos } from '@lw/core';
import { DexieCoreRepo } from './DexieCoreRepo';
import { DexieLangRepo } from './DexieLangRepo';
import { openCoreDb, openLangDb, type IdbDeps } from './db';
import { CORE_DB_VERSION, DB_PREFIX, LANG_DB_VERSION } from './schema';

export class DexieRepos implements Repos {
  readonly core: DexieCoreRepo;
  private readonly langs = new Map<string, Promise<DexieLangRepo>>();

  private constructor(
    private readonly deps: IdbDeps | undefined,
    private readonly remote?: ContentRemote,
  ) {
    this.core = new DexieCoreRepo(openCoreDb(deps));
  }

  static async open(deps?: IdbDeps, remote?: ContentRemote): Promise<DexieRepos> {
    const r = new DexieRepos(deps, remote);
    await r.core.db.open();
    await r.recordVersion('core', CORE_DB_VERSION);
    return r;
  }

  private async recordVersion(name: string, v: number): Promise<void> {
    const cur = (await this.core.getMeta<Record<string, number>>('schemaVersion')) ?? {};
    if (cur[name] !== v) await this.core.setMeta('schemaVersion', { ...cur, [name]: v });
  }

  lang(lang: string): Promise<LangRepo> {
    let p = this.langs.get(lang);
    if (!p) {
      p = (async () => {
        const db = openLangDb(lang, this.deps);
        await db.open();
        await this.recordVersion(`lang-${lang}`, LANG_DB_VERSION);
        return new DexieLangRepo(lang, db, this.remote);
      })();
      this.langs.set(lang, p);
    }
    return p;
  }

  async langDbNames(): Promise<string[]> {
    const factory = this.deps?.indexedDB ?? Dexie.dependencies.indexedDB;
    const all = (await factory.databases()).map((d) => d.name ?? '');
    const p = `${DB_PREFIX}lang-`;
    return all.filter((n) => n.startsWith(p)).map((n) => n.slice(p.length));
  }

  /** "Delete all data" (PRIVACY §2): every language DB, then core. */
  async deleteAll(): Promise<void> {
    for (const l of await this.langDbNames()) {
      const repo = await this.lang(l);
      await repo.deleteDatabase();
    }
    this.langs.clear();
    await this.core.deleteDatabase();
  }

  close(): void {
    this.core.db.close();
    for (const p of this.langs.values()) void p.then((r) => r.db.close());
  }
}
