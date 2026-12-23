// ADR-0066: the browser's built-in on-device model behind the LLM port, with a mocked `LanguageModel` (no browser
// model in tests). Covers every availability state, both API shapes, no download without a tap, error mapping,
// the JSON constraint, the timeout, and the one request-log row for the browser's model download.
import { describe, expect, it } from 'vitest';
import type { RequestLogRow } from '@lw/core';
import { PROVIDER_IDS, ProviderError, runJsonPrompt, whyGrade } from '@lw/core';
import { BrowserOnDeviceModel, ON_DEVICE_LOG_ORIGIN, OnDeviceLLM, findLanguageModel } from '../src/ondevice';
import type { LanguageModelApi, PromptSessionLike } from '../src/ondevice';

type Avail = 'unavailable' | 'downloadable' | 'downloading' | 'available';

interface Call {
  create: { initialPrompts?: { role: string; content: string }[] } | undefined;
  prompts: { input: string; opts?: { responseConstraint?: object } }[];
  destroyed: boolean;
}

function fakeApi(o: { avail?: Avail; reply?: (input: string) => string | Promise<string>; createError?: Error; promptError?: Error; progress?: number[] } = {}) {
  const state = { avail: o.avail ?? 'available', calls: [] as Call[], availabilityCalls: 0 };
  const api: LanguageModelApi = {
    async availability() {
      state.availabilityCalls++;
      return state.avail;
    },
    async create(opts) {
      if (o.createError) throw o.createError;
      const call: Call = { create: opts as Call['create'], prompts: [], destroyed: false };
      state.calls.push(call);
      if (opts?.monitor) {
        const target = new EventTarget();
        opts.monitor(target);
        for (const p of o.progress ?? []) target.dispatchEvent(Object.assign(new Event('downloadprogress'), { loaded: p, total: 1 }));
      }
      if (state.avail !== 'available') state.avail = 'available';
      const session: PromptSessionLike = {
        async prompt(input, popts) {
          call.prompts.push({ input, ...(popts?.responseConstraint ? { opts: { responseConstraint: popts.responseConstraint } } : {}) });
          if (o.promptError) throw o.promptError;
          if (popts?.signal?.aborted) throw new DOMException('aborted', 'AbortError');
          return o.reply ? o.reply(input) : 'ok';
        },
        destroy() {
          call.destroyed = true;
        },
      };
      return session;
    },
  };
  return { api, state };
}

const dom = (name: string) => new DOMException(name, name);

describe('findLanguageModel (feature detection, never assumed)', () => {
  it('absent → undefined (Safari/iOS, Firefox, test runners)', () => {
    expect(findLanguageModel({})).toBeUndefined();
    expect(findLanguageModel({ LanguageModel: {} })).toBeUndefined();
    expect(findLanguageModel({ ai: {} })).toBeUndefined();
  });
  it('current shape: the `LanguageModel` global', () => {
    const { api } = fakeApi();
    expect(findLanguageModel({ LanguageModel: api })).toBe(api);
  });
  it('older shape: `ai.languageModel.capabilities()` mapped to the four states', async () => {
    const map: Record<string, Avail> = { readily: 'available', 'after-download': 'downloadable', no: 'unavailable' };
    for (const [old, now] of Object.entries(map)) {
      const legacy = { capabilities: async () => ({ available: old }), create: async () => ({ prompt: async () => 'x', destroy() {} }) };
      const found = findLanguageModel({ ai: { languageModel: legacy } })!;
      expect(await found.availability()).toBe(now);
    }
  });
});

