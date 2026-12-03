// ALGORITHMS §13 error bank. Pure: the caller stores the returned row and, when `errorCloze` is returned,
// creates that user unit (kind 'errorCloze', facet plan W). Reuses `ErrorBankRow` (no schema change).
// `errorBankEntry` (Misconception.ts, §26.4) remains the review-path writer.
import { ERROR_CLOZE_SOURCES, ERROR_FEEDBACK_MAX_CATEGORIES, ERROR_FOCUS_TOP, ERROR_FOCUS_WINDOW_DAYS, ERROR_RECURRENCE_PIECES } from '../config/defaults';
import type { ErrorBankRow, ErrorCategory } from '../model/rows';

const DAY = 86_400_000;

/** Core groups (language-agnostic); each pack maps its tags to one of them. */
export const ERROR_GROUPS: readonly ErrorCategory[] = ['OR', 'PU', 'GR', 'LX', 'RG', 'CD', 'PR', 'TK', 'SP', 'ACC', 'INT'];
const GROUP_SET: ReadonlySet<string> = new Set(ERROR_GROUPS);

export type ErrorGroupMap = Readonly<Record<string, ErrorCategory>>;

/** Pack map first, then the tag's prefix before the first '-' when it is a core group, else `fallback`. */
export function groupForTag(tag: string, groupMap?: ErrorGroupMap, fallback: ErrorCategory = 'GR'): ErrorCategory {
  const mapped = groupMap?.[tag];
  if (mapped) return mapped;
  const prefix = tag.split('-')[0] ?? '';
  return GROUP_SET.has(prefix) ? (prefix as ErrorCategory) : fallback;
}

/** NFC, trimmed, inner whitespace collapsed. Case is kept (it can be the error itself). */
export function normaliseErrorText(s: string): string {
  return s.normalize('NFC').trim().replace(/\s+/gu, ' ');
}

/**
 * Changed span [start, end) in code points of `corrected` (common prefix/suffix removed). A pure deletion
 * (empty span while the texts differ) widens by one code point on each side so the cloze has an answer.
 */
export function diffSpan(original: string, corrected: string): [number, number] {
  const a = [...original];
  const b = [...corrected];
  let s = 0;
  while (s < a.length && s < b.length && a[s] === b[s]) s++;
  let ea = a.length;
  let eb = b.length;
  while (ea > s && eb > s && a[ea - 1] === b[eb - 1]) {
    ea--;
    eb--;
  }
  if (s === eb && original !== corrected) return [Math.max(0, s - 1), Math.min(b.length, eb + 1)];
  return [s, eb];
}

export interface Cloze {
  before: string;
  answer: string;
  after: string;
}

export function clozeAt(text: string, span: readonly [number, number]): Cloze {
  const cps = [...text];
  return { before: cps.slice(0, span[0]).join(''), answer: cps.slice(span[0], span[1]).join(''), after: cps.slice(span[1]).join('') };
}

export interface NewError {
  tag: string;
  original: string;
  corrected: string;
  explanation: string;
  source: ErrorBankRow['source'];
  unitId?: string;
}

export interface ErrorClozeSpec {
  unitId: string;
  kind: 'errorCloze';
  cloze: Cloze;
  /** The learner's own sentence, corrected. */
  contexts: string[];
  facetPlan: 'W';
}

export interface AddErrorResult {
  row: ErrorBankRow;
  created: boolean;
  /** Present when the caller must create this user unit (once per row, writing/conversation/speaking only). */
  errorCloze?: ErrorClozeSpec;
}

export interface AddErrorCtx {
  now: number;
  /** Id for a new row. */
  id: string;
  profileId: string;
  /** Id for the error-cloze user unit if one is created; without it no cloze is proposed. */
  clozeUnitId?: string;
  groupMap?: ErrorGroupMap;
  fallbackGroup?: ErrorCategory;
}

const keyOf = (tag: string, original: string): string => `${tag}\u0000${normaliseErrorText(original)}`;

