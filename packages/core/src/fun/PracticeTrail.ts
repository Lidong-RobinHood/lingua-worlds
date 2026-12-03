// ALGORITHMS §22 practice trail (no guilt UI, golden rule 11): `totalDays` never decreases; a run continues while no
// rolling 7-day window has more than 2 missed days (≥ 5 of 7 practised; up to 2 rest days are automatic). A broken run
// starts a new one silently and the UI shows "Welcome back"; nothing here produces loss copy or overdue counts.
import { TRAIL_RUN } from '../config/defaults';
import { dayNumberOfKey, keyOfDayNumber } from '../culture/CalendarEngine';

export interface TrailState {
  /** days with ≥ 1 completed session; cumulative, never decreases. */
  totalDays: number;
  /** practised days in the current run. */
  currentRun: number;
  /** first day key of the current run (undefined when no run yet). */
  runStart?: string;
  /** the learner returns after a run ended: show "Welcome back" (never a loss message). */
  welcomeBack: boolean;
  /** the last 7 local days, oldest first (true = practised), for the trail strip. */
  week: boolean[];
}

/**
 * @param practisedDays day keys (local days, DAY_START_HOUR) with ≥ 1 completed session
 * @param todayKey today's local day key; today counts as pending (not a miss) until practised
 * @param prev previous state: `totalDays` is kept monotone even if session rows disappear (e.g. a partial import)
 */
export function practiceTrail(practisedDays: readonly string[], todayKey: string, prev?: Pick<TrailState, 'totalDays'>): TrailState {
  const today = dayNumberOfKey(todayKey);
  const days = new Set([...practisedDays].map(dayNumberOfKey).filter((n) => n <= today));
  const totalDays = Math.max(prev?.totalDays ?? 0, days.size);
  const maxMiss = TRAIL_RUN.windowDays - TRAIL_RUN.minDays;
  const missed = (n: number) => n !== today && !days.has(n);
  const week = Array.from({ length: TRAIL_RUN.windowDays }, (_, i) => days.has(today - (TRAIL_RUN.windowDays - 1) + i));

  if (days.size === 0) return { totalDays, currentRun: 0, welcomeBack: false, week };
  const earliest = Math.min(...days);
  // Walk back from today while every 7-day window inside [s, today] keeps ≤ maxMiss misses.
  let s = today;
  while (s - 1 >= earliest) {
    const cand = s - 1;
    let misses = 0;
    for (let k = cand; k < cand + TRAIL_RUN.windowDays && k <= today; k++) if (missed(k)) misses++;
    if (misses > maxMiss) break;
    s = cand;
  }
  while (s < today && !days.has(s)) s++; // the run starts on a practised day
  let currentRun = 0;
  for (let n = s; n <= today; n++) if (days.has(n)) currentRun++;
  const brokeBefore = [...days].some((n) => n < s);
  const welcomeBack = brokeBefore && currentRun <= (days.has(today) ? 1 : 0);
  return { totalDays, currentRun, ...(currentRun > 0 ? { runStart: keyOfDayNumber(s) } : {}), welcomeBack, week };
}
