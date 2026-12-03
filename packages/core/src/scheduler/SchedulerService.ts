// ALGORITHMS §1: ts-fsrs (FSRS-6) wrapper. One FSRS state per card = (unit, facet).
import { fsrs, generatorParameters, type Card, type FSRS, type Grade } from 'ts-fsrs';
import { BACKLOG_RETENTION_DROP, CULTURE_RETENTION_DELTA, RETENTION, RETENTION_FLOOR } from '../config/defaults';
import type { BacklogLevel, FacetCode, FsrsState, Profile, Rating } from '../model/enums';
import type { CardRow, CardSnapshot } from '../model/rows';

/** Pinned in package.json; recorded on every card and event (DATA_MODEL §7). */
export const TS_FSRS_VERSION = '5.4.2';
export const PARAMS_GROUP_DEFAULT = 'default';
export const schedulerVersion = (group = PARAMS_GROUP_DEFAULT): string => `ts-fsrs@${TS_FSRS_VERSION}:fsrs6:${group}`;

const round2 = (x: number): number => Math.round(x * 100) / 100;

export function newCardRow(profileId: string, unitId: string, facet: FacetCode, now: Date, status: CardRow['status'] = 'active'): CardRow {
  return {
    profileId,
    unitId,
    facet,
    status,
    state: 0,
    due: now.getTime(),
    stability: 0,
    difficulty: 0,
    elapsedDays: 0,
    scheduledDays: 0,
    reps: 0,
    lapses: 0,
    learningSteps: 0,
    ...(status === 'active' ? { introducedAt: now.getTime() } : {}),
    schedulerVersion: schedulerVersion(),
    paramsGroup: PARAMS_GROUP_DEFAULT,
    lapseRescueOffered: 0,
    updatedAt: now.getTime(),
  };
}

function toFsrsCard(c: CardRow): Card {
  return {
    due: new Date(c.due),
    stability: c.stability,
    difficulty: c.difficulty,
    elapsed_days: c.elapsedDays,
    scheduled_days: c.scheduledDays,
    learning_steps: c.learningSteps,
    reps: c.reps,
    lapses: c.lapses,
    state: c.state,
    ...(c.lastReview !== undefined ? { last_review: new Date(c.lastReview) } : {}),
  };
}

function fromFsrsCard(c: Card): Pick<CardRow, 'due' | 'stability' | 'difficulty' | 'elapsedDays' | 'scheduledDays' | 'learningSteps' | 'reps' | 'lapses' | 'state'> {
  return {
    due: c.due.getTime(),
    stability: c.stability,
    difficulty: c.difficulty,
    elapsedDays: c.elapsed_days,
    scheduledDays: c.scheduled_days,
    learningSteps: c.learning_steps,
    reps: c.reps,
    lapses: c.lapses,
    state: c.state as FsrsState,
  };
}

export function snap(c: CardRow): CardSnapshot {
  return { state: c.state, due: c.due, stability: c.stability, difficulty: c.difficulty, reps: c.reps, lapses: c.lapses };
}

export interface SchedulerParams {
  maxIntervalDays: number;
  fuzz: boolean;
  shortTerm: boolean;
  weights?: number[];
}

export class SchedulerService {
  private readonly byRetention = new Map<number, FSRS>();
  constructor(private readonly p: SchedulerParams) {}

  private fsrsFor(dr: number): FSRS {
    const key = round2(dr);
    let f = this.byRetention.get(key);
    if (!f) {
      f = fsrs(
        generatorParameters({
          request_retention: key,
          maximum_interval: this.p.maxIntervalDays,
          enable_fuzz: this.p.fuzz,
          enable_short_term: this.p.shortTerm,
          ...(this.p.weights ? { w: this.p.weights } : {}),
        }),
      );
      this.byRetention.set(key, f);
    }
    return f;
  }

  retentionFor(profile: Profile, facet: FacetCode, guard: BacklogLevel): number {
    let dr = RETENTION[profile];
    if (guard === 'severe') dr -= BACKLOG_RETENTION_DROP;
    if (facet === 'C') dr += CULTURE_RETENTION_DELTA;
    return Math.max(RETENTION_FLOOR, round2(dr));
  }

  apply(card: CardRow, rating: Rating, now: Date, dr: number): { next: CardRow; before: CardSnapshot; after: CardSnapshot; r: number } {
    const f = this.fsrsFor(dr);
    const r = card.state === 0 ? 0 : f.get_retrievability(toFsrsCard(card), now, false);
    const { card: c } = f.next(toFsrsCard(card), now, rating as Grade);
    const out = fromFsrsCard(c);
    // ts-fsrs 5.4 fuzz can exceed maximum_interval by a few days once elapsed_days is near the cap
    // (docs/known-pitfalls.md). MAX_INTERVAL_DAYS is binding, so clamp (deterministic → replay-safe).
    if (out.scheduledDays > this.p.maxIntervalDays) {
      out.scheduledDays = this.p.maxIntervalDays;
      out.due = now.getTime() + this.p.maxIntervalDays * 86_400_000;
    }
    const next: CardRow = {
      ...card,
      ...out,
      lastReview: now.getTime(),
      schedulerVersion: schedulerVersion(card.paramsGroup),
      updatedAt: now.getTime(),
    };
    return { next, before: snap(card), after: snap(next), r };
  }

  /** 0 for New; never cached (time-dependent). */
  retrievability(card: CardRow, now: Date): number {
    if (card.state === 0) return 0;
    return this.fsrsFor(0.9).get_retrievability(toFsrsCard(card), now, false);
  }
}
