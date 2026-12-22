// ADR-0097: the hosted-sentences half of the language repository (index, on-demand pieces, pruning, search file). Loaded
// lazily by DexieLangRepo, so it is not part of the start-up bundle. Content only: never touches a learner's own tables.
import type Dexie from 'dexie';
import { ContentUnavailable } from '@lw/core';
import type { ContentContextRow, ContentRemote, SearchColumns, ShardIndex } from '@lw/core';

export class HostedSentences {
  private shards?: Promise<ShardIndex | undefined>;
  private readonly pieces = new Map<number, Promise<void>>();
  constructor(
    private readonly lang: string,
    private readonly db: Dexie,
    private readonly remote?: ContentRemote,
  ) {}

  /** The index, read once (small). */
  index(): Promise<ShardIndex | undefined> {
    return (this.shards ??= this.db.table<{ key: string; value: ShardIndex }>('c_meta').get('shards').then((r) => r?.value));
  }
  async setIndex(index: ShardIndex): Promise<void> {
    await this.db.table('c_meta').bulkPut([
      { key: 'shards', value: index },
      { key: 'contexts', value: index.contexts },
      { key: 'unreviewedContexts', value: index.unreviewed },
    ]);
    this.shards = Promise.resolve(index);
  }
  /** After replaceContent: the stored index is read again. */
  reset(): void {
    this.shards = undefined;
  }
  /** Fetches (in parallel) the pieces of these units that are not on the device yet. */
  async warm(unitIds: readonly string[]): Promise<void> {
    const idx = await this.index();
    if (!idx) throw new ContentUnavailable('index');
    const need = new Set<number>();
    for (const u of unitIds) {
      const n = idx.unit[u];
      if (n !== undefined && (await this.db.table('c_contexts').where('unitIds').equals(u).count()) === 0) need.add(n);
    }
    await Promise.all([...need].map((n) => this.piece(idx, n)));
  }
  private piece(idx: ShardIndex, n: number): Promise<void> {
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
  /** Drops the sentences of every unit not in `keep` (refetchable); nothing without an index. Returns the rows dropped. */
  async prune(keep: ReadonlySet<string>): Promise<number> {
    if (!(await this.index())) return 0;
    const t = this.db.table<ContentContextRow>('c_contexts');
    const units = (await t.orderBy('unitIds').uniqueKeys()) as string[];
    const drop = units.filter((u) => !keep.has(u));
    if (!drop.length) return 0;
    return t.where('unitIds').anyOf(drop).filter((r) => !r.unitIds.some((u) => keep.has(u))).delete();
  }
  /** The first `upTo` practice sentences (whole pages, also through `through`) from the hosted reader pages; undefined when the index has none. */
  async readerPages(opts: { upTo: number; through?: string }): Promise<{ rows: ContentContextRow[]; total: number } | undefined> {
    const idx = await this.index();
    const r = idx?.reader;
    if (!idx || !r || !this.remote?.reader) return undefined;
    let pages = Math.ceil(opts.upTo / r.size);
    if (opts.through) {
      let k = -1;
      for (let i = 0; i < r.first.length; i++) if (r.first[i]! <= opts.through) k = i;
      pages = Math.max(pages, k + 1);
    }
    pages = Math.min(pages, r.pages);
    const got = await Promise.all(Array.from({ length: pages }, (_, k) => this.remote!.reader!(this.lang, idx.ver, k)));
    return { rows: got.flat(), total: r.total };
  }
  async search(glossLang: string): Promise<SearchColumns | undefined> {
    const idx = await this.index();
    return idx && this.remote ? this.remote.search(this.lang, idx.ver, glossLang) : undefined;
  }
}
