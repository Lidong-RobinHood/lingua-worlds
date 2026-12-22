// ADR-0097: hosted course sentences. A pack's sentences are static files on the same site, in small pieces ("shards") of
// whole units, plus one small index and one compact search file per app language. The device keeps only what the current
// and next lesson, the reviews due soon and the learner's own data need; a missing piece is fetched on demand.
import type { ContentContextRow } from '../model/rows';

/** The small index the device keeps: which piece holds which unit (ids stay stable across versions). */
export interface ShardIndex {
  /** Content hash of the hosted pieces; part of every piece's address. */
  ver: string;
  /** Unit id → number of the piece holding its sentences. */
  unit: Record<string, number>;
  shards: number;
  /** Counted at build time (About: share of unreviewed sentences). */
  contexts: number;
  unreviewed: number;
  /** The reader's list of example sentences (practice sentences by id), in pages of `size`; `first` = the first id of each page. */
  reader?: { pages: number; size: number; total: number; first: string[] };
}

/** Search file of one pack and app language: parallel columns of every practice sentence ("How do I say…?"). */
export interface SearchColumns {
  ids: string[];
  text: string[];
  gloss: string[];
}

export interface ContentRemote {
  index(lang: string, ver: string): Promise<ShardIndex>;
  shard(lang: string, ver: string, n: number): Promise<ContentContextRow[]>;
  /** undefined: the pack has no gloss in that language. */
  search(lang: string, ver: string, glossLang: string): Promise<SearchColumns | undefined>;
  /** One page of the reader's example sentences (practice sentences in id order). */
  reader?(lang: string, ver: string, k: number): Promise<ContentContextRow[]>;
}

/** A hosted piece could not be fetched (offline, or the site moved on to a newer version). Screens say so calmly. */
export class ContentUnavailable extends Error {
  readonly kind = 'content-unavailable';
  constructor(readonly what: string) {
    super(`needs internet: ${what}`);
    this.name = 'ContentUnavailable';
  }
}
export const isContentUnavailable = (e: unknown): e is ContentUnavailable => e instanceof ContentUnavailable || (e as { kind?: string } | null)?.kind === 'content-unavailable';
