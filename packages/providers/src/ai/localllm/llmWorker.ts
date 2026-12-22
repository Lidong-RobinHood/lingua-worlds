// Web Worker of the on-device language model (ADR-0095). It reads the model files from the Cache Storage bucket the
// learner's download filled and NEVER touches the network: `env.fetch` is replaced by a function that refuses, so a
// missing file fails clearly instead of going to Hugging Face. The runtime is transformers.js (web build) on
// onnxruntime-web: WebGPU when the device has it, WebAssembly (one thread: GitHub Pages cannot send the headers that
// threads need) otherwise.
import { InterruptableStoppingCriteria, TextStreamer, env, pipeline } from '@huggingface/transformers';
import type { LlmReply, LlmRequest } from './protocol';

const post = (r: LlmReply): void => (self as unknown as { postMessage(m: LlmReply): void }).postMessage(r);

type Generator = Awaited<ReturnType<typeof pipeline>> & { tokenizer: ConstructorParameters<typeof TextStreamer>[0] };
let generator: Generator | undefined;
let stopping: InterruptableStoppingCriteria | undefined;
let busy = false;
/** Files the library asked for that are not on the device (named in the error, to make a gap in the file list easy to find). */
const misses: string[] = [];
const pinned = (key: string, revision: string): string => key.replace(/^(https:\/\/huggingface\.co\/[^/]+\/[^/]+\/resolve\/)[^/]+(\/.+)$/, `$1${revision}$2`);

const looksLikeMemory = (e: unknown): boolean => /out of memory|allocation|memory access out of bounds|buffer.*(size|limit)|OOM|RangeError|Array buffer allocation/i.test(e instanceof Error ? `${e.name} ${e.message}` : String(e));

async function load(m: Extract<LlmRequest, { type: 'load' }>): Promise<void> {
  const cache = await caches.open(m.cache);
  const runtimeCache = await caches.open(m.runtimeCache);
  const runtime = await runtimeCache.match(m.runtimeKey);
  const loader = await runtimeCache.match(m.runtimeMjsKey);
  if (!runtime || !loader) throw new Error('not-downloaded');
  env.allowLocalModels = false;
  env.allowRemoteModels = true; // the model id is a repository path; every file is answered from our own cache below
  env.useBrowserCache = false;
  env.useCustomCache = true;
  env.customCache = {
    match: async (key: string) => {
      // the library asks for some files (the config) at `main` whatever revision was given: always answer with the pinned one
      const hit = await cache.match(pinned(key, m.revision));
      if (!hit) misses.push(key);
      return hit;
    },
    put: async () => undefined,
  } as unknown as typeof env.customCache;
  env.useWasmCache = false;
  env.fetch = async (u: unknown) => {
    throw new Error(`network-blocked: ${String(u)}`);
  };
  const ort = env.backends.onnx as { wasm: { wasmBinary?: ArrayBuffer; wasmPaths?: string | object; numThreads?: number; proxy?: boolean } };
  ort.wasm.wasmBinary = await runtime.arrayBuffer();
  // the loader script comes from the cache too (a blob), so nothing of the runtime is fetched while the model runs
  ort.wasm.wasmPaths = { mjs: URL.createObjectURL(new Blob([await loader.text()], { type: 'text/javascript' })), wasm: m.base + 'unused.wasm' };
  ort.wasm.numThreads = 1;
  ort.wasm.proxy = false;
  const device = m.backend === 'webgpu' ? 'webgpu' : 'wasm';
  generator = (await pipeline('text-generation', m.repo, { revision: m.revision, dtype: m.dtype, device } as never)) as unknown as Generator;
  // a lost graphics device ends the model; the page unloads and tells the learner
  const dev = (env.backends.onnx as { webgpu?: { device?: { lost?: Promise<{ message?: string }> } } }).webgpu?.device;
  void dev?.lost?.then((info) => post({ id: 0, type: 'lost', detail: info?.message }));
}

async function generate(m: Extract<LlmRequest, { type: 'generate' }>): Promise<void> {
  if (!generator) throw new Error('not-loaded');
  busy = true;
  stopping = new InterruptableStoppingCriteria();
  try {
    const streamer = new TextStreamer(generator.tokenizer, { skip_prompt: true, skip_special_tokens: true, callback_function: (text: string) => post({ id: m.id, type: 'delta', text }) });
    const opts = { max_new_tokens: m.maxNewTokens, streamer, stopping_criteria: stopping, tokenizer_encode_kwargs: { enable_thinking: false }, ...(m.temperature > 0 ? { do_sample: true, temperature: m.temperature } : { do_sample: false }) };
    await (generator as unknown as (a: unknown, o: unknown) => Promise<unknown>)(m.messages, opts);
  } finally {
    busy = false;
    stopping = undefined;
  }
}

self.onmessage = (ev: MessageEvent<LlmRequest>) => {
  const m = ev.data;
  void (async () => {
    try {
      if (m.type === 'abort') return void stopping?.interrupt();
      if (m.type === 'unload') {
        const g = generator as unknown as { dispose?(): Promise<void> } | undefined;
        generator = undefined;
        await g?.dispose?.();
        return post({ id: m.id, type: 'ok' });
      }
      if (m.type === 'load') {
        await load(m);
        return post({ id: m.id, type: 'ok' });
      }
      if (busy) throw new Error('busy');
      await generate(m);
      post({ id: m.id, type: 'done' });
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      const code = /not-downloaded/.test(msg) ? 'not-downloaded' : /network-blocked/.test(msg) ? 'network-blocked' : looksLikeMemory(e) ? 'memory' : 'failed';
      if (m.type === 'load') generator = undefined;
      post({ id: m.id, type: 'error', code, detail: `${msg.slice(0, 200)}${misses.length ? ` [missing: ${misses.join(', ')}]` : ''}`.slice(0, 600) });
    }
  })();
};
