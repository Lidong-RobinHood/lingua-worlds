// `@lw/providers/localllm` (ADR-0095): the downloadable open language models. A separate entry so nothing of it loads
// at start-up (UI_SPEC §10 budgets): the app imports it with Settings → AI or the first chat with a downloaded model.
import runtimeMjs from 'onnxruntime-web/ort-wasm-simd-threaded.asyncify.mjs?url';
import runtimeWasm from 'onnxruntime-web/ort-wasm-simd-threaded.asyncify.wasm?url';
import type { RequestLogRow } from '@lw/core';
import { BrowserLocalModelHost } from './ai/localllm/LocalModelHost';
import { browserStoreEnv } from './ai/localllm/ModelStore';
import type { WorkerLike } from './ai/localllm/Engine';

export { BrowserLocalModelHost } from './ai/localllm/LocalModelHost';
export { LocalLLM, localModelMeta } from './ai/localllm/LocalLLM';
export { LocalModelStore, browserStoreEnv, cacheNameOf, allowedHost, verifiedKey } from './ai/localllm/ModelStore';
export { WorkerLlmEngine } from './ai/localllm/Engine';
export { EngineError } from './ai/localllm/protocol';
export type { LlmEngine } from './ai/localllm/protocol';
export { detectDevice } from './ai/localllm/capability';
export { stripThinking, ThinkingFilter } from './ai/localllm/thinking';
export { Sha256 } from './ai/localllm/sha256';

const absolute = (path: string): string => new URL(path, document.baseURI).href;

/** The page's host: real Cache Storage, fetch, the worker. `undefined` where the browser lacks the parts. */
export function createBrowserLocalModelHost(deps: { persist(): Promise<void>; log(row: RequestLogRow): Promise<void>; now(): number }): BrowserLocalModelHost | undefined {
  const env = browserStoreEnv(deps);
  if (!env || typeof Worker === 'undefined') return undefined;
  const runtimeUrl = absolute(runtimeWasm);
  return new BrowserLocalModelHost({
    env,
    runtimeUrl,
    runtimeMjsUrl: absolute(runtimeMjs),
    runtimeBase: runtimeUrl.slice(0, runtimeUrl.lastIndexOf('/') + 1),
    createWorker: () => new Worker(new URL('./ai/localllm/llmWorker.ts', import.meta.url), { type: 'module' }) as unknown as WorkerLike,
  });
}
