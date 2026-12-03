// OpenAI-compatible chat-completions adapter shared by MistralLLM, GroqLLM and OpenRouterLLM
// (ARCHITECTURE §3.3 `LLM` port). Non-streaming in v1: the Http port returns whole bodies, so `chat` yields the
// full reply as one delta (`caps.streaming: false`). Body is minimised: model, messages, temperature, max_tokens,
// response_format; no user id, metadata or attribution headers.
import type { AbortSignalLike, Capabilities, ChatMsg, LLM, ModelHints, ProviderConfig, ProviderMeta, PurposeBindable } from '@lw/core';
import { LLM_TIMEOUT_MS, PROMPT_TEMPERATURE, ProviderError } from '@lw/core';
import type { AdapterDeps, CompleteReq } from './common';
import { jsonInstructions, jsonTemperature, parseJsonContent, readKey, sendWithTimeout } from './common';

interface ChatCompletion {
  choices?: { message?: { content?: string | null } }[];
}

export class OpenAiCompatLLM implements LLM, PurposeBindable {
  readonly meta: ProviderMeta;
  readonly caps: Capabilities;

  constructor(
    protected readonly cfg: ProviderConfig,
    /** Full chat-completions URL (must be under `cfg.meta.endpoints`). */
    protected readonly url: string,
    protected readonly deps: AdapterDeps,
    protected readonly purpose = 'AI request',
  ) {
    this.meta = cfg.meta;
    this.caps = cfg.caps;
  }

  get model(): string {
    const m = this.deps.model ?? this.cfg.defaultModel;
    if (!m) throw new ProviderError('unknown', this.meta.id, 'no-model');
    return m;
  }

  get hints(): ModelHints {
    return this.cfg.hints;
  }

  withPurpose(purpose: string): LLM {
    return new OpenAiCompatLLM(this.cfg, this.url, this.deps, purpose);
  }

  protected async post(body: Record<string, unknown>, signal: AbortSignalLike | undefined, purpose = this.purpose): Promise<string> {
    const model = this.model;
    const key = await readKey(this.deps.vault, this.cfg.keyId, this.meta.id);
    const res = await sendWithTimeout(
      this.deps.http,
      { url: this.url, method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ model, ...body, stream: false }), purpose, providerId: this.meta.id },
      this.meta.id,
      this.deps.timeoutMs ?? LLM_TIMEOUT_MS,
      signal,
    );
    let data: ChatCompletion;
    try {
      data = await res.json<ChatCompletion>();
    } catch {
      throw new ProviderError('invalid_output', this.meta.id, 'Response was not JSON.');
    }
    const content = data.choices?.[0]?.message?.content;
    if (typeof content !== 'string') throw new ProviderError('invalid_output', this.meta.id, 'No message content.');
    return content;
  }

  async *chat(req: Parameters<LLM['chat']>[0]): AsyncIterable<{ delta: string }> {
    const messages = [{ role: 'system', content: req.system }, ...req.messages.map((m: ChatMsg) => ({ role: m.role, content: m.content }))];
    const text = await this.post({ messages, ...(req.temperature !== undefined ? { temperature: req.temperature } : {}), max_tokens: req.maxTokens ?? this.hints.maxOutputTokens }, req.signal);
    yield { delta: text };
  }

  async complete<T>(req: CompleteReq<T>): Promise<T> {
    const system = jsonInstructions(req.system, req.jsonSchema, this.hints);
    const temperature = jsonTemperature(req.temperature, this.hints, PROMPT_TEMPERATURE.lowReliability);
    const response_format = this.hints.supportsJsonSchema ? { type: 'json_schema', json_schema: { name: 'response', schema: req.jsonSchema, strict: false } } : { type: 'json_object' };
    const text = await this.post(
      {
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: req.user },
        ],
        ...(temperature !== undefined ? { temperature } : {}),
        max_tokens: Math.min(req.maxTokens ?? this.hints.maxOutputTokens, this.hints.maxOutputTokens),
        response_format,
      },
      req.signal,
    );
    return req.parse(parseJsonContent(text, this.meta.id));
  }

  /** Settings → AI "Test connection" (a user action): one tiny request; the result never contains the key. */
  async testConnection(): Promise<{ ok: true } | { ok: false; code: ProviderError['code']; detail: string }> {
    try {
      await this.post({ messages: [{ role: 'user', content: 'ping' }], max_tokens: 1 }, undefined, 'test connection');
      return { ok: true };
    } catch (e) {
      if (e instanceof ProviderError) return { ok: false, code: e.code, detail: e.message };
      return { ok: false, code: 'unknown', detail: 'error' };
    }
  }
}
