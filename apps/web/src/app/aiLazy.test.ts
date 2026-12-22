// ADR-0103: the stand-in the start-up holds for the AI facade loads the real one only when a call needs it.
import { describe, expect, it, vi } from 'vitest';
import type { CallThrottle } from '@lw/core';
import type { AiFacade } from './aiFacade';
import { lazyAiFacade } from './aiLazy';

const throttle = {} as CallThrottle;
function fake(unlocked = true) {
  const lock = vi.fn(async () => undefined);
  const real = {
    consent: vi.fn(async () => ({})),
    vault: { isUnlocked: () => unlocked, isPassphraseProtected: vi.fn(async () => true), lock },
    localModels: { selectedId: vi.fn(async () => 'm1') },
  } as unknown as AiFacade;
  return { real, lock };
}

describe('lazyAiFacade', () => {
  it('answers the provider lists, the throttle and "locked" without loading anything', async () => {
    const load = vi.fn();
    const ai = lazyAiFacade(load, throttle);
    expect(ai.providers.length).toBeGreaterThan(0);
    expect(ai.llmProviders.length).toBeGreaterThan(0);
    expect(ai.sttProviders.length).toBeGreaterThan(0);
    expect(ai.throttle).toBe(throttle);
    expect(ai.vault.isUnlocked()).toBe(false);
    await ai.vault.lock(); // page hide before any AI use: nothing to lock, nothing to load
    expect(load).not.toHaveBeenCalled();
  });

  it('loads once on the first call and forwards calls, also on nested members', async () => {
    const { real } = fake();
    const load = vi.fn(async () => real);
    const ai = lazyAiFacade(load, throttle);
    expect(await ai.consent('p1')).toEqual({});
    expect(await ai.vault.isPassphraseProtected()).toBe(true);
    expect(await ai.localModels.selectedId('p1')).toBe('m1');
    expect(load).toHaveBeenCalledTimes(1);
  });

  it('reports the real vault state and locks it once the facade exists', async () => {
    const { real, lock } = fake(true);
    const ai = lazyAiFacade(async () => real, throttle);
    await ai.consent('p1');
    expect(ai.vault.isUnlocked()).toBe(true);
    await ai.vault.lock();
    expect(lock).toHaveBeenCalledTimes(1);
  });

  it('does not remember a failed load (offline before the chunk was cached): the next call tries again', async () => {
    const { real } = fake();
    const load = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue(real);
    const ai = lazyAiFacade(load, throttle);
    await expect(ai.consent('p1')).rejects.toThrow('offline');
    expect(await ai.consent('p1')).toEqual({});
    expect(load).toHaveBeenCalledTimes(2);
  });
});