describe('BrowserOnDeviceModel status / download', () => {
  it('no API → unavailable; download refuses', async () => {
    const m = new BrowserOnDeviceModel({ api: () => undefined, log: async () => {}, now: () => 1 });
    expect(await m.status()).toBe('unavailable');
    await expect(m.download()).rejects.toThrow('unavailable');
  });
  it('each availability state is reported as is; status never creates a session (no silent download)', async () => {
    for (const avail of ['unavailable', 'downloadable', 'downloading', 'available'] as const) {
      const { api, state } = fakeApi({ avail });
      const m = new BrowserOnDeviceModel({ api: () => api, log: async () => {}, now: () => 1 });
      expect(await m.status()).toBe(avail);
      expect(state.calls).toHaveLength(0);
    }
  });
  it('an unknown or failing availability answer is treated as unavailable', async () => {
    const odd: LanguageModelApi = { availability: async () => 'maybe', create: async () => ({ prompt: async () => '', destroy() {} }) };
    expect(await new BrowserOnDeviceModel({ api: () => odd, log: async () => {}, now: () => 1 }).status()).toBe('unavailable');
    const bad: LanguageModelApi = { availability: async () => Promise.reject(new Error('x')), create: async () => ({ prompt: async () => '', destroy() {} }) };
    expect(await new BrowserOnDeviceModel({ api: () => bad, log: async () => {}, now: () => 1 }).status()).toBe('unavailable');
  });
  it('download (a tap): creates one session with a monitor, reports progress, destroys it, logs one row', async () => {
    const { api, state } = fakeApi({ avail: 'downloadable', progress: [0, 0.5, 1] });
    const rows: RequestLogRow[] = [];
    const m = new BrowserOnDeviceModel({ api: () => api, log: async (r) => void rows.push(r), now: () => 42 });
    const seen: number[] = [];
    await m.download((p) => seen.push(p));
    expect(seen).toEqual([0, 0.5, 1]);
    expect(state.calls).toHaveLength(1);
    expect(state.calls[0]!.destroyed).toBe(true);
    expect(await m.status()).toBe('available');
    expect(rows).toEqual([{ ts: 42, providerId: PROVIDER_IDS.onDevice, purpose: 'on-device AI model download (by the browser)', origin: ON_DEVICE_LOG_ORIGIN, method: 'GET', bytesOut: 0, status: 200 }]);
  });
  it('already available: download does nothing and logs nothing', async () => {
    const { api, state } = fakeApi({ avail: 'available' });
    const rows: RequestLogRow[] = [];
    await new BrowserOnDeviceModel({ api: () => api, log: async (r) => void rows.push(r), now: () => 1 }).download();
    expect(state.calls).toHaveLength(0);
    expect(rows).toEqual([]);
  });
  it('a failed download is logged as an error and rethrown', async () => {
    const { api } = fakeApi({ avail: 'downloadable', createError: dom('NotAllowedError') });
    const rows: RequestLogRow[] = [];
    await expect(new BrowserOnDeviceModel({ api: () => api, log: async (r) => void rows.push(r), now: () => 1 }).download()).rejects.toThrow();
    expect(rows.map((r) => r.status)).toEqual(['error']);
  });
});

