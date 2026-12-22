// ADR-0066 composition: on-device AI on by default where the browser has a model, the guided free cloud key, the
// two switches and the per-task priority. Real Groq/Mistral adapters over FetchHttp with a fake fetch prove that no
// request leaves without a saved key AND a learner action, and that every request is in the request log.
import { describe, expect, it } from 'vitest';
import { FREE_KEY_GUIDE, GROQ, MISTRAL, PROVIDER_IDS, RateLimiter } from '@lw/core';
import type { Clock, LLM, OnDeviceModel, OnDeviceModelState, ProviderConfig } from '@lw/core';
import { DexieRepos, FetchHttp } from '@lw/providers';
import { GroqLLM, MistralLLM, WebCryptoKeyVault } from '@lw/providers/cloud';
import { BrowserOnDeviceModel, OnDeviceLLM } from '@lw/providers/ondevice';
import type { LanguageModelApi } from '@lw/providers/ondevice';
import { freshIdb } from '../../../../packages/providers/test/helpers';
import { createAiFacade } from './aiFacade';

const clock: Clock = { now: () => new Date(Date.UTC(2026, 11, 9, 9)), localDayKey: () => '2026-12-09' } as unknown as Clock;
const KEY = 'gsk_PLAINTEXT_free_key_77';

function fakeBrowserModel(initial: OnDeviceModelState) {
  const s = { avail: initial as OnDeviceModelState, prompts: 0, creates: 0 };
  const api: LanguageModelApi = {
    availability: async () => s.avail,
    async create() {
      s.creates++;
      s.avail = 'available';
      return {
        prompt: async () => {
          s.prompts++;
          return '{"verdict":"ok","feedback":"Bien."}';
        },
        destroy() {},
      };
    },
  };
  return { api, s };
}

async function setup(o: { model?: OnDeviceModelState | 'none' } = {}) {
  const repos = await DexieRepos.open(freshIdb());
  const fetched: string[] = [];
  const fakeFetch = (async (url: string) => {
    fetched.push(String(url));
    return new Response(JSON.stringify({ choices: [{ message: { content: 'pong' } }] }), { status: 200 });
  }) as unknown as typeof fetch;
  const http = new FetchHttp(repos.core, fakeFetch, () => 7);
  let profile = '';
  const vault = new WebCryptoKeyVault(repos.core.db, () => profile, { requirePassphrase: true, iterations: 1000 });
  const browser = fakeBrowserModel(o.model === 'none' || o.model === undefined ? 'unavailable' : o.model);
  const model: OnDeviceModel = new BrowserOnDeviceModel({ api: () => (o.model === 'none' ? undefined : browser.api), log: (r) => repos.core.appendRequestLog(r), now: () => 9 });
  const makeLlm = (cfg: ProviderConfig) => {
    const deps = { http, vault };
    if (cfg.meta.id === PROVIDER_IDS.groq) return new GroqLLM(deps);
    if (cfg.meta.id === PROVIDER_IDS.mistral) return new MistralLLM(deps);
    return undefined;
  };
  const ai = createAiFacade({
    core: repos.core,
    clock,
    vault,
    setVaultProfile: (id) => (profile = id),
    makeLlm,
    makeStt: () => undefined,
    throttle: new RateLimiter(clock),
    onDevice: { model, llm: async () => new OnDeviceLLM({ api: () => browser.api }) },
  });
  return { repos, ai, fetched, browser };
}
const ids = (chain: readonly LLM[]) => chain.map((p) => p.meta.id);

describe('on-device AI (ADR-0066)', () => {
  it('available + default switches: ready with on-device only, no consent sheet, no network', async () => {
    const { ai, fetched, repos } = await setup({ model: 'available' });
    expect(await ai.switches('p1')).toEqual({ onDevice: true, cloud: true });
    const r = await ai.resolveLlm('p1', 'conversation');
    expect(r.kind).toBe('ready');
    if (r.kind === 'ready') expect(ids(r.chain)).toEqual([PROVIDER_IDS.onDevice]);
    expect(fetched).toEqual([]);
    expect(await repos.core.listRequestLog()).toEqual([]);
  });

  it('absent (Safari/iOS) or unavailable: none, the offline path; status says so', async () => {
    for (const model of ['none', 'unavailable'] as const) {
      const { ai } = await setup({ model });
      expect(await ai.onDeviceStatus()).toBe('unavailable');
      expect(await ai.resolveLlm('p1', 'writing')).toEqual({ kind: 'none' });
    }
  });

  it('downloadable/downloading: a feature asks for the download (a tap) instead of starting it', async () => {
    for (const model of ['downloadable', 'downloading'] as const) {
      const { ai, browser } = await setup({ model });
      expect(await ai.resolveLlm('p1', 'writing')).toEqual({ kind: 'download-needed' });
      expect(browser.s.creates).toBe(0); // nothing started
    }
  });

  it('the download is a learner action: progress, one request-log row, then ready', async () => {
    const { ai, repos, browser } = await setup({ model: 'downloadable' });
    await ai.downloadOnDevice();
    expect(browser.s.creates).toBe(1);
    const log = await repos.core.listRequestLog();
    expect(log.map((r) => [r.providerId, r.purpose, r.status])).toEqual([[PROVIDER_IDS.onDevice, 'on-device AI model download (by the browser)', 200]]);
    expect((await ai.resolveLlm('p1')).kind).toBe('ready');
  });

  it('switch off: never used, even when available; switch on again: used', async () => {
    const { ai } = await setup({ model: 'available' });
    await ai.setSwitch('p1', 'onDevice', false);
    expect(await ai.switches('p1')).toEqual({ onDevice: false, cloud: true });
    expect(await ai.resolveLlm('p1')).toEqual({ kind: 'none' });
    await ai.setSwitch('p1', 'onDevice', true);
    expect((await ai.resolveLlm('p1')).kind).toBe('ready');
  });
});