/** §13 add: one row per (tag, normalised original); repeats raise `occurrences` and `lastSeen`. */
export function addError(err: NewError, existing: readonly ErrorBankRow[], ctx: AddErrorCtx): AddErrorResult {
  const key = keyOf(err.tag, err.original);
  const prev = existing.find((r) => keyOf(r.tag, r.original) === key);
  let row: ErrorBankRow = prev
    ? { ...prev, occurrences: prev.occurrences + 1, lastSeen: ctx.now, updatedAt: ctx.now }
    : {
        id: ctx.id,
        profileId: ctx.profileId,
        category: groupForTag(err.tag, ctx.groupMap, ctx.fallbackGroup),
        tag: err.tag,
        ...(err.unitId !== undefined ? { unitId: err.unitId } : {}),
        source: err.source,
        original: err.original,
        corrected: err.corrected,
        explanation: err.explanation,
        occurrences: 1,
        firstSeen: ctx.now,
        lastSeen: ctx.now,
        updatedAt: ctx.now,
      };
  let errorCloze: ErrorClozeSpec | undefined;
  const corrected = normaliseErrorText(err.corrected);
  if (ERROR_CLOZE_SOURCES.includes(err.source) && !row.errorClozeUnitId && ctx.clozeUnitId && corrected !== normaliseErrorText(err.original)) {
    errorCloze = { unitId: ctx.clozeUnitId, kind: 'errorCloze', cloze: clozeAt(corrected, diffSpan(normaliseErrorText(err.original), corrected)), contexts: [corrected], facetPlan: 'W' };
    row = { ...row, errorClozeUnitId: ctx.clozeUnitId };
  }
  return { row, created: !prev, ...(errorCloze ? { errorCloze } : {}) };
}

/**
 * Top tags by occurrences among rows seen in the last 28 days (ties: most recent, then tag). The row keeps only
 * total occurrences and `lastSeen`, so a recent row's older occurrences also count (no per-occurrence history).
 */
export function focusCategories(rows: readonly ErrorBankRow[], now: number, windowDays = ERROR_FOCUS_WINDOW_DAYS, top = ERROR_FOCUS_TOP): string[] {
  const from = now - windowDays * DAY;
  const agg = new Map<string, { n: number; last: number }>();
  for (const r of rows) {
    if (r.lastSeen < from || r.lastSeen > now) continue;
    const a = agg.get(r.tag) ?? { n: 0, last: 0 };
    agg.set(r.tag, { n: a.n + r.occurrences, last: Math.max(a.last, r.lastSeen) });
  }
  return [...agg]
    .sort(([ta, a], [tb, b]) => b.n - a.n || b.last - a.last || (ta < tb ? -1 : ta > tb ? 1 : 0))
    .slice(0, top)
    .map(([t]) => t);
}

/** One learner piece (a writing, a conversation, a speaking turn set) and the error tags its feedback carried. */
export interface ErrorPiece {
  tags: readonly string[];
  ts: number;
}

/** §13: more than 3 pieces with the tag in the last 28 days → targeted drill block + plateau signal s2. */
export function recurrenceAlert(tag: string, pieces: readonly ErrorPiece[], now: number, windowDays = ERROR_FOCUS_WINDOW_DAYS): boolean {
  const from = now - windowDays * DAY;
  return pieces.filter((p) => p.ts >= from && p.ts <= now && p.tags.includes(tag)).length > ERROR_RECURRENCE_PIECES;
}

/** Fallback while pieces are not stored: each row counts as one piece at its `lastSeen`. */
export function piecesFromRows(rows: readonly ErrorBankRow[]): ErrorPiece[] {
  return rows.map((r) => ({ tags: [r.tag], ts: r.lastSeen }));
}

/** Feedback on one piece shows at most 3 groups: most frequent first, ties in order of first appearance. */
export function feedbackCategories(tags: readonly string[], groupMap?: ErrorGroupMap, max = ERROR_FEEDBACK_MAX_CATEGORIES): ErrorCategory[] {
  const counts = new Map<ErrorCategory, number>();
  for (const t of tags) {
    const g = groupForTag(t, groupMap);
    counts.set(g, (counts.get(g) ?? 0) + 1);
  }
  return [...counts]
    .map(([g, n], k) => ({ g, n, k }))
    .sort((a, b) => b.n - a.n || a.k - b.k)
    .slice(0, max)
    .map((x) => x.g);
}
