// ADR-0095: downloadable open models in the AI facade: the list and its states, "nothing before the tap", one model at a
// time, "Remove frees everything", and where a downloaded model sits in the chain (free chat only, before cloud).
import { describe, expect, it } from 'vitest';
import { GROQ, LOCAL_MODELS, PROVIDER_IDS, ProviderError, RateLimiter } from '@lw/core';
import type { Clock, DeviceProfile, LLM, LocalModelBuild, LocalModelEntry, LocalModelHost, OnDeviceModelState, ProviderConfig } from '@lw/core';
import { DexieRepos, FetchHttp } from '@lw/providers';
import { GroqLLM, WebCryptoKeyVault } from '@lw/providers/cloud';
import { BrowserOnDeviceModel, OnDeviceLLM } from '@lw/providers/ondevice';
import type { LanguageModelApi } from '@lw/providers/ondevice';
import { freshIdb } from '../../../../packages/providers/test/helpers';
import { createAiFacade } from './aiFacade';

const clock: Clock = { now: () => new Date(Date.UTC(2026, 11, 22, 9)), localDayKey: () => '2026-12-22' } as unknown as Clock;
const GPU: DeviceProfile = { webgpu: { available: true, shaderF16: true, maxBufferMb: 4000 }, wasm: true, deviceMemoryGb: 8, freeStorageMb: 50_000 };

class FakeHost implements LocalModelHost {
  downloaded = new Set<string>();
  runtime = false;
  calls: string[] = [];
  constructor(public profile: DeviceProfile) {}
  async device() {
    return this.profile;
  }
  async isDownloaded(e: LocalModelEntry) {
    return this.downloaded.has(e.id);
  }
  async download(e: LocalModelEntry, _b: LocalModelBuild, onProgress: (p: { doneBytes: number; totalBytes: number }) => void) {
    this.calls.push(`download:${e.id}`);
    onProgress({ doneBytes: 1, totalBytes: 2 });
    this.downloaded.add(e.id);
    this.runtime = true;
  }
  async remove(e: LocalModelEntry) {
    this.calls.push(`remove:${e.id}`);
    this.downloaded.delete(e.id);
  }
  async removeRuntime() {
    this.calls.push('removeRuntime');
    this.runtime = false;
  }
  async unload() {}
}

const fakeChat = (): LLM => ({
  meta: { id: PROVIDER_IDS.localModel, label: 'Qwen on this device (may be wrong)', kind: 'free', needsKey: false, offline: true, privacy: 'local', trainsOnInput: 'no', termsUrl: '', termsCheckedOn: '', endpoints: [] },
  caps: { streaming: true, structuredOutput: false },
  async *chat() {
    yield { delta: 'Hola' };
  },
  complete: async () => {
    throw new ProviderError('unknown', PROVIDER_IDS.localModel, 'chat-only');
  },
});

async function setup(o: { profile?: DeviceProfile; chrome?: OnDeviceModelState; noHost?: boolean } = {}) {
  const repos = await DexieRepos.open(freshIdb());
  const fetched: string[] = [];
  const http = new FetchHttp(repos.core, (async (u: string) => (fetched.push(String(u)), new Response('{}'))) as unknown as typeof fetch, () => 7);
  let profile = '';
  const vault = new WebCryptoKeyVault(repos.core.db, () => profile, { requirePassphrase: true, iterations: 1000 });
  const host = new FakeHost(o.profile ?? GPU);
  const chromeApi: LanguageModelApi = { availability: async () => o.chrome ?? 'unavailable', create: async () => ({ prompt: async () => '{}', destroy() {} }) };
  const ai = createAiFacade({
    core: repos.core,
    clock,
    vault,
    setVaultProfile: (id) => (profile = id),
    makeLlm: (cfg: ProviderConfig) => (cfg.meta.id === PROVIDER_IDS.groq ? new GroqLLM({ http, vault }) : undefined),
    makeStt: () => undefined,
    throttle: new RateLimiter(clock),
    onDevice: { model: new BrowserOnDeviceModel({ api: () => chromeApi, log: async () => undefined, now: () => 1 }), llm: async () => new OnDeviceLLM({ api: () => chromeApi }) },
    ...(o.noHost ? {} : { localModels: { host, llm: async () => fakeChat() } }),
  });
  return { ai, host, fetched };
}
const ids = (chain: readonly LLM[]) => chain.map((p) => p.meta.id);
const BEST = LOCAL_MODELS[0]!.id;
const SMALL = LOCAL_MODELS[2]!.id;

