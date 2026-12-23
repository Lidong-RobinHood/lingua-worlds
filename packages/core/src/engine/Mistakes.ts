// ADR-0064 "Your mistakes": a read-only view over the append-only review log (golden rule 5). Nothing new is stored:
// a miss is a typed answer the checker marked wrong (kinds review, audit, transfer), not voided by "I was right"; it
// drops off once the same unit and facet is answered right on its own (no hint, no word pieces, no override) in
// another context. An empty answer marked wrong ("I don't know" in a pretest, or a blank review answer) is a miss
// too, flagged `dontKnow` (owner decision 9 Dec 2026); a pretest guess with text is not. Pure and deterministic (events are ordered by ts, then id), so the list replays from any copy of
// the log. The §13 error bank stays the writer for writing/conversation feedback; this view reuses its normaliser.
import { DRILL, ERROR_FOCUS_WINDOW_DAYS } from '../config/defaults';
import type { FacetCode } from '../model/enums';
import type { ReviewEvent } from '../model/events';
import { normaliseErrorText } from './ErrorBank';

const DAY = 86_400_000;
const MISS_KINDS: ReadonlySet<string> = new Set(['review', 'audit', 'transfer']);

export interface Miss {
  eventId: string;
  unitId: string;
  facet: FacetCode;
  contextId?: string;
  /** What the learner wrote (normalised spaces, case kept); empty for "I don't know". */
  typed: string;
  /** The learner answered "I don't know" (or left it blank). */
  dontKnow?: true;
  ts: number;
  /** When a right answer in another context fixed it. */
  fixedAt?: number;
}

export interface MistakeGroup {
  unitId: string;
  /** Time of the newest miss. */
  lastTs: number;
  open: Miss[];
  fixed: Miss[];
  status: 'open' | 'fixed';
}

const byTime = (a: ReviewEvent, b: ReviewEvent) => a.ts - b.ts || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
const fixes = (m: ReviewEvent, f: ReviewEvent) =>
  MISS_KINDS.has(f.kind) && f.unitId === m.unitId && f.facet === m.facet && f.correct === true && !f.overridden && !f.hintsUsed && f.taskFormat !== 'pieces' && f.contextId !== m.contextId;

/** Misses of the last `windowDays` per unit, newest group and newest miss first; same answer in the same context once. */
export function deriveMistakes(events: readonly ReviewEvent[], now: number, windowDays = ERROR_FOCUS_WINDOW_DAYS): MistakeGroup[] {
  const voided = new Set(events.flatMap((e) => (e.voidsEventId ? [e.voidsEventId] : [])));
  const live = events.filter((e) => !e.voidsEventId && !voided.has(e.id) && (MISS_KINDS.has(e.kind) || e.kind === 'pretest') && e.ts <= now).sort(byTime);
  const from = now - windowDays * DAY;
  const groups = new Map<string, Map<string, Miss>>();
  live.forEach((e, k) => {
    const typed = normaliseErrorText(e.response?.text ?? '');
    if (e.correct !== false || e.ts < from || (e.kind === 'pretest' && typed)) return;
    const fix = live.slice(k + 1).find((f) => fixes(e, f));
    const m: Miss = { eventId: e.id, unitId: e.unitId, facet: e.facet, ...(e.contextId !== undefined ? { contextId: e.contextId } : {}), typed, ...(typed ? {} : { dontKnow: true as const }), ts: e.ts, ...(fix ? { fixedAt: fix.ts } : {}) };
    const g = groups.get(e.unitId) ?? new Map<string, Miss>();
    g.set(`${e.facet}\u0000${e.contextId ?? ''}\u0000${typed}`, m); // later replaces earlier (newest kept)
    groups.set(e.unitId, g);
  });
  return [...groups]
    .map(([unitId, g]) => {
      const all = [...g.values()].sort((a, b) => b.ts - a.ts || (a.eventId < b.eventId ? 1 : -1));
      const open = all.filter((m) => m.fixedAt === undefined);
      return { unitId, lastTs: all[0]!.ts, open, fixed: all.filter((m) => m.fixedAt !== undefined), status: open.length ? ('open' as const) : ('fixed' as const) };
    })
    .sort((a, b) => b.lastTs - a.lastTs || (a.unitId < b.unitId ? -1 : 1));
}

export interface RoundPick {
  unitId: string;
  facet: FacetCode;
  /** Contexts the learner missed this unit in: "Practise these" never asks them again (another sentence or form). */
  avoid: string[];
}

/** "Practise these": the open groups, newest first, at most DRILL.items, each on the facet of its newest open miss. */
export function mistakeRoundPlan(groups: readonly MistakeGroup[], max: number = DRILL.items): RoundPick[] {
  return groups
    .filter((g) => g.status === 'open')
    .slice(0, max)
    .map((g) => {
      const facet = g.open[0]!.facet;
      const avoid = [...new Set([...g.open, ...g.fixed].filter((m) => m.facet === facet && m.contextId !== undefined).map((m) => m.contextId!))];
      return { unitId: g.unitId, facet, avoid };
    });
}

/** ALGORITHMS §8.1 rule 6: a block is mixed when its items come from ≥ 2 clusters (a unit without one is its own). */
export function isMixedBlock(items: readonly { unitId: string; clusterId?: string }[]): boolean {
  return new Set(items.map((x) => x.clusterId ?? `unit:${x.unitId}`)).size >= 2;
}
