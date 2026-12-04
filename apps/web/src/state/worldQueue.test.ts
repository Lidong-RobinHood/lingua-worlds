import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WORLD_ASSET_WAIT_MS, bounded, serialQueue } from './worldQueue';

describe('world change queue (a language switch can never get stuck)', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('a file load that never reports back is given up after the wait; the change goes on', async () => {
    const never = new Promise<string>(() => undefined);
    const r = bounded(never, WORLD_ASSET_WAIT_MS);
    await vi.advanceTimersByTimeAsync(WORLD_ASSET_WAIT_MS);
    expect(await r).toEqual({ ok: false, reason: 'timeout' });
  });

  it('a load that arrives in time is used; a failed load is reported, never thrown', async () => {
    expect(await bounded(Promise.resolve('css'), 1000)).toEqual({ ok: true, value: 'css' });
    expect(await bounded(Promise.reject(new Error('offline')), 1000)).toEqual({ ok: false, reason: 'error' });
  });

  it('steps run in order, and a step that fails or hangs on a bounded wait does not block the next switch', async () => {
    const run = serialQueue();
    const seen: string[] = [];
    void run(async () => {
      seen.push('first');
      throw new Error('boom');
    });
    void run(async () => {
      await bounded(new Promise(() => undefined), WORLD_ASSET_WAIT_MS); // the theme file never reports back
      seen.push('second');
    });
    const last = run(async () => {
      seen.push('third');
    });
    await vi.advanceTimersByTimeAsync(WORLD_ASSET_WAIT_MS);
    await last;
    expect(seen).toEqual(['first', 'second', 'third']);
  });
});
