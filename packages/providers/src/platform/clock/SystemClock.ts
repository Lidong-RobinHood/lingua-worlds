// Clock and Rng adapters for the running app (core gets them injected, golden rule 4).
import { dayKeyAt, seededRng } from '@lw/core';
import type { Clock, Rng } from '@lw/core';

export const systemClock: Clock = {
  now: () => new Date(),
  localDayKey: (d: Date) => dayKeyAt(d.getTime(), -d.getTimezoneOffset()),
  localHour: (d: Date) => d.getHours(),
};

/** UTC offset of a moment in minutes east of UTC (for pure day helpers in core). */
export const utcOffsetMinutes = (d: Date): number => -d.getTimezoneOffset();

/** A seeded RNG whose seed comes from the platform CSPRNG. */
export function systemRng(): Rng {
  const seed = crypto.getRandomValues(new Uint32Array(1))[0]!;
  return seededRng(seed);
}
