// Messages between the page and the language-model worker (ADR-0095).
export interface WorkerChatMsg {
  role: 'system' | 'user' | 'assistant';
  content: string;
}
export type LlmRequest =
  | { id: number; type: 'load'; cache: string; runtimeCache: string; runtimeKey: string; runtimeMjsKey: string; repo: string; revision: string; dtype: 'q4f16' | 'q4'; backend: 'webgpu' | 'wasm'; base: string }
  | { id: number; type: 'generate'; messages: WorkerChatMsg[]; maxNewTokens: number; temperature: number }
  | { id: number; type: 'abort' }
  | { id: number; type: 'unload' };
export type LlmReply = { id: number; type: 'ok' } | { id: number; type: 'delta'; text: string } | { id: number; type: 'done' } | { id: number; type: 'error'; code: EngineErrorCode; detail?: string } | { id: number; type: 'lost'; detail?: string };

/** Short codes the engine fails with; `LocalLLM` turns them into ProviderError codes. */
export type EngineErrorCode = 'not-downloaded' | 'memory' | 'gpu-lost' | 'timeout' | 'aborted' | 'network-blocked' | 'failed';
export class EngineError extends Error {
  constructor(
    public readonly code: EngineErrorCode,
    public readonly detail?: string,
  ) {
    super(code);
  }
}

export interface GenerateRequest {
  messages: WorkerChatMsg[];
  maxNewTokens: number;
  temperature: number;
  signal?: { aborted: boolean; addEventListener?(t: 'abort', f: () => void): void; removeEventListener?(t: 'abort', f: () => void): void };
}
/** What `LocalLLM` needs from an engine (the worker one in production, a scripted one in tests). */
export interface LlmEngine {
  /** Streams raw text pieces (thinking blocks are removed by the caller). Throws `EngineError`. */
  generate(req: GenerateRequest): AsyncIterable<string>;
  /** Frees the model's memory; the files stay on the device. */
  unload(): Promise<void>;
}
