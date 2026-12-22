// Page side of the language-model worker (ADR-0095): starts it on first use, streams the reply, aborts, and lets the
// model go (the worker is ended, which frees the memory) when idle, when the app has been in the background for a
// while, after a memory failure or a lost graphics device. Browsers give no "memory pressure" event, so those two
// failure signals and the background rule are what "unload on memory pressure" means here.
import type { LocalModelBuild, LocalModelEntry } from '@lw/core';
import { EngineError } from './protocol';
import type { GenerateRequest, LlmEngine, LlmReply, LlmRequest } from './protocol';

export interface WorkerLike {
  postMessage(m: LlmRequest): void;
  terminate(): void;
  onmessage: ((ev: { data: LlmReply }) => void) | null;
  onerror: ((ev: unknown) => void) | null;
}

export interface EngineConfig {
  entry: Pick<LocalModelEntry, 'repo' | 'revision' | 'id'>;
  build: Pick<LocalModelBuild, 'backend' | 'dtype'>;
  cache: string;
  runtimeCache: string;
  runtimeKey: string;
  runtimeMjsKey: string;
  /** Same-origin folder used as the runtime path prefix (nothing is requested from it when the binary is in the cache). */
  base: string;
  createWorker(): WorkerLike;
  idleMs: number;
  /** Ms in the background before the model is let go (0 = never). */
  backgroundMs?: number;
  /** Called after an unload the engine decided itself (idle, background, memory, lost device). */
  onUnloaded?(why: 'idle' | 'background' | 'memory' | 'gpu-lost' | 'error'): void;
}

interface Waiter {
  push(r: LlmReply): void;
}

export class WorkerLlmEngine implements LlmEngine {
  private worker: WorkerLike | undefined;
  private loaded: Promise<void> | undefined;
  private seq = 0;
  private readonly waiting = new Map<number, Waiter>();
  private idle: ReturnType<typeof setTimeout> | undefined;
  private bg: ReturnType<typeof setTimeout> | undefined;
  private running = 0;
  private visibilityOff: (() => void) | undefined;

  constructor(
    private readonly cfg: EngineConfig,
    doc: { visibilityState?: string; addEventListener?(t: 'visibilitychange', f: () => void): void; removeEventListener?(t: 'visibilitychange', f: () => void): void } | undefined = typeof document === 'undefined' ? undefined : document,
  ) {
    if (cfg.backgroundMs && doc?.addEventListener) {
      const on = () => {
        clearTimeout(this.bg);
        if (doc.visibilityState === 'hidden' && this.worker && !this.running) this.bg = setTimeout(() => void this.drop('background'), cfg.backgroundMs);
      };
      doc.addEventListener('visibilitychange', on);
      this.visibilityOff = () => doc.removeEventListener?.('visibilitychange', on);
    }
  }

  get isLoaded(): boolean {
    return !!this.worker;
  }

  private send(req: LlmRequest): void {
    this.worker!.postMessage(req);
  }

  private async drop(why: 'idle' | 'background' | 'memory' | 'gpu-lost' | 'error'): Promise<void> {
    await this.unload();
    this.cfg.onUnloaded?.(why);
  }

  async unload(): Promise<void> {
    clearTimeout(this.idle);
    clearTimeout(this.bg);
    const w = this.worker;
    this.worker = undefined;
    this.loaded = undefined;
    w?.terminate();
    for (const x of this.waiting.values()) x.push({ id: 0, type: 'error', code: 'aborted' });
    this.waiting.clear();
  }

  /** Ends the engine for good (the page is leaving or the model was removed). */
  async dispose(): Promise<void> {
    this.visibilityOff?.();
    await this.unload();
  }

  private ensure(): Promise<void> {
    if (this.loaded) return this.loaded;
    const worker = this.cfg.createWorker();
    this.worker = worker;
    worker.onmessage = (ev) => {
      const r = ev.data;
      if (r.type === 'lost') return void this.drop('gpu-lost');
      this.waiting.get(r.id)?.push(r);
    };
    worker.onerror = () => void this.drop('error');
    const id = ++this.seq;
    const c = this.cfg;
    this.loaded = new Promise<void>((resolve, reject) => {
      this.waiting.set(id, {
        push: (r) => {
          this.waiting.delete(id);
          if (r.type === 'ok') resolve();
          else if (r.type === 'error') reject(new EngineError(r.code, r.detail));
        },
      });
      this.send({ id, type: 'load', cache: c.cache, runtimeCache: c.runtimeCache, runtimeKey: c.runtimeKey, runtimeMjsKey: c.runtimeMjsKey, repo: c.entry.repo, revision: c.entry.revision, dtype: c.build.dtype, backend: c.build.backend, base: c.base });
    }).catch(async (e: unknown) => {
      await this.unload();
      throw e;
    });
    return this.loaded;
  }

  async *generate(req: GenerateRequest): AsyncIterable<string> {
    if (req.signal?.aborted) throw new EngineError('aborted');
    clearTimeout(this.idle);
    clearTimeout(this.bg);
    this.running++;
    let id = 0;
    const queue: LlmReply[] = [];
    let wake: (() => void) | undefined;
    const onAbort = () => {
      if (id) this.worker?.postMessage({ id, type: 'abort' });
    };
    req.signal?.addEventListener?.('abort', onAbort);
    try {
      await this.ensure();
      if (req.signal?.aborted) throw new EngineError('aborted');
      id = ++this.seq;
      this.waiting.set(id, {
        push: (r) => {
          queue.push(r);
          wake?.();
        },
      });
      this.send({ id, type: 'generate', messages: req.messages, maxNewTokens: req.maxNewTokens, temperature: req.temperature });
      for (;;) {
        while (!queue.length) await new Promise<void>((r) => (wake = r));
        const r = queue.shift()!;
        if (r.type === 'delta') yield r.text;
        else if (r.type === 'done') break;
        else if (r.type === 'error') {
          if (r.code === 'memory') await this.drop('memory');
          throw new EngineError(r.code, r.detail);
        }
      }
      if (req.signal?.aborted) throw new EngineError('aborted');
    } finally {
      this.running--;
      this.waiting.delete(id);
      req.signal?.removeEventListener?.('abort', onAbort);
      if (this.worker) this.idle = setTimeout(() => void this.drop('idle'), this.cfg.idleMs);
    }
  }
}
