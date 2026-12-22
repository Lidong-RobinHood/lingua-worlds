// ADR-0095: the providers side of the downloadable models: device facts, the model store, the runtime file (served by
// the app itself, same origin), and one engine per model that is in use. Everything is lazy (own chunk); nothing here
// runs before the learner opens Settings → AI or starts a chat with a downloaded model.
import type { DeviceProfile, LLM, LocalModelBuild, LocalModelEntry, LocalModelHost, LocalModelProgress } from '@lw/core';
import { LOCAL_MODEL_IDLE_MS, LOCAL_RUNTIME_BYTES, LocalModelError } from '@lw/core';
import { detectDevice } from './capability';
import { WorkerLlmEngine } from './Engine';
import { LocalLLM } from './LocalLLM';
import { LocalModelStore, cacheNameOf } from './ModelStore';
import type { StoreEnv } from './ModelStore';

export const LOCAL_RUNTIME_CACHE = 'lingua-worlds-llm-runtime';

export interface HostDeps {
  env: StoreEnv;
  /** Absolute URL of the runtime `.wasm` the app serves (same origin). */
  runtimeUrl: string;
  /** Absolute URL of the runtime's loader script (same origin). */
  runtimeMjsUrl: string;
  /** Absolute URL of the folder next to it (runtime path prefix). */
  runtimeBase: string;
  createWorker(): ConstructorParameters<typeof WorkerLlmEngine>[0]['createWorker'] extends () => infer W ? W : never;
  device?(): Promise<DeviceProfile>;
}

export class BrowserLocalModelHost implements LocalModelHost {
  private readonly store: LocalModelStore;
  private engine: { id: string; engine: WorkerLlmEngine } | undefined;

  constructor(private readonly d: HostDeps) {
    this.store = new LocalModelStore(d.env);
  }

  device(): Promise<DeviceProfile> {
    return this.d.device ? this.d.device() : detectDevice();
  }

  private async runtimePresent(): Promise<boolean> {
    try {
      if (!(await this.d.env.hasCache(LOCAL_RUNTIME_CACHE))) return false;
      const cache = await this.d.env.openCache(LOCAL_RUNTIME_CACHE);
      return !!(await cache.match(this.d.runtimeUrl)) && !!(await cache.match(this.d.runtimeMjsUrl));
    } catch {
      return false;
    }
  }

  async isDownloaded(entry: LocalModelEntry, build: LocalModelBuild): Promise<boolean> {
    return (await this.store.isDownloaded(entry, build)) && (await this.runtimePresent());
  }

  /** The runtime (WebAssembly + loader script) comes from the app's own site: no third party, no log row. */
  private async ensureRuntime(onBytes: (n: number) => void, signal?: AbortSignal): Promise<void> {
    if (await this.runtimePresent()) return void onBytes(LOCAL_RUNTIME_BYTES);
    const { env } = this.d;
    let done = 0;
    for (const [url, type] of [[this.d.runtimeUrl, 'application/wasm'], [this.d.runtimeMjsUrl, 'text/javascript']] as const) {
      let res: Response;
      try {
        res = await env.fetch(url, signal);
      } catch {
        throw new LocalModelError(env.online() ? 'unknown' : 'offline');
      }
      if (!res.ok) throw new LocalModelError('http', 'runtime');
      const buf = await res.arrayBuffer();
      done += buf.byteLength;
      onBytes(Math.min(done, LOCAL_RUNTIME_BYTES));
      try {
        await (await env.openCache(LOCAL_RUNTIME_CACHE)).put(url, new Response(buf, { headers: { 'Content-Type': type } }));
      } catch {
        throw new LocalModelError('no-space');
      }
    }
  }

  async download(entry: LocalModelEntry, build: LocalModelBuild, onProgress: (p: LocalModelProgress) => void, signal?: Parameters<LocalModelHost['download']>[3]): Promise<void> {
    const modelBytes = build.files.reduce((t, f) => t + f.bytes, 0);
    const totalBytes = modelBytes + LOCAL_RUNTIME_BYTES;
    // model files first (the big part, and the one that checks free space); the small runtime file last
    await this.store.download(entry, build, (p) => onProgress({ doneBytes: p.doneBytes, totalBytes }), signal);
    await this.ensureRuntime((n) => onProgress({ doneBytes: modelBytes + n, totalBytes }), signal as AbortSignal | undefined);
    onProgress({ doneBytes: totalBytes, totalBytes });
  }

  async remove(entry: LocalModelEntry): Promise<void> {
    if (this.engine?.id === entry.id) await this.unload();
    await this.store.remove(entry);
  }

  /** Removes the shared runtime file once no model is left (called by the facade). */
  async removeRuntime(): Promise<void> {
    await this.d.env.deleteCache(LOCAL_RUNTIME_CACHE);
  }

  async unload(): Promise<void> {
    const e = this.engine;
    this.engine = undefined;
    await e?.engine.dispose();
  }

  /** The chat adapter for a downloaded model (one engine at a time: asking for another one ends the first). */
  llm(entry: LocalModelEntry, build: LocalModelBuild, opts: { timeoutMs?: number } = {}): LLM {
    if (this.engine?.id !== entry.id) {
      void this.engine?.engine.dispose();
      this.engine = {
        id: entry.id,
        engine: new WorkerLlmEngine({ entry, build, cache: cacheNameOf(entry), runtimeCache: LOCAL_RUNTIME_CACHE, runtimeKey: this.d.runtimeUrl, runtimeMjsKey: this.d.runtimeMjsUrl, base: this.d.runtimeBase, createWorker: this.d.createWorker, idleMs: LOCAL_MODEL_IDLE_MS, backgroundMs: 60_000 }),
      };
    }
    return new LocalLLM(entry, this.engine.engine, opts);
  }
}
