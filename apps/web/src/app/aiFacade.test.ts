// ROADMAP M5 composition: the AI facade gates every provider behind enable + key + consent (+ unlock), and the
// build CSP lists exactly the provider endpoints (PRIVACY §3.2). Fake adapters: no network.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GROQ, LOCAL_MODEL_HOSTS, MISTRAL, OPENROUTER, PROVIDERS, RateLimiter, providerEndpoints } from '@lw/core';
import type { Clock, LLM, LocalSpeechModelStatus, ProviderConfig, STT } from '@lw/core';
import { DexieRepos } from '@lw/providers';
import { WebCryptoKeyVault } from '@lw/providers/cloud';
import { freshIdb } from '../../../../packages/providers/test/helpers';
import { createAiFacade } from './aiFacade';

const clock: Clock = { now: () => new Date(Date.UTC(2026, 11, 3, 9)), localDayKey: () => '2026-12-03' } as unknown as Clock;

function fakeLlm(cfg: ProviderConfig, built: string[]): LLM & { testConnection(): Promise<{ ok: true }> } {
  built.push(cfg.meta.id);
  return {
    meta: cfg.meta,
    caps: cfg.caps,
    async *chat() {
      yield { delta: 'hola' };
    },
    complete: async <T,>() => ({}) as T,
    testConnection: async () => ({ ok: true }),
  };
}

async function setup() {
  const repos = await DexieRepos.open(freshIdb());
  let profile = '';
  const vault = new WebCryptoKeyVault(repos.core.db, () => profile, { requirePassphrase: true, iterations: 1000 });
  const built: string[] = [];
  const ai = createAiFacade({
    core: repos.core,
    clock,
    vault,
    setVaultProfile: (id) => (profile = id),
    makeLlm: (cfg) => fakeLlm(cfg, built),
    makeStt: () => undefined,
    throttle: new RateLimiter(clock),
  });
  return { repos, ai, built };
}

describe('AI facade (PROMPTS §0.1)', () => {
  it('default install: no chain, nothing constructed', async () => {
    const { ai, built } = await setup();
    expect(await ai.resolveLlm('p1', 'writing')).toEqual({ kind: 'none' });
    expect(built).toEqual([]);
    const s = await ai.configsOrSuggested('p1');
    expect(s.suggested).toBe(true);
    expect(s.rows.find((r) => r.kind === 'llm')!.chain).toEqual([MISTRAL.meta.id, GROQ.meta.id]);
  });

  it('first key needs the passphrase vault, stores the suggested chains, then asks for consent', async () => {
    const { ai, repos } = await setup();
    await expect(ai.setKey('p1', MISTRAL.keyId, 'sk-1')).rejects.toThrow('passphrase-required');
    await ai.vault.setupPassphrase('correct horse');
    await ai.setKey('p1', MISTRAL.keyId, '  sk-1 ');
    expect(await ai.hasKey('p1', MISTRAL.keyId)).toBe(true);
    expect((await repos.core.listProviderConfigs('p1')).map((r) => r.kind).sort()).toEqual(['llm', 'stt']);
    const r = await ai.resolveLlm('p1', 'writing');
    expect(r.kind).toBe('consent-needed');
    if (r.kind === 'consent-needed') expect(r.providers.map((p) => p.meta.id)).toEqual([MISTRAL.meta.id]); // Groq has no key
    expect(await ai.testConnection('p1', MISTRAL.meta.id)).toEqual({ ok: false, code: 'auth', detail: 'no-consent' });
    const c = await ai.grantConsent('p1', MISTRAL.meta.id);
    expect(c).toEqual({ [MISTRAL.meta.id]: '2026-12-03' });
    const ready = await ai.resolveLlm('p1', 'writing');
    expect(ready.kind).toBe('ready');
    expect(await ai.testConnection('p1', MISTRAL.meta.id)).toEqual({ ok: true });
  });

  it('a locked vault resolves to `locked` until unlocked; reset deletes every key', async () => {
    const { ai } = await setup();
    await ai.vault.setupPassphrase('pw');
    await ai.setKey('p1', GROQ.keyId, 'gsk');
    await ai.grantConsent('p1', GROQ.meta.id);
    await ai.vault.lock();
    expect((await ai.resolveLlm('p1')).kind).toBe('locked');
    expect(await ai.vault.unlock('nope')).toBe(false);
    expect(await ai.vault.unlock('pw')).toBe(true);
    expect((await ai.resolveLlm('p1')).kind).toBe('ready');
    await ai.vault.resetVault();
    expect(await ai.hasKey('p1', GROQ.keyId)).toBe(false);
    expect(await ai.vault.isPassphraseProtected()).toBe(false);
    expect((await ai.resolveLlm('p1')).kind).toBe('none');
  });

  it('OpenRouter is skipped until a model is chosen; a disabled row resolves to none', async () => {
    const { ai, built } = await setup();
    await ai.vault.setupPassphrase('pw');
    await ai.setKey('p1', OPENROUTER.keyId, 'or');
    const row = (await ai.configs('p1')).find((r) => r.kind === 'llm')!;
    await ai.saveConfig({ ...row, chain: [OPENROUTER.meta.id] });
    expect((await ai.resolveLlm('p1')).kind).toBe('none');
    expect(built).toEqual([]);
    await ai.saveConfig({ ...row, chain: [OPENROUTER.meta.id], modelOverrides: { [OPENROUTER.meta.id]: 'some/model:free' } });
    expect((await ai.resolveLlm('p1')).kind).toBe('consent-needed');
    await ai.saveConfig({ ...row, enabled: false, chain: [OPENROUTER.meta.id] });
    expect((await ai.resolveLlm('p1')).kind).toBe('none');
  });
});

