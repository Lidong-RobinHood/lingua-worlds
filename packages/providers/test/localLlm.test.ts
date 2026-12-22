// ADR-0095: the LLM adapter, the thinking filter, the capability probe and the worker engine, all with fakes.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ProviderError } from '@lw/core';
import { EngineError, LocalLLM, ThinkingFilter, WorkerLlmEngine, detectDevice, stripThinking } from '../src/localllm';
import type { LlmEngine } from '../src/localllm';
import type { LlmReply, LlmRequest } from '../src/ai/localllm/protocol';
import type { WorkerLike } from '../src/ai/localllm/Engine';

const collect = async (it: AsyncIterable<{ delta: string }>) => {
  let s = '';
  for await (const d of it) s += d.delta;
  return s;
};
const scripted = (pieces: string[], fail?: EngineError): LlmEngine => ({
  async *generate() {
    for (const p of pieces) yield p;
    if (fail) throw fail;
  },
  unload: async () => undefined,
});
const REQ = { system: 'Be Marta.', messages: [{ role: 'user' as const, content: 'Hola' }] };

describe('thinking', () => {
  it('strips complete and unfinished thinking blocks', () => {
    expect(stripThinking('<think>\nhmm\n</think>\n\nHola')).toBe('Hola');
    expect(stripThinking('Hola<think>never ends')).toBe('Hola');
  });
  it('streams only what may be shown', () => {
    const f = new ThinkingFilter();
    const out = ['<th', 'ink>plan', '</think>', '\n\nHo', 'la'].map((p) => f.push(p)).join('');
    expect(out).toBe('Hola');
    const g = new ThinkingFilter();
    expect(['a <', 'b'].map((p) => g.push(p)).join('')).toBe('a <b');
  });
});

describe('LocalLLM', () => {
  it('is local, needs no key, and labels itself "may be wrong"', () => {
    const m = new LocalLLM({ name: 'Qwen3.5 2B' }, scripted([])).meta;
    expect(m.privacy).toBe('local');
    expect(m.needsKey).toBe(false);
    expect(m.endpoints).toEqual([]);
    expect(m.label).toMatch(/may be wrong/);
  });
  it('streams the reply without thinking', async () => {
    const llm = new LocalLLM({ name: 'x' }, scripted(['<think>x</think>', 'Dos ', 'naranjas.']));
    expect(await collect(llm.chat(REQ))).toBe('Dos naranjas.');
  });
  it('never does structured output, corrections or reports', async () => {
    const llm = new LocalLLM({ name: 'x' }, scripted(['{}']));
    await expect(llm.complete({ system: '', user: '', jsonSchema: {}, parse: (x) => x })).rejects.toMatchObject({ code: 'unknown', message: 'chat-only' });
  });
  it('maps engine failures to provider errors', async () => {
    await expect(collect(new LocalLLM({ name: 'x' }, scripted([], new EngineError('memory'))).chat(REQ))).rejects.toMatchObject({ code: 'offline', message: 'memory' });
    await expect(collect(new LocalLLM({ name: 'x' }, scripted([], new EngineError('aborted'))).chat(REQ))).rejects.toMatchObject({ code: 'aborted' });
  });
  it('times out and says so', async () => {
    const hang: LlmEngine = {
      generate: (r) => ({
        [Symbol.asyncIterator]: () => ({
          next: async () => {
            await new Promise<void>((res) => r.signal?.addEventListener?.('abort', () => res()));
            throw new EngineError('aborted');
          },
        }),
      }),
      unload: async () => undefined,
    };
    await expect(collect(new LocalLLM({ name: 'x' }, hang, { timeoutMs: 20 }).chat(REQ))).rejects.toMatchObject({ code: 'offline', message: 'timeout' });
  });
  it('aborts at once when the caller already aborted', async () => {
    const c = new AbortController();
    c.abort();
    await expect(collect(new LocalLLM({ name: 'x' }, scripted(['a'])).chat({ ...REQ, signal: c.signal }))).rejects.toBeInstanceOf(ProviderError);
  });
});

