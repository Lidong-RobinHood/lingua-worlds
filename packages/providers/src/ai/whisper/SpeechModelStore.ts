// Where the on-device speech model lives (ADR-0055): downloaded from the app's own site (`packs/speech/<id>/`,
// same origin, ADR-0046) only when the learner taps "Download", checked against the SHA-256 values of its
// `model.json`, and kept in a Cache Storage bucket with the app's prefix. No third-party call; "Delete all
// data" removes the bucket with every other `lingua-worlds` cache.
import type { LocalSpeechModelStatus } from '@lw/core';
import type { WhisperManifest } from './decode';

export const SPEECH_CACHE = 'lingua-worlds-speech';
export const MANIFEST_FILE = 'model.json';

export class SpeechModelError extends Error {
  constructor(public readonly code: 'not-published' | 'offline' | 'checksum' | 'no-space' | 'unsupported') {
    super(code);
  }
}

interface CacheLike {
  match(url: string): Promise<Response | undefined>;
  put(url: string, res: Response): Promise<void>;
  delete(url: string): Promise<boolean>;
}
/** Everything the store takes from the browser (replaced in tests). */
export interface StoreEnv {
  openCache(name: string): Promise<CacheLike>;
  deleteCache(name: string): Promise<boolean>;
  fetch(url: string): Promise<Response>;
  sha256(data: ArrayBuffer): Promise<string>;
}

async function subtleSha256(data: ArrayBuffer): Promise<string> {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', data));
  return Array.from(d, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function browserStoreEnv(): StoreEnv | undefined {
  if (typeof caches === 'undefined' || typeof fetch === 'undefined' || typeof crypto === 'undefined' || !crypto.subtle) return undefined;
  return {
    openCache: (name) => caches.open(name) as unknown as Promise<CacheLike>,
    deleteCache: (name) => caches.delete(name),
    // same-origin static read of the app's own files (ADR-0046); `no-store`: the copy is kept in our own bucket
    fetch: (url) => fetch(url, { cache: 'no-store', credentials: 'omit' }),
    sha256: subtleSha256,
  };
}

export interface ModelLocation {
  /** Folder of the model on our own site, with a trailing slash. */
  base: string;
  /** Other same-origin files the engine needs (the WebAssembly runtime). */
  extra: readonly string[];
  /** Shown before the download, when `model.json` has not been read yet. */
  approxBytes: number;
}

async function readAll(res: Response, onChunk: (n: number) => void): Promise<ArrayBuffer> {
  const reader = res.body?.getReader?.();
  if (!reader) {
    const buf = await res.arrayBuffer();
    onChunk(buf.byteLength);
    return buf;
  }
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    size += value.byteLength;
    onChunk(value.byteLength);
  }
  const out = new Uint8Array(size);
  let at = 0;
  for (const c of chunks) {
    out.set(c, at);
    at += c.byteLength;
  }
  return out.buffer;
}

export class SpeechModelStore {
  constructor(
    readonly loc: ModelLocation,
    private readonly env: StoreEnv | undefined = browserStoreEnv(),
    private readonly cacheName = SPEECH_CACHE,
  ) {}

  private async manifest(cache: CacheLike): Promise<WhisperManifest | undefined> {
    const res = await cache.match(this.loc.base + MANIFEST_FILE);
    if (!res) return undefined;
    try {
      return (await res.json()) as WhisperManifest;
    } catch {
      return undefined;
    }
  }

  /** Reads the Cache only: asking for the status never touches the network. */
  async status(): Promise<LocalSpeechModelStatus> {
    if (!this.env) return { state: 'unsupported', bytes: 0 };
    try {
      const cache = await this.env.openCache(this.cacheName);
      const m = await this.manifest(cache);
      if (!m) return { state: 'missing', bytes: this.loc.approxBytes };
      for (const url of [...m.files.map((f) => this.loc.base + f.name), ...this.loc.extra]) if (!(await cache.match(url))) return { state: 'missing', bytes: this.loc.approxBytes };
      return { state: 'ready', bytes: m.files.reduce((t, f) => t + f.bytes, 0) };
    } catch {
      return { state: 'unsupported', bytes: 0 };
    }
  }

  /**
   * Downloads what is not on the device yet. Every weight file must match its SHA-256; `model.json` is stored
   * last, so an interrupted download is never mistaken for a complete model (and resumes file by file).
   */
  async download(onProgress?: (done: number, total: number) => void): Promise<void> {
    const env = this.env;
    if (!env) throw new SpeechModelError('unsupported');
    const cache = await env.openCache(this.cacheName);
    let manifestRes: Response;
    try {
      manifestRes = await env.fetch(this.loc.base + MANIFEST_FILE);
    } catch {
      throw new SpeechModelError('offline');
    }
    if (!manifestRes.ok) throw new SpeechModelError('not-published');
    const manifestText = await manifestRes.text();
    let m: WhisperManifest;
    try {
      m = JSON.parse(manifestText) as WhisperManifest;
      if (!Array.isArray(m.files)) throw new Error('shape');
    } catch {
      throw new SpeechModelError('not-published'); // e.g. the app shell answered instead of the file
    }
    const items: { url: string; bytes: number; sha256?: string }[] = [...m.files.map((f) => ({ url: this.loc.base + f.name, bytes: f.bytes, sha256: f.sha256 })), ...this.loc.extra.map((url) => ({ url, bytes: 0 }))];
    const known = items.reduce((t, i) => t + i.bytes, 0);
    const total = Math.max(known, this.loc.approxBytes);
    let done = 0;
    onProgress?.(0, total);
    for (const item of items) {
      if (await cache.match(item.url)) {
        done += item.bytes;
        onProgress?.(Math.min(done, total), total);
        continue;
      }
      let res: Response;
      try {
        res = await env.fetch(item.url);
      } catch {
        throw new SpeechModelError('offline');
      }
      if (!res.ok) throw new SpeechModelError('not-published');
      let data: ArrayBuffer;
      try {
        data = await readAll(res, (n) => {
          done += n;
          onProgress?.(Math.min(done, total), total);
        });
      } catch {
        throw new SpeechModelError('offline');
      }
      if (item.sha256 && (await env.sha256(data)) !== item.sha256) throw new SpeechModelError('checksum');
      try {
        await cache.put(item.url, new Response(data, { headers: { 'Content-Type': res.headers.get('Content-Type') ?? 'application/octet-stream', 'Content-Length': String(data.byteLength) } }));
      } catch {
        throw new SpeechModelError('no-space');
      }
    }
    await cache.put(this.loc.base + MANIFEST_FILE, new Response(manifestText, { headers: { 'Content-Type': 'application/json' } }));
    onProgress?.(total, total);
  }

  async remove(): Promise<void> {
    await this.env?.deleteCache(this.cacheName);
  }
}
