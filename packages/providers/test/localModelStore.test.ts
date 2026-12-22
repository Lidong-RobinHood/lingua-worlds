// ADR-0095: the model store with a fake network and a fake Cache Storage (resume, bad hash, no space, removal).
import { describe, expect, it } from 'vitest';
import type { LocalModelBuild, LocalModelEntry, RequestLogRow } from '@lw/core';
import { LocalModelError, modelUrl } from '@lw/core';
import { LocalModelStore, Sha256, allowedHost, cacheNameOf, verifiedKey } from '../src/localllm';
import type { StoreEnv } from '../src/ai/localllm/ModelStore';

const enc = (s: string): Uint8Array<ArrayBuffer> => new Uint8Array(new TextEncoder().encode(s));
async function sha(b: Uint8Array<ArrayBuffer>): Promise<string> {
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', b)), (x) => x.toString(16).padStart(2, '0')).join('');
}

describe('Sha256', () => {
  it('matches Web Crypto for odd sizes and chunkings', async () => {
    for (const n of [0, 1, 55, 56, 63, 64, 65, 119, 120, 1000, 100_000]) {
      const data = new Uint8Array(n).map((_, i) => (i * 31 + 7) & 255);
      const h = new Sha256();
      for (let i = 0; i < n; i += 37) h.update(data.subarray(i, i + 37));
      expect(h.digest()).toBe(await sha(data));
    }
  });
  it('known vector', () => {
    expect(new Sha256().update(enc('abc')).digest()).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  });
});

class FakeCache {
  m = new Map<string, Uint8Array<ArrayBuffer>>();
  async match(u: string) {
    const b = this.m.get(u);
    return b ? new Response(b) : undefined;
  }
  async put(u: string, r: Response) {
    this.m.set(u, new Uint8Array(await r.arrayBuffer()));
  }
  async delete(u: string) {
    return this.m.delete(u);
  }
}

async function fixture(over: { corrupt?: string; freeMb?: number; online?: boolean; redirectTo?: string } = {}) {
  const a = enc('first file '.repeat(300));
  const b = enc('second file '.repeat(500));
  const files = { 'a.bin': a, 'b.bin': b };
  const build: LocalModelBuild = { backend: 'webgpu', dtype: 'q4f16', files: [{ path: 'a.bin', bytes: a.length, sha256: await sha(a) }, { path: 'b.bin', bytes: b.length, sha256: await sha(b) }] };
  const entry = { id: 'm1', name: 'Test model', repo: 'org/m1', revision: 'a'.repeat(40) } as LocalModelEntry;
  const caches = new Map<string, FakeCache>();
  const requests: string[] = [];
  const log: RequestLogRow[] = [];
  let persisted = 0;
  const env: StoreEnv = {
    openCache: async (n) => (caches.get(n) ?? caches.set(n, new FakeCache()).get(n)!),
    hasCache: async (n) => caches.has(n),
    deleteCache: async (n) => caches.delete(n),
    fetch: async (url) => {
      requests.push(url);
      if (over.online === false) throw new TypeError('offline');
      const path = url.split('/resolve/' + entry.revision + '/')[1]!;
      let body = files[path as keyof typeof files]!;
      if (over.corrupt === path) body = body.map((x) => x ^ 1);
      const res = new Response(body, { status: 200 });
      if (over.redirectTo) Object.defineProperty(res, 'url', { value: over.redirectTo });
      return res;
    },
    freeStorageMb: async () => over.freeMb,
    persist: async () => void persisted++,
    online: () => over.online !== false,
    log: async (r) => void log.push(r),
    now: () => 1,
  };
  return { store: new LocalModelStore(env), entry, build, caches, requests, log, persisted: () => persisted, files };
}

