// ADR-0094 (owner 22 Dec 2026, cities open after a fixed count): the pure parts of reading a learner's `PlaceOpening`
// from the append-only review log. Nothing is stored: the start (the level the learner began at) and the count (course
// words and patterns met since) are folds of the events, so a replay or a restored backup gives the same answer.
import { CITY_RULE_FROM } from '../config/defaults';
import type { ReviewEvent } from '../model/events';
import type { GateUnit } from './Journey';

/**
 * The events that make up the learner's START: what they had before the rule began (existing testers keep every city
 * the level they had then opened — ADR-0094) and the first placement (its probes are the starting level, never
 * progress). The self-rated seed is the level's base and needs no events. Fixed once written: later evidence and a
 * later re-placement never change it, so no open city can close.
 */
export function startEvents(events: readonly ReviewEvent[], from: number = CITY_RULE_FROM): ReviewEvent[] {
  let first: ReviewEvent | undefined;
  for (const e of events) {
    if (e.kind !== 'probe') continue;
    if (!first || e.ts < first.ts || (e.ts === first.ts && e.id < first.id)) first = e;
  }
  const placement = first?.sessionId;
  return events.filter((e) => e.ts < from || (placement !== undefined && e.kind === 'probe' && e.sessionId === placement));
}

/** Course units with evidence: any answer on record (a correction marker is not evidence; a corrected answer still
 *  counts, so the number only grows). */
export function unitsMet(events: readonly ReviewEvent[], courseIds: ReadonlySet<string>): number {
  const met = new Set<string>();
  // ADR-0108: answers of the Revise mode alone open no city (a lesson's answer of the same unit does)
  for (const e of events) if (!e.voidsEventId && e.origin !== 'revise' && courseIds.has(e.unitId)) met.add(e.unitId);
  return met.size;
}

/** What the course units are called on the ticket: words, patterns, or both. */
export function gateUnitOf(units: readonly { kind: string }[]): GateUnit {
  return units.every((u) => u.kind === 'lexeme') ? 'words' : units.every((u) => u.kind === 'grammar') ? 'patterns' : 'mixed';
}
