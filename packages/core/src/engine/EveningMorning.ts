// ALGORITHMS §26.5 evening new, morning review: soft weights only, nothing is blocked; daily budget unchanged.
import { EVENING } from '../config/defaults';
import type { CardRow } from '../model/rows';
import type { Clock } from '../ports/platform';

const DAY = 86_400_000;
const hourOf = (clock: Clock, d: Date) => (clock.localHour ? clock.localHour(d) : d.getUTCHours());

export function newWeightAt(clock: Clock, now: Date, enabled: boolean): number {
  return enabled && hourOf(clock, now) >= EVENING.eveningFromHour ? EVENING.newWeight : 1;
}

/** Due-queue bonus for items introduced after 17:00 on the previous local day, before 12:00. */
export function morningBonus(clock: Clock, now: Date, card: CardRow, enabled: boolean): number {
  if (!enabled || card.introducedAt === undefined || hourOf(clock, now) >= EVENING.morningUntilHour) return 0;
  const intro = new Date(card.introducedAt);
  const yesterday = clock.localDayKey(new Date(now.getTime() - DAY));
  return clock.localDayKey(intro) === yesterday && hourOf(clock, intro) >= EVENING.eveningFromHour ? EVENING.morningFirstReviewBonus : 0;
}