describe('LocalModelStore', () => {
  it('downloads, verifies, logs one row per file and reports progress', async () => {
    const f = await fixture();
    const seen: number[] = [];
    expect(await f.store.isDownloaded(f.entry, f.build)).toBe(false);
    await f.store.download(f.entry, f.build, (p) => seen.push(p.doneBytes));
    expect(await f.store.isDownloaded(f.entry, f.build)).toBe(true);
    expect(f.requests).toEqual(f.build.files.map((x) => modelUrl(f.entry, x.path)));
    expect(f.log.map((r) => [r.providerId, r.origin, r.status])).toEqual([['local-model-download', 'https://huggingface.co', 200], ['local-model-download', 'https://huggingface.co', 200]]);
    expect(f.persisted()).toBe(1);
    expect(seen.at(-1)).toBe(f.build.files.reduce((t, x) => t + x.bytes, 0));
    expect(seen).toEqual([...seen].sort((x, y) => x - y));
  });
  it('resumes per file: a file already verified is not requested again', async () => {
    const f = await fixture();
    await f.store.download(f.entry, f.build, () => undefined);
    const cache = f.caches.get(cacheNameOf(f.entry))!;
    const b = f.build.files[1]!;
    cache.m.delete(modelUrl(f.entry, b.path));
    cache.m.delete(verifiedKey(modelUrl(f.entry, b.path), b.sha256));
    f.requests.length = 0;
    expect(await f.store.isDownloaded(f.entry, f.build)).toBe(false);
    await f.store.download(f.entry, f.build, () => undefined);
    expect(f.requests).toEqual([modelUrl(f.entry, b.path)]);
    expect(await f.store.isDownloaded(f.entry, f.build)).toBe(true);
  });
  it('a file that does not match its SHA-256 is rejected and not kept', async () => {
    const f = await fixture({ corrupt: 'b.bin' });
    await expect(f.store.download(f.entry, f.build, () => undefined)).rejects.toMatchObject({ code: 'checksum', file: 'b.bin' });
    const cache = f.caches.get(cacheNameOf(f.entry))!;
    expect(cache.m.has(modelUrl(f.entry, 'b.bin'))).toBe(false);
    expect(await f.store.isDownloaded(f.entry, f.build)).toBe(false);
  });
  it('an unchecked file without its marker is not "ready"', async () => {
    const f = await fixture();
    const cache = (await (await fixture()).store.isDownloaded(f.entry, f.build), new FakeCache());
    f.caches.set(cacheNameOf(f.entry), cache);
    for (const x of f.build.files) await cache.put(modelUrl(f.entry, x.path), new Response('x'));
    expect(await f.store.isDownloaded(f.entry, f.build)).toBe(false);
  });
  it('asks for nothing when free space is too small', async () => {
    const f = await fixture({ freeMb: 1 });
    await expect(f.store.download(f.entry, f.build, () => undefined)).rejects.toMatchObject({ code: 'no-space' });
    expect(f.requests).toEqual([]);
    expect(f.log).toEqual([]);
  });
  it('says offline and logs the failed request', async () => {
    const f = await fixture({ online: false });
    await expect(f.store.download(f.entry, f.build, () => undefined)).rejects.toMatchObject({ code: 'offline' });
    expect(f.log[0]?.status).toBe('error');
  });
  it('refuses a redirect to a host that is not on the list', async () => {
    const f = await fixture({ redirectTo: 'https://evil.example/x' });
    await expect(f.store.download(f.entry, f.build, () => undefined)).rejects.toMatchObject({ code: 'blocked' });
    expect(allowedHost('https://us.aws.cdn.hf.co/x')).toBe(true);
    expect(allowedHost('https://evil.example/x')).toBe(false);
  });
  it('stops on abort', async () => {
    const f = await fixture();
    await expect(f.store.download(f.entry, f.build, () => undefined, { aborted: true })).rejects.toBeInstanceOf(LocalModelError);
    expect(f.requests).toEqual([]);
  });
  it('removal deletes the whole model bucket', async () => {
    const f = await fixture();
    await f.store.download(f.entry, f.build, () => undefined);
    await f.store.remove(f.entry);
    expect(f.caches.has(cacheNameOf(f.entry))).toBe(false);
    expect(await f.store.isDownloaded(f.entry, f.build)).toBe(false);
  });
});
