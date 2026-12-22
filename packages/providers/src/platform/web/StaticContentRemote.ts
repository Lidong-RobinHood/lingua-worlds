// ADR-0097: the hosted course sentences, read from the app's own static files `<base><lang>/<ver>/…` (same origin; like the
// clips they stay out of the request log, ADR-0046). A failed read rejects with ContentUnavailable: the screens say
// calmly that it needs internet. Nothing is stored here: the repository keeps what a lesson needs in IndexedDB.
import { ContentUnavailable, LIGHT_CACHES, LIGHT } from '@lw/core';
import type { ContentContextRow, ContentRemote, SearchColumns, ShardIndex } from '@lw/core';

export function staticContentRemote(base: string, fetchJson: (url: string) => Promise<unknown> = defaultFetchJson): ContentRemote {
  const get = async <T>(url: string, what: string, missingOk = false): Promise<T | undefined> => {
    let v: unknown;
    try {
      v = await fetchJson(url);
    } catch {
      throw new ContentUnavailable(what);
    }
    if (v === undefined && !missingOk) throw new ContentUnavailable(what);
    return v as T | undefined;
  };
  return {
    index: async (lang, ver) => (await get<ShardIndex>(`${base}${lang}/${ver}/index.json`, 'index'))!,
    shard: async (lang, ver, n) => (await get<ContentContextRow[]>(`${base}${lang}/${ver}/s${n}.json`, `piece ${n}`))!,
    reader: async (lang, ver, k) => (await get<ContentContextRow[]>(`${base}${lang}/${ver}/r${k}.json`, `reader ${k}`))!,
    search: (lang, ver, g) => get<SearchColumns>(`${base}${lang}/${ver}/find-${g}.json`, 'search', true),
  };
}
async function defaultFetchJson(url: string): Promise<unknown> {
  const r = await fetch(url);
  if (r.status === 404) return undefined; // the site moved on to another version, or the language has no such file
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}

/** The cache storage shape this needs (the browser's `caches`, or a fake in tests). */
export interface CacheStorageLike {
  keys(): Promise<string[]>;
  delete(name: string): Promise<boolean>;
  open(name: string): Promise<{ keys(): Promise<readonly unknown[]>; delete(req: unknown): Promise<boolean> }>;
}

/**
 * ADR-0097, on every start of an installed app: the old whole-sentence-file cache goes (its content lives in IndexedDB
 * and is hosted), and the recordings cache is cut down to its limit, oldest first (an existing install may hold ~3,000).
 */
export async function trimLightCaches(store: CacheStorageLike, max: number = LIGHT.clipMaxEntries): Promise<{ droppedCaches: string[]; droppedClips: number }> {
  const out = { droppedCaches: [] as string[], droppedClips: 0 };
  const names = await store.keys();
  if (names.includes(LIGHT_CACHES.legacySentences) && (await store.delete(LIGHT_CACHES.legacySentences))) out.droppedCaches.push(LIGHT_CACHES.legacySentences);
  if (names.includes(LIGHT_CACHES.clips)) {
    const c = await store.open(LIGHT_CACHES.clips);
    const reqs = await c.keys(); // insertion order: the first are the oldest
    for (const r of reqs.slice(0, Math.max(0, reqs.length - max))) if (await c.delete(r)) out.droppedClips++;
  }
  return out;
}
