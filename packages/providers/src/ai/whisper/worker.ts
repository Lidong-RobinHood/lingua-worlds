// Web Worker of the on-device recogniser (ADR-0055). It reads the model and the WebAssembly runtime from the
// Cache bucket the learner's download filled — it never touches the network — and runs Whisper on one thread
// (GitHub Pages cannot send the headers that shared memory needs). Messages: see WhisperEngine.ts.
import * as ort from 'onnxruntime-web/wasm';
import { MANIFEST_FILE } from './SpeechModelStore';
import { transcribePcm } from './decode';
import type { TensorCtor, WhisperManifest, WhisperRuntime } from './decode';

export type WorkerRequest = { id: number; type: 'load'; cache: string; base: string; wasmUrl: string } | { id: number; type: 'transcribe'; pcm: Float32Array; lang: string };
export type WorkerReply = { id: number; ok: true; text?: string; languages?: string[] } | { id: number; ok: false; error: string };

let runtime: Promise<WhisperRuntime> | undefined;

async function load(msg: Extract<WorkerRequest, { type: 'load' }>): Promise<WhisperRuntime> {
  const cache = await caches.open(msg.cache);
  const bytes = async (url: string): Promise<ArrayBuffer> => {
    const res = await cache.match(url);
    if (!res) throw new Error('model-missing');
    return res.arrayBuffer();
  };
  const manifestRes = await cache.match(msg.base + MANIFEST_FILE);
  if (!manifestRes) throw new Error('model-missing');
  const manifest = (await manifestRes.json()) as WhisperManifest;
  ort.env.wasm.numThreads = 1;
  ort.env.wasm.proxy = false;
  ort.env.wasm.wasmBinary = await bytes(msg.wasmUrl);
  const options = { executionProviders: ['wasm'], graphOptimizationLevel: 'all' } as const;
  const encoder = await ort.InferenceSession.create(new Uint8Array(await bytes(`${msg.base}encoder.onnx`)), options);
  const decoder = await ort.InferenceSession.create(new Uint8Array(await bytes(`${msg.base}decoder.onnx`)), options);
  const tokens = JSON.parse(new TextDecoder().decode(await bytes(`${msg.base}tokens.json`))) as string[];
  return { Tensor: ort.Tensor as unknown as TensorCtor, encoder: encoder as unknown as WhisperRuntime['encoder'], decoder: decoder as unknown as WhisperRuntime['decoder'], manifest, tokens };
}

const post = (reply: WorkerReply): void => (self as unknown as { postMessage(m: WorkerReply): void }).postMessage(reply);

self.onmessage = (ev: MessageEvent<WorkerRequest>) => {
  const msg = ev.data;
  void (async () => {
    try {
      if (msg.type === 'load') {
        runtime = load(msg);
        const rt = await runtime;
        post({ id: msg.id, ok: true, languages: Object.keys(rt.manifest.langToId) });
      } else {
        if (!runtime) throw new Error('not-loaded');
        post({ id: msg.id, ok: true, text: await transcribePcm(await runtime, msg.pcm, msg.lang) });
      }
    } catch (e) {
      if (msg.type === 'load') runtime = undefined;
      post({ id: msg.id, ok: false, error: e instanceof Error ? e.message : 'error' });
    }
  })();
};
