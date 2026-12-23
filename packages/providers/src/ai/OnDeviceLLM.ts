// ADR-0066: the browser's built-in on-device language model (Chrome's Prompt API) behind the LLM port, and its
// status/download control. Feature-detected, never assumed: absent in Safari/iOS, Firefox and most browsers.
// Nothing here touches the network: prompts run on the device. The model itself is fetched by the browser, and
// only through `download()` (a learner's tap); a feature call on a model that is not `available` fails with
// 'offline'/'not-ready' instead of starting a download. That download gets one request-log row (PRIVACY P7).
import type { AbortSignalLike, Capabilities, ChatMsg, LLM, OnDeviceModel, OnDeviceModelState, ProviderMeta, RequestLogRow } from '@lw/core';
import { ON_DEVICE_LLM, ON_DEVICE_LLM_TIMEOUT_MS, ProviderError } from '@lw/core';
import type { CompleteReq } from './common';
import { parseJsonContent } from './common';

export interface PromptSessionLike {
  prompt(input: string, opts?: { responseConstraint?: object; signal?: AbortSignal }): Promise<string>;
  destroy(): void;
}
export interface LanguageModelApi {
  availability(opts?: object): Promise<string>;
  create(opts?: { initialPrompts?: { role: 'system' | 'user' | 'assistant'; content: string }[]; signal?: AbortSignal; monitor?(m: EventTarget): void }): Promise<PromptSessionLike>;
}

const STATES: Record<string, OnDeviceModelState> = {
  available: 'available',
  downloadable: 'downloadable',
  downloading: 'downloading',
  unavailable: 'unavailable',
  // the older `ai.languageModel.capabilities()` shape (Chrome origin trial)
  readily: 'available',
  'after-download': 'downloadable',
  no: 'unavailable',
};

interface LegacyApi {
  capabilities(): Promise<{ available?: string }>;
  create: LanguageModelApi['create'];
}
const isFn = (x: unknown): x is (...a: never[]) => unknown => typeof x === 'function';

/** The current `LanguageModel` global, or the older `ai.languageModel`, or undefined. `g` defaults to the page. */
export function findLanguageModel(g: unknown = globalThis): LanguageModelApi | undefined {
  const o = g as { LanguageModel?: Partial<LanguageModelApi>; ai?: { languageModel?: Partial<LegacyApi> } };
  const lm = o.LanguageModel;
  if (lm && isFn(lm.availability) && isFn(lm.create)) return lm as LanguageModelApi;
  const legacy = o.ai?.languageModel;
  if (legacy && isFn(legacy.capabilities) && isFn(legacy.create)) {
    const l = legacy as LegacyApi;
    return { availability: async () => STATES[(await l.capabilities()).available ?? 'no'] ?? 'unavailable', create: (opts) => l.create(opts) };
  }
  return undefined;
}

async function stateOf(api: LanguageModelApi | undefined): Promise<OnDeviceModelState> {
  if (!api) return 'unavailable';
  try {
    return STATES[await api.availability()] ?? 'unavailable';
  } catch {
    return 'unavailable';
  }
}

/** Shown in the network log for the browser's own model download (the app sends nothing). */
export const ON_DEVICE_LOG_ORIGIN = 'browser (model download)';

export class BrowserOnDeviceModel implements OnDeviceModel {
  constructor(private readonly deps: { api?: () => LanguageModelApi | undefined; log: (row: RequestLogRow) => Promise<void>; now: () => number }) {}

  private api(): LanguageModelApi | undefined {
    return (this.deps.api ?? findLanguageModel)();
  }

  status(): Promise<OnDeviceModelState> {
    return stateOf(this.api());
  }

