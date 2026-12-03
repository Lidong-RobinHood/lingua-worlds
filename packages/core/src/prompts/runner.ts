// PROMPTS §0.4 output handling: LLM.complete with the JSON Schema → Zod parse → (deterministic repair) → retry
// once with the validation error appended → next provider in the chain → "not available" (the exercise still
// counts as self-review). The chain passed in is already gated (enabled + consented, ai/AiAccess.ts).
import { z } from 'zod/v4';
import type { AbortSignalLike } from '../ports/binary';
import type { ChatMsg, LLM, ProviderErrorCode } from '../ports/providers';
import { ProviderError } from '../ports/providers';
import type { JsonPromptDef } from './PromptDef';

/** Adapters may bind the request-log purpose per call (providers implement it; PRIVACY P7). */
export interface PurposeBindable {
  withPurpose(purpose: string): LLM;
}
export function bindPurpose(llm: LLM, purpose: string): LLM {
  const b = llm as LLM & Partial<PurposeBindable>;
  return typeof b.withPurpose === 'function' ? b.withPurpose(purpose) : llm;
}

/** Client-side throttle consulted before each provider call (ai/RateLimiter.ts implements it). */
export interface CallThrottle {
  tryAcquire(providerId: string): boolean;
  onRateLimited(providerId: string): void;
}

export interface Attempt {
  providerId: string;
  outcome: 'ok' | 'repaired' | 'invalid' | 'throttled' | ProviderErrorCode;
  /** Provider error message (e.g. 'vault-locked', 'no-key', 'timeout', 'http-401'); never contains a key. */
  detail?: string;
}

function failed(providerId: string, e: unknown): Attempt {
  const code: ProviderErrorCode = e instanceof ProviderError ? e.code : 'unknown';
  const detail = e instanceof ProviderError && e.message ? e.message.slice(0, 80) : undefined;
  return { providerId, outcome: code, ...(detail ? { detail } : {}) };
}

export type PromptOutcome<O> =
  | { ok: true; value: O; providerId: string; promptId: string; repaired: boolean; attempts: Attempt[] }
  | { ok: false; reason: 'no-provider' | 'unavailable' | 'aborted'; promptId: string; attempts: Attempt[] };

export interface RunOpts {
  signal?: AbortSignalLike;
  throttle?: CallThrottle;
}

export const RETRY_INSTRUCTION = 'Return JSON that matches the schema; error:';
const MAX_ERROR_CHARS = 600;

function describe(err: z.ZodError): string {
  return z.prettifyError(err).slice(0, MAX_ERROR_CHARS);
}

export async function runJsonPrompt<I, O>(chain: readonly LLM[], def: JsonPromptDef<I, O>, input: I, opts: RunOpts = {}): Promise<PromptOutcome<O>> {
  const attempts: Attempt[] = [];
  if (chain.length === 0) return { ok: false, reason: 'no-provider', promptId: def.id, attempts };
  const built = def.build(input);
  for (const provider of chain) {
    const id = provider.meta.id;
    if (opts.throttle && !opts.throttle.tryAcquire(id)) {
      attempts.push({ providerId: id, outcome: 'throttled' });
      continue;
    }
    const llm = bindPurpose(provider, def.purpose);
    let lastError: string | undefined;
    for (let round = 0; round < 2; round++) {
      if (opts.signal?.aborted) return { ok: false, reason: 'aborted', promptId: def.id, attempts };
      const user = lastError === undefined ? built.user : `${built.user}\n\n${RETRY_INSTRUCTION} ${lastError}`;
      let raw: unknown;
      try {
        raw = await llm.complete<unknown>({ system: built.system, user, jsonSchema: def.jsonSchema, parse: (x) => x, maxTokens: def.maxTokens, temperature: def.temperature, ...(opts.signal ? { signal: opts.signal } : {}) });
      } catch (e) {
        const a = failed(id, e);
        const code = a.outcome;
        attempts.push(a);
        if (code === 'aborted') return { ok: false, reason: 'aborted', promptId: def.id, attempts };
        if (code === 'rate_limit') opts.throttle?.onRateLimited(id);
        if (code === 'invalid_output') {
          lastError = e instanceof Error && e.message ? e.message.slice(0, MAX_ERROR_CHARS) : 'not valid JSON';
          continue;
        }
        break; // auth / offline / rate limit / unknown → next provider
      }
      const strict = def.schema.safeParse(raw);
      if (strict.success) {
        attempts.push({ providerId: id, outcome: 'ok' });
        return { ok: true, value: strict.data, providerId: id, promptId: def.id, repaired: false, attempts };
      }
      if (def.repair) {
        const fixed = def.schema.safeParse(def.repair(raw));
        if (fixed.success) {
          attempts.push({ providerId: id, outcome: 'repaired' });
          return { ok: true, value: fixed.data, providerId: id, promptId: def.id, repaired: true, attempts };
        }
      }
      attempts.push({ providerId: id, outcome: 'invalid' });
      lastError = describe(strict.error);
    }
  }
  return { ok: false, reason: 'unavailable', promptId: def.id, attempts };
}

export type ChatOutcome = { ok: true; text: string; providerId: string; attempts: Attempt[] } | { ok: false; reason: 'no-provider' | 'unavailable' | 'aborted'; attempts: Attempt[] };

/** Plain-text chat over the chain (conversation turns). Deltas are forwarded as they arrive. */
export async function runChat(
  chain: readonly LLM[],
  req: { purpose: string; system: string; messages: ChatMsg[]; maxTokens: number; temperature: number },
  opts: RunOpts & { onDelta?: (d: string) => void } = {},
): Promise<ChatOutcome> {
  const attempts: Attempt[] = [];
  if (chain.length === 0) return { ok: false, reason: 'no-provider', attempts };
  for (const provider of chain) {
    const id = provider.meta.id;
    if (opts.throttle && !opts.throttle.tryAcquire(id)) {
      attempts.push({ providerId: id, outcome: 'throttled' });
      continue;
    }
    if (opts.signal?.aborted) return { ok: false, reason: 'aborted', attempts };
    let text = '';
    try {
      const llm = bindPurpose(provider, req.purpose);
      for await (const chunk of llm.chat({ system: req.system, messages: req.messages, maxTokens: req.maxTokens, temperature: req.temperature, ...(opts.signal ? { signal: opts.signal } : {}) })) {
        text += chunk.delta;
        opts.onDelta?.(chunk.delta);
      }
    } catch (e) {
      const a = failed(id, e);
      const code = a.outcome;
      attempts.push(a);
      if (code === 'aborted') return { ok: false, reason: 'aborted', attempts };
      if (code === 'rate_limit') opts.throttle?.onRateLimited(id);
      if (text) return { ok: false, reason: 'unavailable', attempts }; // partial reply already shown: do not mix providers
      continue;
    }
    if (!text.trim()) {
      attempts.push({ providerId: id, outcome: 'invalid' });
      continue;
    }
    attempts.push({ providerId: id, outcome: 'ok' });
    return { ok: true, text, providerId: id, attempts };
  }
  return { ok: false, reason: 'unavailable', attempts };
}
