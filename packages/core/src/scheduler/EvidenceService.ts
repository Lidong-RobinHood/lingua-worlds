// ALGORITHMS §3: ratings are derived, never chosen with four buttons (ADR-0002).
import {
  ABS_SLOW_MS,
  COLD_RT_MEDIAN_MS,
  EVIDENCE_WEIGHT,
  OVERCONFIDENCE,
  RT_LENGTH_FACTOR_PER_CHAR,
  RT_MIN_SAMPLES,
} from '../config/defaults';
import type { Confidence, EvidenceKind, FacetCode, Mode, PickerContext, Rating, SpokenRoute, TaskFormat } from '../model/enums';
import type { ReviewEvent } from '../model/events';

export interface Grade {
  kind: EvidenceKind;
  facet: FacetCode;
  taskFormat: TaskFormat;
  spokenRoute?: SpokenRoute;
  reorderTask?: boolean;
  correct?: boolean;
  partial?: 'register' | 'accent' | 'minor' | null;
  confidence?: Confidence;
  rtMs?: number;
  hintsUsed: number;
  replays: number;
  overridden: boolean;
  mode: Mode;
  pickerContext?: PickerContext;
  selfReport?: 'knew' | 'again' | 'unsure' | 'skip';
}

export type RtClass = 'fast' | 'normal' | 'slow' | 'na';
/** Over the last RT_WINDOW correct responses for (lang, facet, taskFormat). */
export interface RtStats {
  n: number;
  median: number;
  q25: number;
  q90: number;
}

export interface Evaluation {
  rating?: Rating;
  weight: number;
  masteryEligible: boolean;
  misconception?: boolean;
  track?: 'unit' | 'spoken';
}

const RECALL_FORMATS: ReadonlySet<TaskFormat> = new Set(['typedShort', 'typedSentence', 'spoken']);
const isRecallFacet = (f: FacetCode): boolean => f !== 'A';

export function rtClass(g: Grade, stats: RtStats, answerChars: number): RtClass {
  if (g.mode !== 'screen' || g.rtMs == null) return 'na';
  const lf = 1 + RT_LENGTH_FACTOR_PER_CHAR * Math.max(0, answerChars - 6);
  const warm = stats.n >= RT_MIN_SAMPLES;
  const med = warm ? stats.median : COLD_RT_MEDIAN_MS[g.taskFormat];
  const q25 = warm ? stats.q25 : 0.6 * med;
  const q90 = warm ? stats.q90 : 2.0 * med;
  if (g.rtMs >= Math.min(q90 * lf, ABS_SLOW_MS[g.taskFormat])) return 'slow';
  if (g.rtMs <= q25 * lf) return 'fast';
  return 'normal';
}