describe('detectDevice', () => {
  const gpu = (f16: boolean, buf: number) => ({ requestAdapter: async () => ({ features: { has: (x: string) => f16 && x === 'shader-f16' }, limits: { maxBufferSize: buf * 1e6, maxStorageBufferBindingSize: buf * 1e6 } }) });
  it('reads adapter features and limits, memory and storage', async () => {
    const d = await detectDevice({ gpu: gpu(true, 2000), deviceMemory: 8, userAgent: 'x', storage: { estimate: async () => ({ quota: 10e9, usage: 1e9 }) } });
    expect(d.webgpu).toEqual({ available: true, shaderF16: true, maxBufferMb: 2000 });
    expect(d.deviceMemoryGb).toBe(8);
    expect(d.freeStorageMb).toBe(9000);
    expect(d.mobileOs).toBeUndefined();
  });
  it('no adapter, an iPhone', async () => {
    const d = await detectDevice({ gpu: { requestAdapter: async () => null }, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)' });
    expect(d.webgpu.available).toBe(false);
    expect(d.mobileOs).toBe('ios');
  });
  it('an iPad that calls itself a Mac, an Android phone, a failing adapter call', async () => {
    expect((await detectDevice({ platform: 'MacIntel', maxTouchPoints: 5, userAgent: 'Mac' })).mobileOs).toBe('ios');
    expect((await detectDevice({ userAgent: 'Linux; Android 14' })).mobileOs).toBe('android');
    expect((await detectDevice({ gpu: { requestAdapter: async () => Promise.reject(new Error('x')) } })).webgpu.available).toBe(false);
  });
});

describe('WorkerLlmEngine', () => {
  class FakeWorker implements WorkerLike {
    onmessage: ((ev: { data: LlmReply }) => void) | null = null;
    onerror: ((ev: unknown) => void) | null = null;
    sent: LlmRequest[] = [];
    terminated = false;
    behaviour: (m: LlmRequest, w: FakeWorker) => void = (m, w) => {
      if (m.type === 'load') w.reply({ id: m.id, type: 'ok' });
      if (m.type === 'generate') {
        w.reply({ id: m.id, type: 'delta', text: 'Ho' });
        w.reply({ id: m.id, type: 'delta', text: 'la' });
        w.reply({ id: m.id, type: 'done' });
      }
    };
    reply(r: LlmReply) {
      queueMicrotask(() => this.onmessage?.({ data: r }));
    }
    postMessage(m: LlmRequest) {
      this.sent.push(m);
      this.behaviour(m, this);
    }
    terminate() {
      this.terminated = true;
    }
  }
  const make = (w: FakeWorker, over: { idleMs?: number; onUnloaded?: (why: string) => void } = {}) =>
    new WorkerLlmEngine({ entry: { id: 'm', repo: 'o/m', revision: 'r' }, build: { backend: 'webgpu', dtype: 'q4f16' }, cache: 'c', runtimeCache: 'rc', runtimeKey: 'k', runtimeMjsKey: 'k2', base: 'b/', createWorker: () => w, idleMs: over.idleMs ?? 1000, ...(over.onUnloaded ? { onUnloaded: over.onUnloaded } : {}) }, undefined);
  const gen = async (e: WorkerLlmEngine, signal?: { aborted: boolean }) => {
    let s = '';
    for await (const p of e.generate({ messages: [{ role: 'user', content: 'x' }], maxNewTokens: 5, temperature: 0, ...(signal ? { signal } : {}) })) s += p;
    return s;
  };
  afterEach(() => vi.useRealTimers());

  it('loads once, streams, and sends the pinned model', async () => {
    const w = new FakeWorker();
    const e = make(w);
    expect(await gen(e)).toBe('Hola');
    expect(await gen(e)).toBe('Hola');
    expect(w.sent.filter((m) => m.type === 'load')).toHaveLength(1);
    expect(w.sent[0]).toMatchObject({ type: 'load', repo: 'o/m', revision: 'r', dtype: 'q4f16', backend: 'webgpu' });
    await e.dispose();
  });
  it('lets the model go after the idle time', async () => {
    vi.useFakeTimers();
    const w = new FakeWorker();
    const why: string[] = [];
    const e = make(w, { idleMs: 500, onUnloaded: (x) => why.push(x) });
    const p = gen(e);
    await vi.advanceTimersByTimeAsync(0);
    await p;
    expect(e.isLoaded).toBe(true);
    await vi.advanceTimersByTimeAsync(600);
    expect(e.isLoaded).toBe(false);
    expect(w.terminated).toBe(true);
    expect(why).toEqual(['idle']);
  });
  it('a memory failure unloads the model and says so', async () => {
    const w = new FakeWorker();
    w.behaviour = (m, x) => {
      if (m.type === 'load') x.reply({ id: m.id, type: 'ok' });
      if (m.type === 'generate') x.reply({ id: m.id, type: 'error', code: 'memory' });
    };
    const why: string[] = [];
    const e = make(w, { onUnloaded: (x) => why.push(x) });
    await expect(gen(e)).rejects.toMatchObject({ code: 'memory' });
    expect(e.isLoaded).toBe(false);
    expect(why).toEqual(['memory']);
  });
  it('a lost graphics device unloads the model', async () => {
    const w = new FakeWorker();
    const why: string[] = [];
    const e = make(w, { onUnloaded: (x) => why.push(x) });
    await gen(e);
    w.onmessage?.({ data: { id: 0, type: 'lost' } });
    await new Promise((r) => setTimeout(r, 0));
    expect(e.isLoaded).toBe(false);
    expect(why).toEqual(['gpu-lost']);
  });
  it('a failed load reports the code and leaves nothing running', async () => {
    const w = new FakeWorker();
    w.behaviour = (m, x) => m.type === 'load' && x.reply({ id: m.id, type: 'error', code: 'not-downloaded' });
    const e = make(w);
    await expect(gen(e)).rejects.toMatchObject({ code: 'not-downloaded' });
    expect(e.isLoaded).toBe(false);
  });
  it('abort is sent to the worker', async () => {
    const w = new FakeWorker();
    const sig = { aborted: false, listeners: [] as (() => void)[], addEventListener(_t: 'abort', f: () => void) { this.listeners.push(f); }, removeEventListener() {} };
    w.behaviour = (m, x) => {
      if (m.type === 'load') x.reply({ id: m.id, type: 'ok' });
      if (m.type === 'generate') {
        sig.aborted = true;
        sig.listeners.forEach((f) => f());
        x.reply({ id: m.id, type: 'done' });
      }
    };
    const e = make(w);
    await expect(gen(e, sig)).rejects.toMatchObject({ code: 'aborted' });
    expect(w.sent.some((m) => m.type === 'abort')).toBe(true);
    await e.dispose();
  });
});
