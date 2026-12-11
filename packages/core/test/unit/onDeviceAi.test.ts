// ADR-0066: on-device AI on by default where the browser has a built-in model; a guided free cloud key is
// optional; per task, small jobs prefer on-device and heavy jobs prefer cloud. Pure rules, no network.
import { describe, expect, it } from 'vitest';
import {
  AI_HEAVY_TASKS,
  FREE_KEY_GUIDE,
  ON_DEVICE_LLM,
  PROVIDERS,
  PROVIDER_IDS,
  aiSwitches,
  gateChain,
  orderForTask,
  providerEndpoints,
  resolveChain,
  suggestedProviderConfigs,
} from '../../src';
import type { AiTask, ProviderMeta } from '../../src';

const p = (id: string, privacy: ProviderMeta['privacy'] = 'third-party') => ({ meta: { id, privacy } as ProviderMeta });
const local = p(PROVIDER_IDS.onDevice, 'local');
const groq = p(PROVIDER_IDS.groq);
const mistral = p(PROVIDER_IDS.mistral);

describe('on-device provider config (ADR-0066)', () => {
  it('is local, keyless, offline, has no endpoint and is listed', () => {
    expect(ON_DEVICE_LLM.meta).toMatchObject({ id: PROVIDER_IDS.onDevice, privacy: 'local', needsKey: false, offline: true, trainsOnInput: 'no', endpoints: [] });
    expect(PROVIDERS).toContain(ON_DEVICE_LLM);
  });
  it('adds no origin to the CSP connect-src list', () => {
    expect(providerEndpoints()).not.toContain('');
    expect(providerEndpoints().every((e) => e.startsWith('https://'))).toBe(true);
  });
  it('is never part of the stored cloud chain suggestion', () => {
    const rows = suggestedProviderConfigs('p1', 0);
    expect(rows.flatMap((r) => r.chain)).not.toContain(PROVIDER_IDS.onDevice);
  });
});

describe('free key guide (ADR-0066)', () => {
  it('names a free, key-based text provider the app supports, with an https key page', () => {
    const cfg = PROVIDERS.find((x) => x.meta.id === FREE_KEY_GUIDE.providerId)!;
    expect(cfg).toBeDefined();
    expect(cfg.meta).toMatchObject({ kind: 'free', needsKey: true, privacy: 'third-party' });
    expect(FREE_KEY_GUIDE.keyPageUrl).toMatch(/^https:\/\//);
    expect(cfg.meta.id).not.toBe(PROVIDER_IDS.gemini); // never suggested by default (PRIVACY §3.5)
  });
});

describe('switches (ADR-0066 defaults)', () => {
  it('both default on; only an explicit false switches one off', () => {
    expect(aiSwitches(undefined, undefined)).toEqual({ onDevice: true, cloud: true });
    expect(aiSwitches(false, undefined)).toEqual({ onDevice: false, cloud: true });
    expect(aiSwitches(true, false)).toEqual({ onDevice: true, cloud: false });
  });
});

describe('orderForTask (ADR-0066 priority)', () => {
  const tasks: AiTask[] = ['default', 'writing', 'conversation', 'why', 'transfer', 'hooks', 'contexts'];  // 'corner' is cloud-only, tested below
  it('small tasks: on-device first; heavy tasks: cloud first', () => {
    for (const task of tasks) {
      const got = orderForTask(task, [local], [mistral, groq]).map((x) => x.meta.id);
      if (AI_HEAVY_TASKS.includes(task)) expect(got).toEqual(['mistral', 'groq', PROVIDER_IDS.onDevice]);
      else expect(got).toEqual([PROVIDER_IDS.onDevice, 'mistral', 'groq']);
    }
  });
  it('writing and the corner articles are heavy; conversation is small', () => {
    expect(AI_HEAVY_TASKS).toContain('writing');
    expect(AI_HEAVY_TASKS).toContain('corner');
    expect(AI_HEAVY_TASKS).not.toContain('conversation');
  });
  it('Library corner articles are cloud-only (owner, 9 Dec 2026): never the on-device model, even without a key', () => {
    expect(orderForTask('corner', [local], [groq]).map((x) => x.meta.id)).toEqual([groq.meta.id]);
    expect(orderForTask('corner', [local], [])).toEqual([]);
  });

  it('one side missing: the other alone, in its order', () => {
    expect(orderForTask('writing', [local], [])).toEqual([local]);
    expect(orderForTask('conversation', [], [groq])).toEqual([groq]);
    expect(orderForTask('default', [], [])).toEqual([]);
  });
});

describe('gateChain / resolveChain: a local provider needs no consent (ADR-0066)', () => {
  it('on-device alone is ready without any consent record', () => {
    expect(gateChain([local], {})).toEqual({ kind: 'ready', chain: [local] });
  });
  it('a cloud fallback without consent still asks first (a fallback never reaches an unconfirmed provider)', () => {
    expect(gateChain([local, groq], {})).toEqual({ kind: 'consent-needed', providers: [groq] });
    expect(gateChain([local, groq], { groq: '2026-12-09' })).toEqual({ kind: 'ready', chain: [local, groq] });
    expect(gateChain([], {})).toEqual({ kind: 'none' });
  });
  it('resolveChain keeps its row semantics and exempts local providers', () => {
    const row = { profileId: 'p1', kind: 'llm' as const, task: 'default', chain: [PROVIDER_IDS.onDevice], enabled: true, updatedAt: 0 };
    expect(resolveChain([local], row, {})).toEqual({ kind: 'ready', chain: [local] });
  });
});