describe('model list (ADR-0095)', () => {
  it('lists the catalogue best first, all "not downloaded", and touches no network and no download', async () => {
    const { ai, host, fetched } = await setup();
    const { rows } = await ai.localModels.list('p1');
    expect(rows.map((r) => r.entry.id)).toEqual(LOCAL_MODELS.map((m) => m.id));
    expect(rows.every((r) => r.state.kind === 'missing')).toBe(true);
    expect(rows.every((r) => r.bytes > 100_000_000)).toBe(true);
    expect(host.calls).toEqual([]);
    expect(fetched).toEqual([]);
  });
  it('an iPhone gets every row as "not possible" with its reason', async () => {
    const { ai } = await setup({ profile: { ...GPU, mobileOs: 'ios' } });
    const { rows } = await ai.localModels.list('p1');
    expect(rows.every((r) => r.state.kind === 'not-possible' && r.state.reason === 'phone')).toBe(true);
  });
  it('no engine at all (no host in this build): calm "not possible", never a crash', async () => {
    const { ai } = await setup({ noHost: true });
    const { rows } = await ai.localModels.list('p1');
    expect(rows.every((r) => r.state.kind === 'not-possible')).toBe(true);
  });
  it('shows progress for a running download', async () => {
    const { ai } = await setup();
    const { rows } = await ai.localModels.list('p1', { [BEST]: 43.2 });
    expect(rows[0]!.state).toEqual({ kind: 'downloading', percent: 43 });
  });
  it('refuses to download what this device cannot run', async () => {
    const { ai, host } = await setup({ profile: { ...GPU, mobileOs: 'ios' } });
    await expect(ai.localModels.download('p1', BEST, () => undefined)).rejects.toThrow('not-possible:phone');
    expect(host.calls).toEqual([]);
  });
});

describe('download, use, remove', () => {
  it('a download (the tap) selects the first model; "in use" shows; one at a time', async () => {
    const { ai, host } = await setup();
    await ai.localModels.download('p1', SMALL, () => undefined);
    expect(await ai.localModels.selectedId('p1')).toBe(SMALL);
    await ai.localModels.download('p1', BEST, () => undefined);
    expect(await ai.localModels.selectedId('p1')).toBe(SMALL); // choosing is separate; the UI replaces after the new one is ready
    await ai.localModels.select('p1', BEST);
    const { rows } = await ai.localModels.list('p1');
    expect(rows.find((r) => r.entry.id === BEST)!.state.kind).toBe('in-use');
    expect(rows.find((r) => r.entry.id === SMALL)!.state.kind).toBe('ready');
    expect(host.calls.filter((c) => c.startsWith('download'))).toEqual([`download:${SMALL}`, `download:${BEST}`]);
  });
  it('Remove frees everything: the model, and the runtime once no model is left', async () => {
    const { ai, host } = await setup();
    await ai.localModels.download('p1', SMALL, () => undefined);
    await ai.localModels.download('p1', BEST, () => undefined);
    await ai.localModels.remove('p1', SMALL);
    expect(host.runtime).toBe(true); // another model still needs it
    await ai.localModels.remove('p1', BEST);
    expect(host.downloaded.size).toBe(0);
    expect(host.runtime).toBe(false);
    expect(await ai.localModels.selectedId('p1')).toBeUndefined();
  });
});

describe('chain order (ADR-0066 + ADR-0095)', () => {
  async function withCloud() {
    const s = await setup({ chrome: 'available' });
    await s.ai.vault.setupPassphrase('correct horse');
    await s.ai.saveGuidedKey('p1', 'gsk_x');
    return s;
  }
  it('a downloaded, selected model comes first for conversation, before the browser model and the cloud', async () => {
    const { ai } = await withCloud();
    await ai.localModels.download('p1', BEST, () => undefined);
    const r = await ai.resolveLlm('p1', 'conversation');
    expect(r.kind === 'ready' && ids(r.chain)).toEqual([PROVIDER_IDS.localModel, PROVIDER_IDS.onDevice, GROQ.meta.id]);
  });
  it('writing feedback, reports, probes and Library articles never go to the downloaded model', async () => {
    const { ai } = await withCloud();
    await ai.localModels.download('p1', BEST, () => undefined);
    for (const task of ['writing', 'why', 'hooks', 'transfer', 'contexts', 'default', 'corner'] as const) {
      const r = await ai.resolveLlm('p1', task);
      const chain = r.kind === 'ready' || r.kind === 'locked' ? ids(r.chain) : [];
      expect(chain, task).not.toContain(PROVIDER_IDS.localModel);
    }
  });
  it('without any cloud key, writing still gets no local model (corrections are off for every entry)', async () => {
    const { ai } = await setup();
    await ai.localModels.download('p1', BEST, () => undefined);
    expect(await ai.resolveLlm('p1', 'writing')).toEqual({ kind: 'none' });
    const c = await ai.resolveLlm('p1', 'conversation');
    expect(c.kind === 'ready' && ids(c.chain)).toEqual([PROVIDER_IDS.localModel]);
  });
  it('nothing selected or removed: the model is not in the chain; no request left the device', async () => {
    const { ai, fetched } = await setup();
    await ai.localModels.download('p1', BEST, () => undefined);
    await ai.localModels.remove('p1', BEST);
    expect(await ai.resolveLlm('p1', 'conversation')).toEqual({ kind: 'none' });
    expect(fetched).toEqual([]);
  });
});