  async download(onProgress?: (progress: number) => void): Promise<void> {
    const api = this.api();
    const state = await stateOf(api);
    if (!api || state === 'unavailable') throw new Error('unavailable');
    if (state === 'available') return;
    const row = (status: RequestLogRow['status']): RequestLogRow => ({ ts: this.deps.now(), providerId: ON_DEVICE_LLM.meta.id, purpose: 'on-device AI model download (by the browser)', origin: ON_DEVICE_LOG_ORIGIN, method: 'GET', bytesOut: 0, status });
    try {
      const session = await api.create({
        monitor(m) {
          m.addEventListener('downloadprogress', (e) => {
            const { loaded = 0, total = 1 } = e as Event & { loaded?: number; total?: number };
            onProgress?.(total > 0 ? Math.min(1, loaded / total) : 0);
          });
        },
      });
      session.destroy();
    } catch (e) {
      await this.deps.log(row('error'));
      throw e;
    }
    await this.deps.log(row(200));
  }
}

function errorFor(e: unknown, id: string): ProviderError {
  const name = (e as { name?: string } | null)?.name;
  if (name === 'NotSupportedError') return new ProviderError('unsupported_lang', id, 'not-supported');
  if (name === 'QuotaExceededError') return new ProviderError('unknown', id, 'too-long');
  if (name === 'NotAllowedError') return new ProviderError('unknown', id, 'not-allowed');
  if (name === 'InvalidStateError') return new ProviderError('offline', id, 'not-ready');
  return new ProviderError('unknown', id, 'error');
}

/** JSON Schema for `responseConstraint` without the `$schema` marker. */
function constraint(schema: object): object {
  const { $schema: _drop, ...rest } = schema as Record<string, unknown>;
  return rest;
}

export class OnDeviceLLM implements LLM {
  readonly meta: ProviderMeta = ON_DEVICE_LLM.meta;
  readonly caps: Capabilities = ON_DEVICE_LLM.caps;

  constructor(private readonly deps: { api?: () => LanguageModelApi | undefined; timeoutMs?: number } = {}) {}

  private async run(initialPrompts: { role: 'system' | 'user' | 'assistant'; content: string }[], input: string, responseConstraint: object | undefined, userSignal: AbortSignalLike | undefined): Promise<string> {
    const id = this.meta.id;
    if (userSignal?.aborted) throw new ProviderError('aborted', id, 'aborted');
    const api = (this.deps.api ?? findLanguageModel)();
    // never a download from a feature call (ADR-0066): only an `available` model is used
    if ((await stateOf(api)) !== 'available' || !api) throw new ProviderError('offline', id, 'not-ready');
    const ctl = new AbortController();
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      ctl.abort();
    }, this.deps.timeoutMs ?? ON_DEVICE_LLM_TIMEOUT_MS);
    const evented = userSignal as (AbortSignalLike & { addEventListener?: AbortSignal['addEventListener']; removeEventListener?: AbortSignal['removeEventListener'] }) | undefined;
    const onUserAbort = () => ctl.abort();
    evented?.addEventListener?.('abort', onUserAbort);
    let session: PromptSessionLike | undefined;
    try {
      session = await api.create({ initialPrompts, signal: ctl.signal });
      const pending = session.prompt(input, { ...(responseConstraint ? { responseConstraint } : {}), signal: ctl.signal });
      // a model that ignores the signal still ends the wait at the timeout
      const aborted = new Promise<never>((_, reject) => ctl.signal.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError'))));
      return await Promise.race([pending, aborted]);
    } catch (e) {
      if (timedOut) throw new ProviderError('offline', id, 'timeout');
      if (userSignal?.aborted || (e as { name?: string } | null)?.name === 'AbortError') throw new ProviderError('aborted', id, 'aborted');
      throw errorFor(e, id);
    } finally {
      clearTimeout(timer);
      evented?.removeEventListener?.('abort', onUserAbort);
      session?.destroy();
    }
  }

  async *chat(req: Parameters<LLM['chat']>[0]): AsyncIterable<{ delta: string }> {
    const history = req.messages.slice(0, -1).map((m: ChatMsg) => ({ role: m.role, content: m.content }));
    const last = req.messages[req.messages.length - 1]?.content ?? '';
    yield { delta: await this.run([{ role: 'system', content: req.system }, ...history], last, undefined, req.signal) };
  }

  async complete<T>(req: CompleteReq<T>): Promise<T> {
    const text = await this.run([{ role: 'system', content: req.system }], req.user, constraint(req.jsonSchema), req.signal);
    return req.parse(parseJsonContent(text, this.meta.id));
  }
}
