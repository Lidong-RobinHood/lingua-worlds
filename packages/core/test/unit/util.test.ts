import { describe, expect, it } from 'vitest';
import { dayKeyAt, endOfLocalDay, nextDayKey } from '../../src/util/day';
import { uuidv7 } from '../../src/util/ids';
import { seededRng } from '../../src/util/rng';

const clockAt = (ms: number) => ({ now: () => new Date(ms), localDayKey: () => '' });

describe('day keys (DAY_START_HOUR = 4)', () => {
  const vienna = 60; // UTC+1 in winter
  it('03:59 local belongs to the previous day, 04:00 to the new day', () => {
    expect(dayKeyAt(Date.UTC(2026, 11, 3, 2, 59), vienna)).toBe('2026-12-02');
    expect(dayKeyAt(Date.UTC(2026, 11, 3, 3, 0), vienna)).toBe('2026-12-03');
  });
  it('end of local day is the next 04:00 local', () => {
    expect(endOfLocalDay(Date.UTC(2026, 11, 3, 10, 0), vienna)).toBe(Date.UTC(2026, 11, 4, 3, 0));
  });
  it('nextDayKey crosses month and year', () => {
    expect(nextDayKey('2026-12-31')).toBe('2027-01-01');
  });
});

describe('uuidv7 and seeded rng', () => {
  it('is deterministic for the same seed and time-ordered', () => {
    const a = uuidv7(clockAt(1_000_000), seededRng(1));
    expect(a).toBe(uuidv7(clockAt(1_000_000), seededRng(1)));
    expect(a).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(uuidv7(clockAt(2_000_000), seededRng(1)) > a).toBe(true);
  });
  it('forks are independent and reproducible', () => {
    const r = seededRng(42);
    expect(r.fork('x').next()).toBe(seededRng(42).fork('x').next());
    expect(r.fork('x').next()).not.toBe(r.fork('y').next());
  });
});
