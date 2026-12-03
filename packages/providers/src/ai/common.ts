// Shared plumbing for the AI adapters (ARCHITECTURE §3.3, PRIVACY §3–§4, PROMPTS §0):
// - the key is read from KeyVault at call time and never logged or put in an error message;
// - every request goes through the injected Http port with purpose + providerId (request log);
// - timeouts and user aborts map to ProviderError codes.
import type { AbortSignalLike, Http, HttpRequest, HttpResponse, KeyVault } from '@lw/core';
import { ProviderError } from '@lw/core';
import { VaultLockedError } from '../platform/keyvault/WebCryptoKeyVault';

export interface AdapterDeps {
  http: Http;
  vault: KeyVault;
  /** Learner's model override (providerConfigs.modelOverrides); falls back to the config default. */
  model?: string;
  timeoutMs?: number;
}

export async function readKey(vault: KeyVault, keyId: string, providerId: string): Promise<string> {
  let key: string | undefined;
  try {
    key = await vault.get(keyId);
  } catch (e) {
    if (e instanceof VaultLockedError) throw new ProviderError('auth', providerId, 'vault-locked');
    throw new ProviderError('auth', providerId, 'key-unreadable');
  }
  if (!key) throw new ProviderError('auth', providerId, 'no-key');
  return key;
}

export function errorForStatus(status: number, providerId: string): ProviderError {
  if (status === 401 || status === 403) return new ProviderError('auth', providerId, `http-${status}`);
  if (status === 429) return new ProviderError('rate_limit', providerId, 'http-429');
  if (status === 408 || status === 504) return new ProviderError('offline', providerId, `http-${status}`);
  return new ProviderError('unknown', providerId, `http-${status}`);
}

function isAbortLike(e: unknown): boolean {
  return typeof e === 'object' && e !== null && (e as { name?: string }).name === 'AbortError';
}

/**
 * Sends one request with a timeout. The user's signal (if it is a real AbortSignal) is linked; an AbortSignalLike
 * without events is checked before sending. Network failures → 'offline'; timeout → 'offline'/'timeout'.
 */
export async function sendWithTimeout(http: Http, req: Omit<HttpRequest, 'signal'>, providerId: string, timeoutMs: number, userSignal?: AbortSignalLike): Promise<HttpResponse> {
  if (userSignal?.aborted) throw new ProviderError('aborted', providerId, 'aborted');
  const ctl = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    ctl.abort();
  }, timeoutMs);
  const onUserAbort = () => ctl.abort();
  const evented = userSignal as (AbortSignalLike & { addEventListener?: AbortSignal['addEventListener']; removeEventListener?: AbortSignal['removeEventListener'] }) | undefined;
  evented?.addEventListener?.('abort', onUserAbort);
  try {
    const res = await http.request({ ...req, signal: ctl.signal });
    if (!res.ok) throw errorForStatus(res.status, providerId);
    return res;
  } catch (e) {
    if (e instanceof ProviderError) throw e;
    if (timedOut) throw new ProviderError('offline', providerId, 'timeout');
    if (userSignal?.aborted || isAbortLike(e)) throw new ProviderError('aborted', providerId, 'aborted');
    throw new ProviderError('offline', providerId, 'network');
  } finally {
    clearTimeout(timer);
    evented?.removeEventListener?.('abort', onUserAbort);
  }
}

/** Model output → JSON value. Strips code fences and surrounding prose; failure → 'invalid_output'. */
export function parseJsonContent(text: string, providerId: string): unknown {
  const t = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  try {
    return JSON.parse(t) as unknown;
  } catch {
    const s = t.indexOf('{');
    const e = t.lastIndexOf('}');
    if (s >= 0 && e > s) {
      try {
        return JSON.parse(t.slice(s, e + 1)) as unknown;
      } catch {
        /* fall through */
      }
    }
    throw new ProviderError('invalid_output', providerId, 'Output was not valid JSON.');
  }
}

/** System-prompt additions when a model has no native JSON-Schema mode or low JSON reliability (PROMPTS §8). */
export function jsonInstructions(system: string, schema: object, hints: { supportsJsonSchema: boolean; jsonReliability: 'high' | 'medium' | 'low' }): string {
  let s = system;
  if (!hints.supportsJsonSchema) s += `\n\nThe JSON must match this JSON Schema:\n${JSON.stringify(schema)}`;
  if (hints.jsonReliability === 'low') s += '\nReturn only the JSON object, nothing else.';
  return s;
}

export function jsonTemperature(t: number | undefined, hints: { jsonReliability: 'high' | 'medium' | 'low' }, low: number): number | undefined {
  if (hints.jsonReliability === 'low') return Math.min(t ?? low, low);
  return t;
}

/** The `LLM.complete` request shape with its generic kept. */
export interface CompleteReq<T> {
  system: string;
  user: string;
  jsonSchema: object;
  parse: (x: unknown) => T;
  maxTokens?: number;
  temperature?: number;
  signal?: AbortSignalLike;
}