describe('OnDeviceLLM (LLM port)', () => {
  it('is local and keyless', () => {
    const { api } = fakeApi();
    const llm = new OnDeviceLLM({ api: () => api });
    expect(llm.meta).toMatchObject({ id: PROVIDER_IDS.onDevice, privacy: 'local', needsKey: false, endpoints: [] });
  });
  it('complete: system as the first initial prompt, user as the prompt, schema as responseConstraint; parses JSON; destroys', async () => {
    const { api, state } = fakeApi({ reply: () => '```json\n{"a":1}\n```' });
    const llm = new OnDeviceLLM({ api: () => api });
    const schema = { $schema: 'https://json-schema.org/draft/2020-12/schema', type: 'object', properties: { a: { type: 'number' } } };
    const out = await llm.complete({ system: 'SYS', user: 'USER', jsonSchema: schema, parse: (x) => x as { a: number } });
    expect(out).toEqual({ a: 1 });
    const c = state.calls[0]!;
    expect(c.create?.initialPrompts).toEqual([{ role: 'system', content: 'SYS' }]);
    expect(c.prompts[0]!.input).toBe('USER');
    expect(c.prompts[0]!.opts?.responseConstraint).toEqual({ type: 'object', properties: { a: { type: 'number' } } }); // `$schema` stripped
    expect(c.destroyed).toBe(true);
  });
  it('chat: history goes into the initial prompts, the last learner message is the prompt', async () => {
    const { api, state } = fakeApi({ reply: () => '¡Hola!' });
    const llm = new OnDeviceLLM({ api: () => api });
    const out: string[] = [];
    for await (const d of llm.chat({ system: 'S', messages: [{ role: 'user', content: 'a' }, { role: 'assistant', content: 'b' }, { role: 'user', content: 'c' }] })) out.push(d.delta);
    expect(out.join('')).toBe('¡Hola!');
    expect(state.calls[0]!.create?.initialPrompts).toEqual([
      { role: 'system', content: 'S' },
      { role: 'user', content: 'a' },
      { role: 'assistant', content: 'b' },
    ]);
    expect(state.calls[0]!.prompts[0]!.input).toBe('c');
  });
  it('never downloads from a feature call: not `available` → offline/not-ready without creating a session', async () => {
    for (const avail of ['unavailable', 'downloadable', 'downloading'] as const) {
      const { api, state } = fakeApi({ avail });
      const llm = new OnDeviceLLM({ api: () => api });
      await expect(llm.complete({ system: '', user: 'x', jsonSchema: {}, parse: (x) => x })).rejects.toMatchObject({ code: 'offline', message: 'not-ready' });
      expect(state.calls).toHaveLength(0);
    }
    await expect(new OnDeviceLLM({ api: () => undefined }).complete({ system: '', user: 'x', jsonSchema: {}, parse: (x) => x })).rejects.toBeInstanceOf(ProviderError);
  });
  it('maps browser errors to provider codes', async () => {
    const cases: [Error, string][] = [
      [dom('NotSupportedError'), 'unsupported_lang'],
      [dom('QuotaExceededError'), 'unknown'],
      [dom('NotAllowedError'), 'unknown'],
      [dom('InvalidStateError'), 'offline'],
      [new Error('weird'), 'unknown'],
    ];
    for (const [err, code] of cases) {
      const { api } = fakeApi({ promptError: err });
      await expect(new OnDeviceLLM({ api: () => api }).complete({ system: '', user: 'x', jsonSchema: {}, parse: (x) => x })).rejects.toMatchObject({ code });
    }
  });
  it('not JSON → invalid_output (the runner retries once, then moves on)', async () => {
    const { api } = fakeApi({ reply: () => 'no json here' });
    await expect(new OnDeviceLLM({ api: () => api }).complete({ system: '', user: 'x', jsonSchema: {}, parse: (x) => x })).rejects.toMatchObject({ code: 'invalid_output' });
  });
  it('a user abort → aborted; a slow model → offline/timeout', async () => {
    const { api } = fakeApi();
    const ctl = new AbortController();
    ctl.abort();
    await expect(new OnDeviceLLM({ api: () => api }).complete({ system: '', user: 'x', jsonSchema: {}, parse: (x) => x, signal: ctl.signal })).rejects.toMatchObject({ code: 'aborted' });
    const slow = fakeApi({ reply: () => new Promise((r) => setTimeout(() => r('{}'), 200)) });
    await expect(new OnDeviceLLM({ api: () => slow.api, timeoutMs: 10 }).complete({ system: '', user: 'x', jsonSchema: {}, parse: (x) => x })).rejects.toMatchObject({ code: 'offline', message: 'timeout' });
  });
  it('works through the prompt runner (gold path) with a valid answer', async () => {
    const { api } = fakeApi({ reply: () => JSON.stringify({ verdict: 'ok', feedback: 'Bien.', missing: [] }) });
    const out = await runJsonPrompt([new OnDeviceLLM({ api: () => api })], whyGrade, {
      names: { targetLangName: 'Spanish', supportLangName: 'English' },
      ctx: { targetLang: 'es', variety: 'es-ES', levelLabel: 'A2', supportLang: 'en', knownLanguages: [], focusTags: [], registerDefault: '', forbiddenProduction: [], tutorNotes: '' },
      unit: { form: 'estar', function: 'state', contrastWith: ['ser'] },
      contextSentence: 'Hoy ___ cansada.',
      learnerForm: 'estoy',
      reason: 'temporal',
      referenceExplanation: 'estado',
    });
    expect(out.ok).toBe(true);
    if (out.ok) expect(out.providerId).toBe(PROVIDER_IDS.onDevice);
  });
});
