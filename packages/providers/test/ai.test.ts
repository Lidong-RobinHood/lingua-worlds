// ROADMAP M5 AI adapters with a fake Http (no network): exact request shape (URL, method, headers present,
// minimised body, purpose + providerId), key read from KeyVault at call time and never logged, error/timeout
// mapping. FetchHttp + fake fetch proves the request-log rows never contain the key.
import { describe, expect, it } from 'vitest';
import type { Http, HttpRequest, HttpResponse, KeyVault } from '@lw/core';
import { ProviderError, runJsonPrompt, whyGrade } from '@lw/core';
import { DexieRepos, FetchHttp } from '../src';
import { GeminiLLM, GroqLLM, MistralLLM, OpenRouterLLM, VaultLockedError, geminiUrl } from '../src/cloud';
import { GroqWhisperSTT, WEB_SPEECH_LOG_ORIGIN, WebSpeechSTT, multipartBody, primaryLanguage } from '../src/speech';
import type { SpeechRecognitionLike } from '../src/speech';
import { freshIdb } from './helpers';

const KEY = 'sk-SECRET-key-123';

class FakeHttp implements Http {
  readonly requests: HttpRequest[] = [];
  constructor(private readonly reply: (req: HttpRequest) => Promise<HttpResponse> | HttpResponse) {}
  async request(req: HttpRequest): Promise<HttpResponse> {
    this.requests.push(req);
    return this.reply(req);
  }
}
function jsonRes(body: unknown, status = 200): HttpResponse {
  const text = JSON.stringify(body);
  return { status, ok: status >= 200 && status < 300, headers: {}, text: async () => text, json: async <T>() => JSON.parse(text) as T, blob: async () => new Blob([text]) };
}
const chatReply = (content: string) => jsonRes({ choices: [{ message: { content } }] });

class FakeVault implements KeyVault {
  locked = false;
  constructor(public keys: Record<string, string> = {}) {}
  async get(id: string) {
    if (this.locked) throw new VaultLockedError();
    return this.keys[id];
  }
  async set(id: string, k: string) {
    this.keys[id] = k;
  }
  async remove(id: string) {
    delete this.keys[id];
  }
  async lock() {}
  async unlock() {
    return true;
  }
  async isPassphraseProtected() {
    return true;
  }
}

const parse = (x: unknown) => x;
const completeReq = { system: 'SYS', user: '<learner_text>\nhola\n</learner_text>', jsonSchema: { type: 'object' }, parse, maxTokens: 500, temperature: 0.2 };

