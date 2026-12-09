// Learner check round 6 (N6): when today's ticket has no steps (today's new items are met and nothing is due yet),
// the Journal says when the next review is ready instead of a bare "Nothing is ready".
import { describe, expect, it } from 'vitest';
import { nextReady } from './restLine';

const H = 3_600_000;
const day = (ts: number) => new Date(ts).toISOString().slice(0, 10); // UTC days stand in for local days here
const now = Date.UTC(2026, 11, 9, 10, 0);
const card = (due: number, status = 'active') => ({ due, status });

describe('nextReady', () => {
  it('is undefined without active cards', () => {
    expect(nextReady([], now, day)).toBeUndefined();
    expect(nextReady([card(now + H, 'suspended'), card(now + H, 'locked')], now, day)).toBeUndefined();
  });
  it('names the earliest future review: later today, tomorrow or a later day', () => {
    expect(nextReady([card(now + 5 * H), card(now + 3 * H)], now, day)).toEqual({ when: 'today', at: now + 3 * H });
    expect(nextReady([card(now + 20 * H), card(now + 50 * H)], now, day)).toEqual({ when: 'tomorrow', at: now + 20 * H });
    expect(nextReady([card(now + 80 * H)], now, day)).toEqual({ when: 'later', at: now + 80 * H });
  });
  it('ignores reviews already due (held back today, e.g. a sibling) and parked or suspended cards', () => {
    expect(nextReady([card(now - H), card(now + 2 * H), card(now + H, 'parked')], now, day)).toEqual({ when: 'today', at: now + 2 * H });
  });
});
