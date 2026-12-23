// ALGORITHMS §26.1 first encounter for new grammar and chunks on screen:
// 1 guess-first pretest (event 'pretest', weight 0.3, FSRS untouched) → 2 explanation (collapsed after a
// correct-and-sure pretest) → 3 NOTICE_ITEMS span taps (event 'exposure' on R, weight 0.15) → 4 entry task.
import { EVIDENCE_WEIGHT, PRETEST_KINDS } from '../config/defaults';
import { isHeldOutFor } from '../engine/ContextRotator';
import type { Confidence, FacetCode } from '../model/enums';
import type { ReviewEvent } from '../model/events';
import type { ContentContextRow } from '../model/rows';
import type { Clock, Rng } from '../ports/platform';
import { schedulerVersion } from '../scheduler/SchedulerService';
import { uuidv7 } from '../util/ids';

export interface NoticeTask {
  unitId: string;
  contextId: string;
  text: string;
  /** [start, end) of the span that carries the meaning. */
  span: [number, number];
  meaning: string;
  meaningLang: string;
  clipHash?: string;
}

export interface TapSegment {
  text: string;
  start: number;
  end: number;
}

export function firstEncounterEnabled(u: { kind: string }): boolean {
  return PRETEST_KINDS.includes(u.kind);
}

export function explanationCollapsed(pretest: { correct: boolean; confidence?: Confidence } | undefined): boolean {
  return !!pretest && pretest.correct && pretest.confidence === 'sure';
}

const PUNCT = /[\p{P}\p{S}\s]/u;

/** Generic tap targets: words when the text has spaces (edge punctuation trimmed), else single characters. */
export function tapSegments(text: string): TapSegment[] {
  const out: TapSegment[] = [];
  if (/\s/.test(text.trim())) {
    for (const m of text.matchAll(/\S+/g)) {
      let a = m.index!;
      let b = a + m[0].length;
      while (a < b && PUNCT.test(text[a]!)) a++;
      while (b > a && PUNCT.test(text[b - 1]!)) b--;
      if (b > a) out.push({ text: text.slice(a, b), start: a, end: b });
    }
    return out;
  }
  let i = 0;
  for (const ch of text) {
    if (!PUNCT.test(ch)) out.push({ text: ch, start: i, end: i + ch.length });
    i += ch.length;
  }
  return out;
}

/**
 * Learner check S6: an example sentence for a new item whose record has none (vocabulary): one of the unit's own shown
 * sentences with a translation — never a held-out one (ALGORITHMS §4) and never one the step is about to ask on
 * (`avoid`). A sentence with a pack clip first, then the shortest; ties by id (deterministic).
 */
export function introExample(contexts: readonly ContentContextRow[], unitId: string, avoid: readonly string[]): ContentContextRow | undefined {
  const ok = contexts.filter((c) => !isHeldOutFor(c, unitId) && !avoid.includes(c.id) && Object.values(c.gloss ?? {}).some(Boolean));
  return [...ok].sort((a, b) => Number(!!b.audio) - Number(!!a.audio) || a.text.length - b.text.length || (a.id < b.id ? -1 : 1))[0];
}

/**
 * ADR-0059: tap targets of the notice step — the given word/token segments (spaces, the pack's splitter or its
 * build-time tokens); when there are none (stale tokens), the text cut at the span edges, punctuation and spaces, so
 * the span is one target and nothing is ever a lone character of a longer word.
 */
export function noticeSegments(text: string, span: readonly [number, number], segs: readonly TapSegment[]): readonly TapSegment[] {
  if (segs.length) return segs;
  const out: TapSegment[] = [];
  const push = (from: number, to: number) => {
    let a = from;
    for (let i = from; i <= to; i++) {
      if (i === to || PUNCT.test(text[i]!)) {
        if (i > a) out.push({ text: text.slice(a, i), start: a, end: i });
        a = i + 1;
      }
    }
  };
  push(0, span[0]);
  if (span[1] > span[0]) out.push({ text: text.slice(span[0], span[1]), start: span[0], end: span[1] });
  push(span[1], text.length);
  return out;
}

export function noticeHit(span: readonly [number, number], seg: Pick<TapSegment, 'start' | 'end'>): boolean {
  return seg.start < span[1] && seg.end > span[0];
}

/** Evidence that never schedules: no rating, no FSRS snapshot, never mastery-eligible. */
export function evidenceOnlyEvent(i: {
  kind: 'pretest' | 'exposure';
  clock: Clock;
  rng: Rng;
  profileId: string;
  lang: string;
  deviceId: string;
  sessionId: string;
  unitId: string;
  facet: FacetCode;
  contextId: string;
  taskType: string;
  correct: boolean;
  confidence?: Confidence;
  response?: string;
  rtMs?: number;
  hintsUsed?: number;
  taskFormat?: 'pieces';
}): ReviewEvent {
  const now = i.clock.now();
  return {
    id: uuidv7(i.clock, i.rng),
    profileId: i.profileId,
    lang: i.lang,
    ts: now.getTime(),
    dayKey: i.clock.localDayKey(now),
    sessionId: i.sessionId,
    deviceId: i.deviceId,
    kind: i.kind,
    unitId: i.unitId,
    facet: i.facet,
    taskType: i.taskType,
    contextId: i.contextId,
    heldOut: false,
    mode: 'screen',
    taskFormat: i.taskFormat ?? (i.kind === 'pretest' ? 'typedShort' : 'choice'),
    ...(i.hintsUsed ? { hintsUsed: i.hintsUsed } : {}),
    ...(i.response !== undefined ? { response: { text: i.response } } : {}),
    correct: i.correct,
    ...(i.confidence ? { confidence: i.confidence } : {}),
    ...(i.rtMs !== undefined ? { rtMs: i.rtMs } : {}),
    evidenceWeight: EVIDENCE_WEIGHT[i.kind],
    masteryEligible: false,
    schedulerVersion: schedulerVersion(),
  };
}
