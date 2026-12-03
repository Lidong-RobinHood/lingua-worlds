// GeminiLLM (ARCHITECTURE §3.3): optional, never default; the UI shows `meta.regionNotes` (EEA/CH/UK paid-only
// clause, PRIVACY §3.5). generateContent REST call; key in the `x-goog-api-key` header (never in the URL, so the
// request log's origin/URL never carries it).
import type { AbortSignalLike, Capabilities, ChatMsg, LLM, ProviderMeta, PurposeBindable } from '@lw/core';
import { GEMINI, LLM_TIMEOUT_MS, PROMPT_TEMPERATURE, ProviderError } from '@lw/core';
import type { AdapterDeps, CompleteReq } from './common';
import { jsonInstructions, jsonTemperature, parseJsonContent, readKey, sendWithTimeout } from './common';

interface GenerateContentResponse {
  candidates?: { content?: { parts?: { text?: string }[] } }[];
}

export function geminiUrl(model: string): string {
  return `${GEMINI.meta.endpoints[0]}/v1beta/models/${encodeURIComponent(model)}:generateContent`;
}

export class GeminiLLM implements LLM, PurposeBindable {
  readonly meta: ProviderMeta = GEMINI.meta;
  readonly caps: Capabilities = GEMINI.caps;

  constructor(
    private readonly deps: AdapterDeps,
    private readonly purpose = 'AI request',
  ) {}

  withPurpose(purpose: string): LLM {
    return new GeminiLLM(this.deps, purpose);
  }

  private get model(): string {
    const m = this.deps.model ?? GEMINI.defaultModel;
    if (!m) throw new ProviderError('unknown', this.meta.id, 'no-model');
    return m;
  }

  private async generate(system: string, messages: ChatMsg[], gen: Record<string, unknown>, signal: AbortSignalLike | undefined, purpose = this.purpose): Promise<string> {
    const url = geminiUrl(this.model);
    const key = await readKey(this.deps.vault, GEMINI.keyId, this.meta.id);
    const body = {
      ...(system ? { systemInstruction: { parts: [{ text: system }] } } : {}),
      contents: messages.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
      generationConfig: gen,
    };
    const res = await sendWithTimeout(
      this.deps.http,
      { url, method: 'POST', headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' }, body: JSON.stringify(body), purpose, providerId: this.meta.id },
      this.meta.id,
      this.deps.timeoutMs ?? LLM_TIMEOUT_MS,
      signal,
    );
    let data: GenerateContentResponse;
    try {
      data = await res.json<GenerateContentResponse>();
    } catch {
      throw new ProviderError('invalid_output', this.meta.id, 'Response was not JSON.');
    }
    const parts = data.candidates?.[0]?.content?.parts;
    if (!parts?.length) throw new ProviderError('invalid_output', this.meta.id, 'No candidate content.');
    return parts.map((p) => p.text ?? '').join('');
  }

  async *chat(req: Parameters<LLM['chat']>[0]): AsyncIterable<{ delta: string }> {
    const text = await this.generate(req.system, req.messages, { ...(req.temperature !== undefined ? { temperature: req.temperature } : {}), maxOutputTokens: req.maxTokens ?? GEMINI.hints.maxOutputTokens }, req.signal);
    yield { delta: text };
  }

  async complete<T>(req: CompleteReq<T>): Promise<T> {
    const temperature = jsonTemperature(req.temperature, GEMINI.hints, PROMPT_TEMPERATURE.lowReliability);
    const text = await this.generate(
      jsonInstructions(req.system, req.jsonSchema, GEMINI.hints),
      [{ role: 'user', content: req.user }],
      { ...(temperature !== undefined ? { temperature } : {}), maxOutputTokens: Math.min(req.maxTokens ?? GEMINI.hints.maxOutputTokens, GEMINI.hints.maxOutputTokens), responseMimeType: 'application/json' },
      req.signal,
    );
    return req.parse(parseJsonContent(text, this.meta.id));
  }

  async testConnection(): Promise<{ ok: true } | { ok: false; code: ProviderError['code']; detail: string }> {
    try {
      await this.generate('', [{ role: 'user', content: 'ping' }], { maxOutputTokens: 1 }, undefined, 'test connection');
      return { ok: true };
    } catch (e) {
      if (e instanceof ProviderError) return { ok: false, code: e.code, detail: e.message };
      return { ok: false, code: 'unknown', detail: 'error' };
    }
  }
}
