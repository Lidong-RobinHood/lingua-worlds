// Principle A5 / DATA_MODEL §4 rule 2: card state is a cache; replaying the append-only log reproduces it.
// The live path (SessionService) and the rebuild both go through applyEventToCard, so they cannot diverge.
import type { ReviewEvent } from '../model/events';
import type { CardRow, CardSnapshot } from '../model/rows';
import { JUMP_AHEAD, RETENTION } from '../config/defaults';
import { probationReview } from '../engine/ChallengeService';
import type { SchedulerService } from './SchedulerService';
import { newCardRow } from './SchedulerService';

export const cardKey = (c: Pick<CardRow, 'profileId' | 'unitId' | 'facet'>): string => `${c.profileId}|${c.unitId}|${c.facet}`;

/** Applies one event to its card. Events without a rating leave FSRS fields untouched (TEST_PLAN §4.1 #2). */
export function applyEventToCard(sched: SchedulerService, card: CardRow | undefined, ev: ReviewEvent): CardRow | undefined {
  if (ev.kind === 'void') return card;
  const at = new Date(ev.ts);
  if (ev.rating === undefined) return ev.origin === 'revise' && ev.fsrsAfter ? seededByRevise(card ?? newCardRow(ev.profileId, ev.unitId, ev.facet, at), ev, ev.fsrsAfter) : card;
  const base = card ?? newCardRow(ev.profileId, ev.unitId, ev.facet, at);
  const next = sched.apply(base, ev.rating, at, ev.desiredRetention ?? RETENTION.grow).next;
  // §26.2 probation, as in the live path: a failure of a seeded card resets it to New
  const probation = probationReview({ card: base, rating: ev.rating, ts: ev.ts });
  return probation.reset && probation.card ? probation.card : next;
}

/** ADR-0108: the event that made an unmet unit known carries the seeded state; the card is rebuilt from it (rule 5). */
function seededByRevise(card: CardRow, ev: ReviewEvent, s: CardSnapshot): CardRow {
  return { ...card, status: 'active', state: s.state, stability: s.stability, difficulty: s.difficulty, due: s.due, reps: s.reps, lapses: s.lapses, lastReview: ev.ts, scheduledDays: Math.round(s.stability), seededBy: 'challenge', probationUntil: s.due + (JUMP_AHEAD.probationDays - JUMP_AHEAD.seedStabilityDays) * 86_400_000, updatedAt: ev.ts };
}

const FSRS_RESET: Pick<CardRow, 'state' | 'stability' | 'difficulty' | 'elapsedDays' | 'scheduledDays' | 'reps' | 'lapses' | 'learningSteps'> = {
  state: 0, stability: 0, difficulty: 0, elapsedDays: 0, scheduledDays: 0, reps: 0, lapses: 0, learningSteps: 0,
};

/** The earliest rated event of each card, voided ones included. */
function firstRated(events: readonly ReviewEvent[]): Map<string, ReviewEvent> {
  const out = new Map<string, ReviewEvent>();
  for (const e of events) {
    if (e.rating === undefined || e.kind === 'void') continue;
    const was = out.get(cardKey(e));
    if (!was || e.ts < was.ts || (e.ts === was.ts && e.id < was.id)) out.set(cardKey(e), e);
  }
  return out;
}

/**
 * A card seeded without an event (§6.3 probe, §26.2 "I know this"): the log alone cannot rebuild its start. Never reviewed
 * = the card row still is the seed. Reviewed = the first review recorded the card before it (`fsrsBefore`); its seed time is
 * the due time less the stability. A challenge seed that failed on probation has lost its mark, so a seeded start without a
 * mark was one. Undefined for a card that started as New, and for transfer seeds (they carry `introducedAt`).
 */
function seedOf(c: CardRow, first: ReviewEvent | undefined): CardRow | undefined {
  if (c.seededBy === 'transfer') return undefined;
  if (!first) return c.seededBy && c.state !== 0 ? c : undefined;
  const s = first.fsrsBefore;
  if (!s || s.state === 0 || s.reps !== 1) return undefined;
  const at = s.due - Math.round(s.stability * 86_400_000);
  const seededBy = c.seededBy ?? 'challenge';
  return {
    ...c, ...FSRS_RESET, ...s, status: c.status, scheduledDays: Math.round(s.stability), lastReview: at, updatedAt: at, seededBy,
    ...(seededBy === 'challenge' ? { probationUntil: c.probationUntil ?? at + JUMP_AHEAD.probationDays * 86_400_000 } : {}),
  };
}

export class ReplayService {
  constructor(private readonly sched: SchedulerService) {}

  /**
   * Rebuild cards from `baseCards` (introduction rows: status, introducedAt …) and the event log.
   * A card seeded without an event starts from its seed (`seedOf`), every other card as New.
   * Non-voided events with a rating (and ADR-0108 seeds) are folded in ts order (ties by id).
   */
  rebuild(baseCards: CardRow[], events: ReviewEvent[]): CardRow[] {
    const voided = new Set(events.filter((e) => e.kind === 'void' && e.voidsEventId).map((e) => e.voidsEventId!));
    const cards = new Map<string, CardRow>();
    const first = firstRated(events);
    const byRevise = new Set(events.filter((e) => e.origin === 'revise' && e.rating === undefined && e.fsrsAfter).map(cardKey));
    for (const c of baseCards) {
      const seed = byRevise.has(cardKey(c)) ? undefined : seedOf(c, first.get(cardKey(c)));
      if (seed) {
        cards.set(cardKey(c), seed);
        continue;
      }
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