describe('CSP connect-src (PRIVACY §3.2)', () => {
  it('index.html allows exactly self + the provider endpoints + the model download hosts (ADR-0095)', () => {
    const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
    const csp = /connect-src ([^;]+);/.exec(html)![1]!.trim().split(/\s+/);
    expect(csp).toEqual(["'self'", ...providerEndpoints(), ...LOCAL_MODEL_HOSTS]);
    expect(providerEndpoints().length).toBe(new Set(PROVIDERS.flatMap((p) => p.meta.endpoints)).size);
  });
});

describe('speech route (ADR-0055)', () => {
  async function speechSetup(opts: { webSpeech?: boolean; recorder?: boolean; local?: LocalSpeechModelStatus['state'] | 'none' } = {}) {
    const repos = await DexieRepos.open(freshIdb());
    let profile = '';
    const vault = new WebCryptoKeyVault(repos.core.db, () => profile, { requirePassphrase: true, iterations: 1000 });
    const model = { state: (opts.local ?? 'missing') as LocalSpeechModelStatus['state'], downloads: 0 };
    const fakeStt = (cfg: ProviderConfig): STT => ({
      meta: cfg.meta,
      caps: cfg.caps,
      isAvailable: async () => (cfg.meta.id === 'web-speech' ? !!opts.webSpeech : cfg.meta.id === 'whisper-local' ? model.state === 'ready' : true),
      start: async () => ({ stop: async () => undefined, abort: () => undefined }),
    });
    const ai = createAiFacade({
      core: repos.core,
      clock,
      vault,
      setVaultProfile: (id) => (profile = id),
      makeLlm: () => undefined,
      makeStt: fakeStt,
      throttle: new RateLimiter(clock),
      recorderAvailable: async () => opts.recorder ?? true,
      ...(opts.local === 'none'
        ? {}
        : {
            localSpeech: {
              status: async () => ({ state: model.state, bytes: 92_000_000 }),
              download: async (on) => {
                on?.(1, 1);
                model.downloads++;
                model.state = 'ready';
              },
              remove: async () => void (model.state = 'missing'),
            },
          }),
    });
    return { ai, repos, model };
  }

  it('iPhone Home Screen app, nothing set up: record-and-compare, with the on-device model on offer', async () => {
    const { ai } = await speechSetup({ webSpeech: false });
    expect(await ai.speechRoute('p1', 'ja-JP')).toEqual({ kind: 'selfCheck', offer: ['downloadModel'] });
    expect(ai.sttProviders.map((p) => p.meta.id)).toEqual(['groq-whisper', 'web-speech', 'whisper-local']);
  });

  it('downloading the model (a tap) switches the on-device recogniser on, without a consent sheet', async () => {
    const { ai, model, repos } = await speechSetup();
    const progress: number[] = [];
    await ai.localSpeech.download('p1', (done) => progress.push(done));
    expect(model.downloads).toBe(1);
    expect(progress).toEqual([1]);
    expect(await ai.speechRoute('p1', 'ja-JP')).toEqual({ kind: 'recognise', providerId: 'whisper-local', via: 'onDevice' });
    const r = await ai.resolveStt('p1', 'ja-JP');
    expect(r.kind === 'ready' && r.chain.map((c) => c.meta.id)).toEqual(['whisper-local']);
    // no text provider was switched on by this, and nothing was logged as a request
    expect(await ai.resolveLlm('p1')).toEqual({ kind: 'none' });
    expect(await repos.core.listRequestLog?.()).toEqual([]);
    await ai.localSpeech.remove('p1');
    expect(await ai.speechRoute('p1', 'ja-JP')).toEqual({ kind: 'selfCheck', offer: ['downloadModel'] });
  });

  it('Chromium: the browser recogniser is offered, used once switched on (after its consent sheet)', async () => {
    const { ai } = await speechSetup({ webSpeech: true, local: 'unsupported' });
    expect(await ai.speechRoute('p1', 'es-ES')).toEqual({ kind: 'selfCheck', offer: ['browser'] });
    await ai.enableStt('p1', 'web-speech');
    expect(await ai.speechRoute('p1', 'es-ES')).toEqual({ kind: 'recognise', providerId: 'web-speech', via: 'browser' });
    expect((await ai.resolveStt('p1', 'es-ES')).kind).toBe('consent-needed');
  });

  it('a saved Groq key comes first; the on-device model stays as the next in line', async () => {
    const { ai } = await speechSetup();
    await ai.vault.setupPassphrase('correct horse');
    await ai.setKey('p1', GROQ.keyId, 'gsk');
    await ai.localSpeech.download('p1');
    expect(await ai.speechRoute('p1', 'fr-FR')).toEqual({ kind: 'recognise', providerId: 'groq-whisper', via: 'cloud' });
    expect((await ai.configs('p1')).find((r) => r.kind === 'stt')!.chain).toEqual(['groq-whisper', 'whisper-local']);
  });

  it('no microphone: typing only; no on-device support: nothing is offered', async () => {
    expect(await (await speechSetup({ recorder: false })).ai.speechRoute('p1', 'es-ES')).toEqual({ kind: 'none' });
    const none = await speechSetup({ local: 'none' });
    expect(await none.ai.speechRoute('p1', 'es-ES')).toEqual({ kind: 'selfCheck', offer: [] });
    expect(await none.ai.localSpeech.status()).toEqual({ state: 'unsupported', bytes: 0 });
    await expect(none.ai.localSpeech.download('p1')).rejects.toThrow('unsupported');
  });
});

describe('CSP for the on-device recogniser (ADR-0055)', () => {
  it('allows WebAssembly, same-origin workers and blob playback; no new origin', () => {
    const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
    expect(/script-src ([^;]+);/.exec(html)![1]!.trim().split(/\s+/)).toEqual(["'self'", "'wasm-unsafe-eval'"]);
    expect(html).toContain("worker-src 'self'");
    expect(html).toContain("media-src 'self' blob:");
  });
});
