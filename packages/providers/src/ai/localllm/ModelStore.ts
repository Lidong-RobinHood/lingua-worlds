// ADR-0095: where a downloaded language model lives. One Cache Storage bucket per model (`lingua-worlds-llm-<id>`, so
// "Delete all data" removes it with the other app caches). Files come straight from Hugging Face (too big for our own
// site), only from `download()` (a learner's tap), one request-log row per file (PRIVACY P7), pinned revision, resumed
// per file, each file hashed while it streams (SHA-256) and kept only when it matches. A "verified" marker entry is
// written after the check, so a half-finished or unchecked file is never taken for a ready model.
import type { LocalModelBuild, LocalModelEntry, LocalModelHost, LocalModelProgress, RequestLogRow } from '@lw/core';
import { LOCAL_MODEL_HOSTS, LocalModelError, modelUrl, storageNeededMb } from '@lw/core';
import { Sha256 } from './sha256';

export const LOCAL_MODEL_CACHE_PREFIX = 'lingua-worlds-llm-';
export const LOCAL_MODEL_LOG_ID = 'local-model-download';
export const cacheNameOf = (entry: Pick<LocalModelEntry, 'id'>): string => LOCAL_MODEL_CACHE_PREFIX + entry.id;
/** Marker key: the file is in the cache AND matched this SHA-256. */
export const verifiedKey = (url: string, sha256: string): string => `${url}?lw-verified=${sha256}`;

export interface CacheLike {
  match(url: string): Promise<Response | undefined>;
  put(url: string, res: Response): Promise<void>;
  delete(url: string): Promise<boolean>;
}
export interface StoreEnv {
  openCache(name: string): Promise<CacheLike>;
  /** Whether the bucket exists (asking never creates it: reading the state must leave nothing behind). */
  hasCache(name: string): Promise<boolean>;
  deleteCache(name: string): Promise<boolean>;
  fetch(url: string, signal?: AbortSignal): Promise<Response>;
  /** Free space in MB (quota minus usage), if the browser tells. */
  freeStorageMb(): Promise<number | undefined>;
  /** Asks the browser to keep the data (as the app already does for its own storage). */
  persist(): Promise<void>;
  online(): boolean;
  log(row: RequestLogRow): Promise<void>;
  now(): number;
}

type Signal = NonNullable<Parameters<LocalModelHost['download']>[3]>;

function hostOf(url: string): string {
  return new URL(url).origin;
}

/** Plain-language check that a redirect target is on the allowed list (CSP says the same; this makes the failure clear). */
export function allowedHost(url: string): boolean {
  return LOCAL_MODEL_HOSTS.includes(hostOf(url));
}

export class LocalModelStore {
  constructor(private readonly env: StoreEnv) {}

  /** Every file present and verified. Reads the cache only; never the network. */
  async isDownloaded(entry: LocalModelEntry, build: LocalModelBuild): Promise<boolean> {
    try {
      if (!(await this.env.hasCache(cacheNameOf(entry)))) return false;
      const cache = await this.env.openCache(cacheNameOf(entry));
      for (const file of build.files) {
        const url = modelUrl(entry, file.path);
        if (!(await cache.match(verifiedKey(url, file.sha256))) || !(await cache.match(url))) return false;
      }
      return true;
    } catch {
      return false;
    }
  }

  async remove(entry: LocalModelEntry): Promise<void> {
    await this.env.deleteCache(cacheNameOf(entry));
  }

  /** Bytes of this build already on the device (verified files). */
  private async have(cache: CacheLike, entry: LocalModelEntry, build: LocalModelBuild): Promise<Set<string>> {
    const done = new Set<string>();
    for (const file of build.files) if (await cache.match(verifiedKey(modelUrl(entry, file.path), file.sha256))) done.add(file.path);
    return done;
  }