describe('guided free cloud key (ADR-0066)', () => {
  it('saving the key (after the disclosure) stores it encrypted, records consent, turns cloud on; nothing is sent', async () => {
    const { ai, fetched, repos } = await setup({ model: 'none' });
    await ai.vault.setupPassphrase('correct horse');
    await ai.saveGuidedKey('p1', KEY);
    expect(await ai.hasKey('p1', GROQ.keyId)).toBe(true);
    expect((await ai.consent('p1'))[FREE_KEY_GUIDE.providerId]).toBe('2026-12-09');
    expect((await ai.switches('p1')).cloud).toBe(true);
    expect(fetched).toEqual([]);
    expect(JSON.stringify(await repos.core.db.table('secrets').toArray())).not.toContain(KEY);
    const r = await ai.resolveLlm('p1', 'writing');
    expect(r.kind).toBe('ready');
    if (r.kind === 'ready') expect(ids(r.chain)).toEqual([PROVIDER_IDS.groq]); // Mistral has no key
    expect(fetched).toEqual([]); // resolving is not a call
  });

  it('test button: exactly one minimal request, logged without the key', async () => {
    const { ai, fetched, repos } = await setup({ model: 'none' });
    await ai.vault.setupPassphrase('pw-123456');
    await ai.saveGuidedKey('p1', KEY);
    expect(await ai.testConnection('p1', FREE_KEY_GUIDE.providerId)).toEqual({ ok: true });
    expect(fetched).toEqual(['https://api.groq.com/openai/v1/chat/completions']);
    const log = await repos.core.listRequestLog();
    expect(log.map((r) => [r.providerId, r.purpose, r.origin])).toEqual([[PROVIDER_IDS.groq, 'test connection', 'https://api.groq.com']]);
    expect(JSON.stringify(log)).not.toContain(KEY);
  });

  it('cloud switch off: the key stays, cloud is never in a chain', async () => {
    const { ai } = await setup({ model: 'none' });
    await ai.vault.setupPassphrase('pw-123456');
    await ai.saveGuidedKey('p1', KEY);
    await ai.setSwitch('p1', 'cloud', false);
    expect(await ai.resolveLlm('p1', 'writing')).toEqual({ kind: 'none' });
    expect(await ai.hasKey('p1', GROQ.keyId)).toBe(true);
  });
});

describe('priority when both are on (ADR-0066)', () => {
  async function both() {
    const x = await setup({ model: 'available' });
    await x.ai.vault.setupPassphrase('pw-123456');
    await x.ai.saveGuidedKey('p1', KEY);
    return x;
  }
  it('small task (conversation): on-device first, cloud fallback; heavy task (writing): cloud first', async () => {
    const { ai } = await both();
    const small = await ai.resolveLlm('p1', 'conversation');
    const heavy = await ai.resolveLlm('p1', 'writing');
    expect(small.kind === 'ready' && ids(small.chain)).toEqual([PROVIDER_IDS.onDevice, PROVIDER_IDS.groq]);
    expect(heavy.kind === 'ready' && ids(heavy.chain)).toEqual([PROVIDER_IDS.groq, PROVIDER_IDS.onDevice]);
  });
  it('a small task never interrupts: a locked vault or a provider without consent is skipped, on-device runs', async () => {
    const { ai } = await both();
    await ai.vault.lock();
    const small = await ai.resolveLlm('p1', 'conversation');
    expect(small.kind === 'ready' && ids(small.chain)).toEqual([PROVIDER_IDS.onDevice]);
    expect((await ai.resolveLlm('p1', 'writing')).kind).toBe('locked'); // heavy: asks for the passphrase
    await ai.vault.unlock('pw-123456');
    await ai.setKey('p1', MISTRAL.keyId, 'mk'); // no consent for Mistral yet
    const small2 = await ai.resolveLlm('p1', 'conversation');
    expect(small2.kind === 'ready' && ids(small2.chain)).toEqual([PROVIDER_IDS.onDevice, PROVIDER_IDS.groq]);
    expect(await ai.resolveLlm('p1', 'writing')).toMatchObject({ kind: 'consent-needed' });
  });
});

describe('Library articles are cloud-only (owner, 9 Dec 2026)', () => {
  it('no key: corner never offers the on-device download, never resolves to the device', async () => {
    for (const model of ['downloadable', 'available'] as const) {
      const { ai } = await setup({ model });
      expect(await ai.resolveLlm('p1', 'corner')).toMatchObject({ kind: 'none' });
    }
  });
});

describe('privacy: no request without a saved key and a learner action (PRIVACY P2, PROMPTS §0.1)', () => {
  it('default install, every task resolved, status read: zero requests, empty log', async () => {
    for (const model of ['none', 'unavailable', 'downloadable', 'available'] as const) {
      const { ai, fetched, repos } = await setup({ model });
      for (const task of ['default', 'writing', 'conversation', 'corner'] as const) await ai.resolveLlm('p1', task);
      await ai.onDeviceStatus();
      await ai.switches('p1');
      expect(fetched).toEqual([]);
      expect(await repos.core.listRequestLog()).toEqual([]);
    }
  });
  it('test connection without a key: no request', async () => {
    const { ai, fetched } = await setup({ model: 'none' });
    await ai.grantConsent('p1', GROQ.meta.id);
    const r = await ai.testConnection('p1', GROQ.meta.id);
    expect(r.ok).toBe(false);
    expect(fetched).toEqual([]);
  });
});
