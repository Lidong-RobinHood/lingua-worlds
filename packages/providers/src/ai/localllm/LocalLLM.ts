// ADR-0095: a downloaded open model behind the LLM port. `privacy: 'local'`, `needsKey: false`: nothing leaves the
// device. It only chats (owner decision, 22 Dec 2026): `complete()` (structured output, corrections, reports) is
// refused so the prompt runner falls through to the next provider or to the non-AI path. Its output is labelled
// "may be wrong" in its provider label. It never writes evidence or mastery.
import type { AbortSignalLike, Capabilities, ChatMsg, LLM, LocalModelEntry, ProviderMeta } from '@lw/core';
import { LOCAL_MODEL_MAX_NEW_TOKENS, LOCAL_MODEL_TIMEOUT_MS, PROVIDER_IDS, ProviderError } from '@lw/core';
import { EngineError } from './protocol';
import type { LlmEngine } from './protocol';
import { ThinkingFilter } from './thinking';

export function localModelMeta(entry: Pick<LocalModelEntry, 'name'>): ProviderMeta {
  return { id: PROVIDER_IDS.localModel, label: `${entry.name} on this device (may be wrong)`, kind: 'free', needsKey: false, offline: true, privacy: 'local', trainsOnInput: 'no', termsUrl: '', termsCheckedOn: '', endpoints: [] };
}

function toProviderError(e: unknown, id: string): ProviderError {
  if (e instanceof ProviderError) return e;
  if (e instanceof EngineError) {
    if (e.code === 'aborted') return new ProviderError('aborted', id, 'aborted');
    if (e.code === 'timeout') return new ProviderError('offline', id, 'timeout');
    return new ProviderError('offline', id, e.detail ? `${e.code}: ${e.detail}` : e.code); // not-downloaded, memory, gpu-lost, network-blocked, failed
  }
  return new ProviderError('unknown', id, 'error');
}

export class LocalLLM implements LLM {
  readonly meta: ProviderMeta;
  readonly caps: Capabilities = { streaming: true, structuredOutput: false };

  constructor(
    entry: Pick<LocalModelEntry, 'name'>,
    private readonly engine: LlmEngine,
    private readonly deps: { timeoutMs?: number } = {},
  ) {
    this.meta = localModelMeta(entry);
  }

  async *chat(req: Parameters<LLM['chat']>[0]): AsyncIterable<{ delta: string }> {
    const id = this.meta.id;
    if (req.signal?.aborted) throw new ProviderError('aborted', id, 'aborted');
    const ctl = new AbortController();
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      ctl.abort();
    }, this.deps.timeoutMs ?? LOCAL_MODEL_TIMEOUT_MS);
    const evented = req.signal as (AbortSignalLike & { addEventListener?: AbortSignal['addEventListener']; removeEventListener?: AbortSignal['removeEventListener'] }) | undefined;
    const onUser = () => ctl.abort();
    evented?.addEventListener?.('abort', onUser);
    const filter = new ThinkingFilter();
    try {
      const messages = [{ role: 'system' as const, content: req.system }, ...req.messages.map((m: ChatMsg) => ({ role: m.role, content: m.content }))];
      for await (const piece of this.engine.generate({ messages, maxNewTokens: Math.min(req.maxTokens ?? LOCAL_MODEL_MAX_NEW_TOKENS, LOCAL_MODEL_MAX_NEW_TOKENS), temperature: req.temperature ?? 0.3, signal: ctl.signal })) {
        const delta = filter.push(piece);
        if (delta) yield { delta };
      }
    } catch (e) {
      if (timedOut) throw new ProviderError('offline', id, 'timeout');
      throw toProviderError(e, id);
    } finally {
      clearTimeout(timer);
      evented?.removeEventListener?.('abort', onUser);
    }
  }

  async complete<T>(_req: Parameters<LLM['complete']>[0] & { parse: (x: unknown) => T }): Promise<T> {
    throw new ProviderError('unknown', this.meta.id, 'chat-only');
  }
}
