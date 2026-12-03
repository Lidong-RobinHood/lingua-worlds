// Principle A5 / DATA_MODEL §4 rule 2: card state is a cache; replaying the append-only log reproduces it.
// The live path (SessionService) and the rebuild both go through applyEventToCard, so they cannot diverge.
import type { ReviewEvent } from '../model/events';
import type { CardRow } from '../model/rows';
import { RETENTION } from '../config/defaults';
import type { SchedulerService } from './SchedulerService';
import { newCardRow } from './SchedulerService';

export const cardKey = (c: Pick<CardRow, 'profileId' | 'unitId' | 'facet'>): string => `${c.profileId}|${c.unitId}|${c.facet}`;

/** Applies one event to its card. Events without a rating leave FSRS fields untouched (TEST_PLAN §4.1 #2). */
export function applyEventToCard(sched: SchedulerService, card: CardRow | undefined, ev: ReviewEvent): CardRow | undefined {
  if (ev.rating === undefined || ev.kind === 'void') return card;
  const at = new Date(ev.ts);
  const base = card ?? newCardRow(ev.profileId, ev.unitId, ev.facet, at);
  return sched.apply(base, ev.rating, at, ev.desiredRetention ?? RETENTION.grow).next;
}

const FSRS_RESET: Pick<CardRow, 'state' | 'stability' | 'difficulty' | 'elapsedDays' | 'scheduledDays' | 'reps' | 'lapses' | 'learningSteps'> = {
  state: 0, stability: 0, difficulty: 0, elapsedDays: 0, scheduledDays: 0, reps: 0, lapses: 0, learningSteps: 0,
};

export class ReplayService {
  constructor(private readonly sched: SchedulerService) {}

  /**
   * Rebuild cards from `baseCards` (introduction rows: status, introducedAt …) and the event log.
   * Non-voided events with a rating are folded in ts order (ties by id).
   */
  rebuild(baseCards: CardRow[], events: ReviewEvent[]): CardRow[] {
    const voided = new Set(events.filter((e) => e.kind === 'void' && e.voidsEventId).map((e) => e.voidsEventId!));
    const cards = new Map<string, CardRow>();
    for (const c of baseCards) {
      const reset: CardRow = { ...c, ...FSRS_RESET, due: c.introducedAt ?? c.due, updatedAt: c.introducedAt ?? c.updatedAt };
      delete reset.lastReview;
      cards.set(cardKey(c), reset);
    }
    const ordered = events
      .filter((e) => !voided.has(e.id))
      .sort((a, b) => a.ts - b.ts || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    for (const ev of ordered) {
      const k = cardKey(ev);
      const next = applyEventToCard(this.sched, cards.get(k), ev);
      if (next) cards.set(k, next);
    }
    return [...cards.values()];
  }
}
