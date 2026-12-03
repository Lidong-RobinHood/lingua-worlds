// ROADMAP M5 composition: the AI facade gates every provider behind enable + key + consent (+ unlock), and the
// build CSP lists exactly the provider endpoints (PRIVACY §3.2). Fake adapters: no network.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GROQ, MISTRAL, OPENROUTER, PROVIDERS, RateLimiter, providerEndpoints } from '@lw/core';
import type { Clock, LLM, ProviderConfig } from '@lw/core';
import { DexieRepos, WebCryptoKeyVault } from '@lw/providers';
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
  it('index.html allows exactly self + the provider endpoints', () => {
    const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
    const csp = /connect-src ([^;]+);/.exec(html)![1]!.trim().split(/\s+/);
    expect(csp).toEqual(["'self'", ...providerEndpoints()]);
    expect(providerEndpoints().length).toBe(new Set(PROVIDERS.flatMap((p) => p.meta.endpoints)).size);
  });
});