  async download(entry: LocalModelEntry, build: LocalModelBuild, onProgress: (p: LocalModelProgress) => void, signal?: Signal): Promise<void> {
    const env = this.env;
    const totalBytes = build.files.reduce((t, f) => t + f.bytes, 0);
    const cache = await env.openCache(cacheNameOf(entry));
    const done = await this.have(cache, entry, build);
    let doneBytes = build.files.filter((f) => done.has(f.path)).reduce((t, f) => t + f.bytes, 0);
    onProgress({ doneBytes, totalBytes });
    // free space first: nothing is requested when the files cannot fit
    const free = await env.freeStorageMb();
    const remaining = totalBytes - doneBytes;
    if (remaining > 0 && free !== undefined && free < storageNeededMb(remaining)) throw new LocalModelError('no-space');
    await env.persist().catch(() => undefined);
    for (const file of build.files) {
      if (done.has(file.path)) continue;
      if (signal?.aborted) throw new LocalModelError('aborted', file.path);
      const url = modelUrl(entry, file.path);
      const row = (status: RequestLogRow['status']): RequestLogRow => ({ ts: env.now(), providerId: LOCAL_MODEL_LOG_ID, purpose: `download language model ${entry.name}: ${file.path}`, origin: hostOf(url), method: 'GET', bytesOut: 0, status });
      let res: Response;
      try {
        res = await env.fetch(url, signal as AbortSignal | undefined);
      } catch (e) {
        await env.log(row('error'));
        if (signal?.aborted || (e as { name?: string })?.name === 'AbortError') throw new LocalModelError('aborted', file.path);
        throw new LocalModelError(env.online() ? 'blocked' : 'offline', file.path);
      }
      if (res.url && !allowedHost(res.url)) {
        await env.log(row('error'));
        throw new LocalModelError('blocked', file.path);
      }
      await env.log(row(res.ok ? res.status : res.status));
      if (!res.ok) throw new LocalModelError('http', file.path);
      const fileStart = doneBytes;
      const hasher = new Sha256();
      let size = 0;
      const note = (n: number) => {
        size += n;
        onProgress({ doneBytes: Math.min(totalBytes, fileStart + size), totalBytes });
      };
      const headers = { 'Content-Type': res.headers.get('Content-Type') ?? 'application/octet-stream' };
      try {
        if (res.body && typeof res.body.tee === 'function') {
          const [forCache, forHash] = res.body.tee();
          const hashing = (async () => {
            const reader = forHash.getReader();
            for (;;) {
              const { done: end, value } = await reader.read();
              if (end) break;
              hasher.update(value);
              note(value.byteLength);
            }
          })();
          await Promise.all([cache.put(url, new Response(forCache, { headers })), hashing]);
        } else {
          const bytes = new Uint8Array(await res.arrayBuffer());
          hasher.update(bytes);
          note(bytes.byteLength);
          await cache.put(url, new Response(bytes, { headers }));
        }
      } catch (e) {
        await cache.delete(url).catch(() => false);
        if (signal?.aborted || (e as { name?: string })?.name === 'AbortError') throw new LocalModelError('aborted', file.path);
        if ((e as { name?: string })?.name === 'QuotaExceededError') throw new LocalModelError('no-space', file.path);
        if (!env.online()) throw new LocalModelError('offline', file.path);
        // some browsers report a full disk as an internal error: space left below the file's size counts as "no space"
        const free = await env.freeStorageMb();
        throw new LocalModelError(free !== undefined && free * 1_000_000 < file.bytes * 1.1 ? 'no-space' : 'unknown', file.path, String(e));
      }
      if (size !== file.bytes || hasher.digest() !== file.sha256) {
        await cache.delete(url).catch(() => false);
        throw new LocalModelError('checksum', file.path);
      }
      await cache.put(verifiedKey(url, file.sha256), new Response('1'));
      doneBytes = fileStart + file.bytes;
      onProgress({ doneBytes, totalBytes });
    }
  }
}

/** The page's real environment (Cache Storage, fetch, storage estimate). `undefined` where a part is missing. */
export function browserStoreEnv(extra: { persist(): Promise<void>; log(row: RequestLogRow): Promise<void>; now(): number }): StoreEnv | undefined {
  if (typeof caches === 'undefined' || typeof fetch === 'undefined') return undefined;
  return {
    openCache: (name) => caches.open(name) as unknown as Promise<CacheLike>,
    hasCache: (name) => caches.has(name),
    deleteCache: (name) => caches.delete(name),
    // credentials omitted, no referrer: the request carries nothing from the learner
    fetch: (url, signal) => fetch(url, { cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', ...(signal ? { signal } : {}) }),
    freeStorageMb: async () => {
      try {
        const e = await navigator.storage?.estimate?.();
        return e?.quota !== undefined && e.usage !== undefined ? Math.floor((e.quota - e.usage) / 1_000_000) : undefined;
      } catch {
        return undefined;
      }
    },
    online: () => (typeof navigator === 'undefined' ? true : navigator.onLine !== false),
    ...extra,
  };
}