/** `sttCheckPassed`: per-pack STT accuracy check for the active provider (ALGORITHMS §3.1, ADR-0034). */
export function evaluate(g: Grade, rt: RtClass, ctx: { sttCheckPassed: boolean }): Evaluation {
  switch (g.kind) {
    case 'exposure':
      return { weight: EVIDENCE_WEIGHT.exposure, masteryEligible: false };
    case 'mock':
      return { weight: EVIDENCE_WEIGHT.mock, masteryEligible: false };
    case 'probe':
      return { weight: EVIDENCE_WEIGHT.probe, masteryEligible: false };
    case 'pretest':
      return { weight: EVIDENCE_WEIGHT.pretest, masteryEligible: false };
    case 'challenge':
      return { weight: EVIDENCE_WEIGHT.challenge, masteryEligible: false };
    case 'self_report':
      if (g.selfReport === 'again') return { rating: 1, weight: 1.0, masteryEligible: false };
      return { rating: 2, weight: EVIDENCE_WEIGHT.self_report, masteryEligible: false };
    case 'quiz':
      // ADR-0061: multiple choice that counts a little — no sure/unsure, no RT, never a recall or misconception
      return g.correct ? { rating: 2, weight: EVIDENCE_WEIGHT.quiz, masteryEligible: false } : { rating: 1, weight: EVIDENCE_WEIGHT.quizMiss, masteryEligible: false };
    case 'manual':
    case 'void':
    case 'why':
      return { weight: 0, masteryEligible: false };
    case 'review':
    case 'audit':
    case 'transfer':
      break;
  }
  if (!g.correct) return { rating: 1, weight: 1.0, masteryEligible: false, misconception: g.confidence === 'sure' };
  // ADR-0047: word pieces are an easier step — a correct build is Hard at reduced weight and never a mastery recall
  if (g.taskFormat === 'pieces') return { rating: 2, weight: EVIDENCE_WEIGHT.pieces, masteryEligible: false };
  const weak = g.confidence !== 'sure' || g.hintsUsed > 0 || g.overridden || g.partial != null;
  if (weak) return { rating: 2, weight: g.overridden ? EVIDENCE_WEIGHT.self_report : 1.0, masteryEligible: false };
  if (rt === 'slow') return { rating: 2, weight: EVIDENCE_WEIGHT.slowCorrect, masteryEligible: false };
  const rating: Rating = rt === 'fast' ? 4 : 3;
  if (g.taskFormat === 'spoken' && g.spokenRoute === 'selfCompare') {
    const notYet = g.selfReport === 'again';
    return {
      rating: notYet ? 2 : 3,
      weight: EVIDENCE_WEIGHT.selfCompare,
      masteryEligible: g.facet === 'S' && !notYet,
      track: 'spoken',
    };
  }
  const sttOk = g.spokenRoute !== 'stt' || ctx.sttCheckPassed;
  const eligible =
    RECALL_FORMATS.has(g.taskFormat) && isRecallFacet(g.facet) && g.pickerContext !== 'car' && !g.reorderTask && sttOk;
  return { rating, weight: 1.0, masteryEligible: eligible, ...(g.facet === 'S' ? { track: 'spoken' as const } : {}) };
}

/**
 * ALGORITHMS §3.4: rolling calibration over the last OVERCONFIDENCE.window "sure" answers. The rule fires
 * only on a full window (a handful of early answers is not a calibration). When it fires, the next
 * OVERCONFIDENCE.explicitAnswers answers need an explicit choice and calibration starts afresh.
 */
export class OverconfidenceTracker {
  private window: boolean[] = [];
  private explicitRemaining = 0;

  constructor(state?: { window: boolean[]; explicitRemaining: number }) {
    if (state) {
      this.window = [...state.window];
      this.explicitRemaining = state.explicitRemaining;
    }
  }

  recordSure(correct: boolean): void {
    this.window.push(correct);
    if (this.window.length > OVERCONFIDENCE.window) this.window.shift();
    if (this.explicitRemaining === 0 && this.window.length === OVERCONFIDENCE.window && this.sureWrongRate() > OVERCONFIDENCE.alertRate) {
      this.explicitRemaining = OVERCONFIDENCE.explicitAnswers;
      this.window = [];
    }
  }

  /** Call for every answer given while the explicit-choice rule is active. */
  recordAnswer(): void {
    if (this.explicitRemaining > 0) this.explicitRemaining--;
  }

  explicitRequired(): boolean {
    return this.explicitRemaining > 0;
  }

  sureWrongRate(): number {
    return this.window.length ? this.window.filter((c) => !c).length / this.window.length : 0;
  }

  sureCorrectRate(): number {
    return 1 - this.sureWrongRate();
  }

  sampleSize(): number {
    return this.window.length;
  }

  toJSON(): { window: boolean[]; explicitRemaining: number } {
    return { window: [...this.window], explicitRemaining: this.explicitRemaining };
  }
}

const CALIBRATED_KINDS = new Set(['review', 'audit', 'transfer']);

/** §3.4 calibration rebuilt from review events (any languages), oldest first; voided events are skipped. */
export function overconfidenceFrom(events: readonly ReviewEvent[]): OverconfidenceTracker {
  const voided = new Set(events.filter((e) => e.voidsEventId).map((e) => e.voidsEventId));
  const t = new OverconfidenceTracker();
  for (const e of [...events].sort((a, b) => a.ts - b.ts || (a.id < b.id ? -1 : 1))) {
    if (e.voidsEventId || voided.has(e.id) || !CALIBRATED_KINDS.has(e.kind) || e.correct === undefined) continue;
    const wasExplicit = t.explicitRequired();
    if (wasExplicit) t.recordAnswer();
    if (e.confidence === 'sure') t.recordSure(e.correct);
  }
  return t;
}
