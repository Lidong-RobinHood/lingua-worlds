// ADR-0095: "Remove frees everything" and "nothing before the tap", checked on the real host with a fake Cache Storage
// and a fake network: the list of caches (and what the storage estimate would count) is empty after removal.
import { describe, expect, it } from 'vitest';
import type { LocalModelBuild, LocalModelEntry } from '@lw/core';
import { LOCAL_RUNTIME_BYTES, modelUrl } from '@lw/core';
import { BrowserLocalModelHost } from '../src/ai/localllm/LocalModelHost';
import type { StoreEnv } from '../src/ai/localllm/ModelStore';

async function sha(b: Uint8Array<ArrayBuffer>): Promise<string> {
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', b)), (x) => x.toString(16).padStart(2, '0')).join('');
}
class Cache {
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

async function fixture() {
  const body = new Uint8Array(new TextEncoder().encode('weights '.repeat(400)));
  const entry = { id: 'm1', name: 'Test', repo: 'o/m', revision: 'b'.repeat(40) } as LocalModelEntry;
  const build: LocalModelBuild = { backend: 'wasm', dtype: 'q4', files: [{ path: 'w.bin', bytes: body.length, sha256: await sha(body) }] };
  const caches = new Map<string, Cache>();
  const requested: string[] = [];
  const env: StoreEnv = {
    openCache: async (n) => caches.get(n) ?? caches.set(n, new Cache()).get(n)!,
    hasCache: async (n) => caches.has(n),
    deleteCache: async (n) => caches.delete(n),
    fetch: async (u) => (requested.push(u), new Response(u.endsWith('.wasm') ? new Uint8Array(10) : body)),
    freeStorageMb: async () => 100_000,
    persist: async () => undefined,
    online: () => true,
    log: async () => undefined,
    now: () => 1,
  };
  const host = new BrowserLocalModelHost({ env, runtimeUrl: 'http://app/assets/rt.wasm', runtimeMjsUrl: 'http://app/assets/rt.mjs', runtimeBase: 'http://app/assets/', createWorker: () => { throw new Error('no worker in this test'); } });
  const stored = () => [...caches.values()].reduce((t, c) => t + c.m.size, 0);
  return { host, entry, build, caches, requested, stored };
}

describe('BrowserLocalModelHost', () => {
  it('stores nothing and requests nothing until download is called', async () => {
    const f = await fixture();
    expect(await f.host.isDownloaded(f.entry, f.build)).toBe(false);
    await f.host.device().catch(() => undefined);
    expect(f.requested).toEqual([]);
    expect(f.stored()).toBe(0);
    expect([...f.caches.keys()]).toEqual([]);
  });
  it('download = model files + runtime (own site, last); progress ends at the total', async () => {
    const f = await fixture();
    let last = { doneBytes: 0, totalBytes: 0 };
    await f.host.download(f.entry, f.build, (p) => (last = p));
    expect(await f.host.isDownloaded(f.entry, f.build)).toBe(true);
    expect(f.requested).toEqual([modelUrl(f.entry, 'w.bin'), 'http://app/assets/rt.wasm', 'http://app/assets/rt.mjs']);
    expect(last.doneBytes).toBe(last.totalBytes);
    expect(last.totalBytes).toBe(f.build.files[0]!.bytes + LOCAL_RUNTIME_BYTES);
  });
  it('remove + removeRuntime leave no cache bucket behind', async () => {
    const f = await fixture();
    await f.host.download(f.entry, f.build, () => undefined);
    expect(f.stored()).toBeGreaterThan(0);
    await f.host.remove(f.entry);
    await f.host.removeRuntime();
    expect(f.caches.size).toBe(0);
    expect(await f.host.isDownloaded(f.entry, f.build)).toBe(false);
  });
});