describe('OpenAI-compatible adapters (Mistral, Groq, OpenRouter)', () => {
  it('Mistral: exact URL, headers, minimised body, purpose and provider id; key read at call time', async () => {
    const http = new FakeHttp(() => chatReply('{"verdict":"ok","feedback":"bien"}'));
    const vault = new FakeVault({ mistral: KEY });
    const llm = new MistralLLM({ http, vault }).withPurpose('check my reason');
    expect(await llm.complete(completeReq)).toEqual({ verdict: 'ok', feedback: 'bien' });
    const r = http.requests[0]!;
    expect(r.url).toBe('https://api.mistral.ai/v1/chat/completions');
    expect(r.method).toBe('POST');
    expect(r.purpose).toBe('check my reason');
    expect(r.providerId).toBe('mistral');
    expect(r.headers).toEqual({ Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' });
    const body = JSON.parse(r.body as string);
    expect(Object.keys(body).sort()).toEqual(['max_tokens', 'messages', 'model', 'response_format', 'stream', 'temperature']);
    expect(body.model).toBe('mistral-small-latest');
    expect(body.response_format).toEqual({ type: 'json_object' });
    expect(body.messages.map((m: { role: string }) => m.role)).toEqual(['system', 'user']);
    expect(body.messages[0].content).toContain('SYS');
    expect(body.messages[0].content).toContain('JSON Schema');
    expect(body.messages[1].content).toBe(completeReq.user);
    expect(r.body as string).not.toContain(KEY);
    // A key changed in the vault is used on the next call (read at call time, not cached).
    vault.keys['mistral'] = 'sk-NEW';
    await llm.complete(completeReq);
    expect(http.requests[1]!.headers!['Authorization']).toBe('Bearer sk-NEW');
  });

  it('Groq and OpenRouter endpoints; OpenRouter needs a learner-chosen model and gets the low-reliability rules', async () => {
    const http = new FakeHttp(() => chatReply('```json\n{"a":1}\n```'));
    const vault = new FakeVault({ groq: KEY, openrouter: KEY });
    expect(await new GroqLLM({ http, vault }).complete(completeReq)).toEqual({ a: 1 });
    expect(http.requests[0]!.url).toBe('https://api.groq.com/openai/v1/chat/completions');
    expect(JSON.parse(http.requests[0]!.body as string).model).toBe('llama-3.3-70b-versatile');
    await expect(new OpenRouterLLM({ http, vault }).complete(completeReq)).rejects.toMatchObject({ code: 'unknown', message: 'no-model' });
    await new OpenRouterLLM({ http, vault, model: 'some/free-model' }).complete({ ...completeReq, temperature: 0.8 });
    const r = http.requests[http.requests.length - 1]!;
    expect(r.url).toBe('https://openrouter.ai/api/v1/chat/completions');
    expect(Object.keys(r.headers!).sort()).toEqual(['Authorization', 'Content-Type']); // no referer/title attribution
    const body = JSON.parse(r.body as string);
    expect(body.temperature).toBe(0.2);
    expect(body.messages[0].content).toContain('Return only the JSON object, nothing else.');
  });

  it('chat yields the whole reply as one delta and sends system + history', async () => {
    const http = new FakeHttp(() => chatReply('¡Hola! ¿Qué tal?'));
    const llm = new MistralLLM({ http, vault: new FakeVault({ mistral: KEY }) }, 'conversation turn');
    const deltas: string[] = [];
    for await (const d of llm.chat({ system: 'S', messages: [{ role: 'user', content: 'hola' }], temperature: 0.7, maxTokens: 300 })) deltas.push(d.delta);
    expect(deltas).toEqual(['¡Hola! ¿Qué tal?']);
    const body = JSON.parse(http.requests[0]!.body as string);
    expect(body.messages).toEqual([
      { role: 'system', content: 'S' },
      { role: 'user', content: 'hola' },
    ]);
    expect(http.requests[0]!.purpose).toBe('conversation turn');
  });

  it('maps errors without leaking the key: 401 auth, 429 rate limit, network offline, timeout, no key, locked vault, bad JSON', async () => {
    const vault = new FakeVault({ mistral: KEY });
    const echo = new FakeHttp(() => jsonRes({ error: `Incorrect API key provided: ${KEY}` }, 401));
    const e401 = await new MistralLLM({ http: echo, vault }).complete(completeReq).catch((e: unknown) => e);
    expect(e401).toBeInstanceOf(ProviderError);
    expect(e401).toMatchObject({ code: 'auth', message: 'http-401' });
    expect(JSON.stringify(e401) + String(e401)).not.toContain(KEY);
    await expect(new MistralLLM({ http: new FakeHttp(() => jsonRes({}, 429)), vault }).complete(completeReq)).rejects.toMatchObject({ code: 'rate_limit' });
    await expect(new MistralLLM({ http: new FakeHttp(() => jsonRes({}, 500)), vault }).complete(completeReq)).rejects.toMatchObject({ code: 'unknown', message: 'http-500' });
    const down = new FakeHttp(() => {
      throw new TypeError('Failed to fetch');
    });
    await expect(new MistralLLM({ http: down, vault }).complete(completeReq)).rejects.toMatchObject({ code: 'offline', message: 'network' });
    const hang = new FakeHttp(
      (req) =>
        new Promise((_, reject) => {
          (req.signal as AbortSignal).addEventListener('abort', () => reject(Object.assign(new Error('aborted'), { name: 'AbortError' })));
        }),
    );
    await expect(new MistralLLM({ http: hang, vault, timeoutMs: 5 }).complete(completeReq)).rejects.toMatchObject({ code: 'offline', message: 'timeout' });
    const ctl = new AbortController();
    const p = new MistralLLM({ http: hang, vault }).complete({ ...completeReq, signal: ctl.signal });
    ctl.abort();
    await expect(p).rejects.toMatchObject({ code: 'aborted' });
    const ok = new FakeHttp(() => chatReply('{}'));
    await expect(new MistralLLM({ http: ok, vault: new FakeVault() }).complete(completeReq)).rejects.toMatchObject({ code: 'auth', message: 'no-key' });
    const locked = new FakeVault({ mistral: KEY });
    locked.locked = true;
    await expect(new MistralLLM({ http: ok, vault: locked }).complete(completeReq)).rejects.toMatchObject({ code: 'auth', message: 'vault-locked' });
    expect(ok.requests).toHaveLength(0); // no request without a key
    await expect(new MistralLLM({ http: new FakeHttp(() => chatReply('not json at all')), vault }).complete(completeReq)).rejects.toMatchObject({ code: 'invalid_output' });
  });

  it('test connection is one tiny request with its own purpose', async () => {
    const http = new FakeHttp(() => chatReply('pong'));
    expect(await new GroqLLM({ http, vault: new FakeVault({ groq: KEY }) }).testConnection()).toEqual({ ok: true });
    expect(http.requests[0]!.purpose).toBe('test connection');
    expect(JSON.parse(http.requests[0]!.body as string).max_tokens).toBe(1);
    expect(await new GroqLLM({ http, vault: new FakeVault() }).testConnection()).toEqual({ ok: false, code: 'auth', detail: 'no-key' });
  });

  it('works end to end with the core runner (purpose from the prompt definition)', async () => {
    const http = new FakeHttp(() => chatReply('{"verdict":"partial","feedback":"Casi."}'));
    const out = await runJsonPrompt([new MistralLLM({ http, vault: new FakeVault({ mistral: KEY }) })], whyGrade, {
      names: { targetLangName: 'Spanish', supportLangName: 'English' },
      ctx: { targetLang: 'es', variety: 'es-ES', levelLabel: 'A2', supportLang: 'en', knownLanguages: [], focusTags: [], registerDefault: '', forbiddenProduction: [], tutorNotes: '' },
      unit: { form: 'estar', function: 'state', contrastWith: ['ser'] },
      contextSentence: 'Hoy ___ cansada.',
      learnerForm: 'estoy',
      reason: 'temporal',
      referenceExplanation: 'estado',
    });
    expect(out).toMatchObject({ ok: true, value: { verdict: 'partial' }, providerId: 'mistral' });
    expect(http.requests[0]!.purpose).toBe('check my reason');
  });
});

describe('request log via FetchHttp never contains the key', () => {
  it('logs purpose, provider, origin, size and status only', async () => {
    const repos = await DexieRepos.open(freshIdb());
    const fakeFetch = (async () => new Response(JSON.stringify({ choices: [{ message: { content: '{"x":1}' } }] }), { status: 200 })) as typeof fetch;
    const http = new FetchHttp(repos.core, fakeFetch, () => 5);
    await new MistralLLM({ http, vault: new FakeVault({ mistral: KEY }) }, 'writing feedback').complete(completeReq);
    await new GeminiLLM({ http, vault: new FakeVault({ gemini: KEY }) }, 'writing feedback').complete(completeReq).catch(() => undefined);
    const log = await repos.core.listRequestLog();
    expect(log.map((r) => [r.providerId, r.purpose, r.origin])).toEqual([
      ['gemini', 'writing feedback', 'https://generativelanguage.googleapis.com'],
      ['mistral', 'writing feedback', 'https://api.mistral.ai'],
    ]);
    expect(JSON.stringify(log)).not.toContain(KEY);
    repos.close();
  });
});

describe('GeminiLLM', () => {
  it('generateContent URL with the model, key in a header (not the URL), roles mapped, JSON mime type', async () => {
    const http = new FakeHttp(() => jsonRes({ candidates: [{ content: { parts: [{ text: '{"ok":' }, { text: 'true}' }] } }] }));
    const llm = new GeminiLLM({ http, vault: new FakeVault({ gemini: KEY }) });
    expect(llm.meta.regionNotes).toContain('EEA');
    expect(await llm.complete(completeReq)).toEqual({ ok: true });
    const r = http.requests[0]!;
    expect(r.url).toBe(geminiUrl('gemini-2.5-flash'));
    expect(r.url).toBe('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent');
    expect(r.url).not.toContain(KEY);
    expect(r.headers).toEqual({ 'x-goog-api-key': KEY, 'Content-Type': 'application/json' });
    const body = JSON.parse(r.body as string);
    expect(Object.keys(body).sort()).toEqual(['contents', 'generationConfig', 'systemInstruction']);
    expect(body.generationConfig.responseMimeType).toBe('application/json');
    expect(body.contents).toEqual([{ role: 'user', parts: [{ text: completeReq.user }] }]);
    const http2 = new FakeHttp(() => jsonRes({ candidates: [{ content: { parts: [{ text: 'hi' }] } }] }));
    for await (const _ of new GeminiLLM({ http: http2, vault: new FakeVault({ gemini: KEY }) }).chat({ system: 'S', messages: [{ role: 'user', content: 'a' }, { role: 'assistant', content: 'b' }] })) void _;
    expect(JSON.parse(http2.requests[0]!.body as string).contents.map((c: { role: string }) => c.role)).toEqual(['user', 'model']);
  });
});

describe('GroqWhisperSTT', () => {
  it('posts one utterance as multipart to the transcription endpoint; transcript marked autoCorrected', async () => {
    const http = new FakeHttp(() => jsonRes({ text: ' Mi hermana está en Madrid. ' }));
    const stt = new GroqWhisperSTT({ http, vault: new FakeVault({ groq: KEY }), randomHex: () => 'abc' });
    const audio = new Blob(['RIFFfakeaudio'], { type: 'audio/webm' });
    const res = await stt.transcribe(audio, { lang: 'es-ES' });
    expect(res).toEqual({ text: 'Mi hermana está en Madrid.', autoCorrected: true });
    const r = http.requests[0]!;
    expect(r.url).toBe('https://api.groq.com/openai/v1/audio/transcriptions');
    expect(r.providerId).toBe('groq-whisper');
    expect(r.purpose).toBe('speech to text');
    expect(r.headers).toEqual({ Authorization: `Bearer ${KEY}`, 'Content-Type': 'multipart/form-data; boundary=lw-abc' });
    const body = await (r.body as Blob).text();
    expect(body).toContain('name="model"\r\n\r\nwhisper-large-v3-turbo');
    expect(body).toContain('name="language"\r\n\r\nes');
    expect(body).toContain('name="response_format"\r\n\r\njson');
    expect(body).toContain('filename="utterance.webm"');
    expect(body).toContain('RIFFfakeaudio');
    expect(body).not.toContain(KEY);
    expect(body).not.toContain('name="prompt"');
  });

  it('push-to-talk via the Recorder port; hints (expected answers) are never sent to the recogniser', async () => {
    const http = new FakeHttp(() => jsonRes({ text: 'hola' }));
    const recorder = { isAvailable: async () => true, start: async () => undefined, stop: async () => new Blob(['x'], { type: 'audio/mp4' }) };
    const stt = new GroqWhisperSTT({ http, vault: new FakeVault({ groq: KEY }), recorder, randomHex: () => 'b' });
    const finals: string[] = [];
    const session = await stt.start({ lang: 'es-ES', hints: ['está'] }, { final: (r) => finals.push(r.text), error: () => undefined });
    await session.stop();
    expect(finals).toEqual(['hola']);
    const body = await (http.requests[0]!.body as Blob).text();
    expect(body).not.toContain('está');
    expect(body).toContain('utterance.m4a');
    expect(await stt.isAvailable('es-ES')).toBe(true);
    expect(await new GroqWhisperSTT({ http, vault: new FakeVault() }).isAvailable('es-ES')).toBe(false);
    await expect(new GroqWhisperSTT({ http, vault: new FakeVault({ groq: KEY }) }).start({ lang: 'es' }, { final: () => undefined, error: () => undefined })).rejects.toMatchObject({ message: 'no-recorder' });
  });

  it('helpers: primary language subtag and multipart framing', async () => {
    expect(primaryLanguage('ja-JP')).toBe('ja');
    expect(primaryLanguage('es')).toBe('es');
    const b = multipartBody({ a: '1' }, { field: 'file', name: 'f.wav', blob: new Blob(['Z'], { type: 'audio/wav' }) }, 'B');
    expect(await b.text()).toBe('--B\r\nContent-Disposition: form-data; name="a"\r\n\r\n1\r\n--B\r\nContent-Disposition: form-data; name="file"; filename="f.wav"\r\nContent-Type: audio/wav\r\n\r\nZ\r\n--B--\r\n');
  });
});

describe('WebSpeechSTT', () => {
  class FakeRec implements SpeechRecognitionLike {
    static last: FakeRec;
    lang = '';
    interimResults = false;
    continuous = true;
    maxAlternatives = 5;
    onresult: SpeechRecognitionLike['onresult'] = null;
    onerror: SpeechRecognitionLike['onerror'] = null;
    onend: SpeechRecognitionLike['onend'] = null;
    started = false;
    constructor() {
      FakeRec.last = this;
    }
    start() {
      this.started = true;
    }
    stop() {}
    abort() {}
  }
  const result = (transcript: string, isFinal: boolean) => ({ resultIndex: 0, results: [Object.assign([{ transcript, confidence: 0.8 }], { isFinal })] });

  it('only available where the API exists; logs one request-log row per session; final is autoCorrected', async () => {
    const rows: unknown[] = [];
    const none = new WebSpeechSTT({ log: async (r) => void rows.push(r), now: () => 1, ctor: () => undefined });
    expect(await none.isAvailable('es-ES')).toBe(false);
    const stt = new WebSpeechSTT({ log: async (r) => void rows.push(r), now: () => 7, ctor: () => FakeRec });
    expect(await stt.isAvailable('es-ES')).toBe(true);
    const partials: string[] = [];
    const finals: unknown[] = [];
    await stt.start({ lang: 'es-ES', interim: true }, { partial: (t) => partials.push(t), final: (r) => finals.push(r), error: () => undefined });
    const rec = FakeRec.last;
    expect([rec.lang, rec.interimResults, rec.continuous, rec.maxAlternatives, rec.started]).toEqual(['es-ES', true, false, 1, true]);
    expect(rows).toEqual([{ ts: 7, providerId: 'web-speech', purpose: 'speech to text', origin: WEB_SPEECH_LOG_ORIGIN, method: 'POST', bytesOut: 0, status: 0 }]);
    rec.onresult!(result('mi herm', false));
    rec.onresult!(result('mi hermana está ', true));
    expect(partials).toEqual(['mi herm']);
    expect(finals).toEqual([{ text: 'mi hermana está', autoCorrected: true, confidence: 0.8 }]);
  });

  it('maps recogniser errors to provider error codes', async () => {
    const errs: ProviderError[] = [];
    const stt = new WebSpeechSTT({ log: async () => undefined, now: () => 1, ctor: () => FakeRec });
    await stt.start({ lang: 'es-ES' }, { final: () => undefined, error: (e) => errs.push(e) });
    FakeRec.last.onerror!({ error: 'not-allowed' });
    await stt.start({ lang: 'xx' }, { final: () => undefined, error: (e) => errs.push(e) });
    FakeRec.last.onerror!({ error: 'language-not-supported' });
    expect(errs.map((e) => e.code)).toEqual(['auth', 'unsupported_lang']);
  });
});
