// Local day keys with the day starting at DAY_START_HOUR (ALGORITHMS §0). Pure: the caller passes the
// UTC offset of the moment (minutes east of UTC), so core never reads the device time zone.
import { DAY_START_HOUR } from '../config/defaults';

export function dayKeyAt(ms: number, utcOffsetMinutes: number, dayStartHour = DAY_START_HOUR): string {
  const shifted = new Date(ms + (utcOffsetMinutes - dayStartHour * 60) * 60_000);
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const d = String(shifted.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** End of the local day containing `ms` (exclusive), as epoch ms. */
export function endOfLocalDay(ms: number, utcOffsetMinutes: number, dayStartHour = DAY_START_HOUR): number {
  const shifted = ms + (utcOffsetMinutes - dayStartHour * 60) * 60_000;
  const startOfShiftedDay = Math.floor(shifted / 86_400_000) * 86_400_000;
  return startOfShiftedDay + 86_400_000 - (utcOffsetMinutes - dayStartHour * 60) * 60_000;
}

export function nextDayKey(key: string): string {
  const [y, m, d] = key.split('-').map(Number) as [number, number, number];
  const t = new Date(Date.UTC(y, m - 1, d + 1));
  return `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, '0')}-${String(t.getUTCDate()).padStart(2, '0')}`;
}

/**
 * Start (epoch ms, to the minute) of the local day that contains `now`, found from the Clock's day keys alone
 * (core never reads the device time zone). Used for day-indexed forecasts (ALGORITHMS §15).
 */
export function localDayStart(dayKeyOf: (d: Date) => string, now: Date): number {
  const key = dayKeyOf(now);
  let lo = now.getTime() - 30 * 3_600_000; // certainly the previous local day
  let hi = now.getTime(); // in today
  while (hi - lo > 60_000) {
    const mid = Math.floor((lo + hi) / 2);
    if (dayKeyOf(new Date(mid)) === key) hi = mid;
    else lo = mid;
  }
  return hi;
}
