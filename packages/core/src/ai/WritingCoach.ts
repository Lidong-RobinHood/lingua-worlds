// PROMPTS §2 writing coach: pure orchestration over the LLM port. Splits long texts by paragraph, validates spans
// and tags client-side, keeps ≤ 3 categories, and drives the 3-step feedback ladder (prompt → metalinguistic →
// explicit). Persisting (writings, ErrorBank.add, transfer evidence) is done by the caller with the outcome.
import { FEEDBACK_MAX_CATEGORIES, WRITING_MAX_CHARS } from '../config/defaults';
import type { LLM } from '../ports/providers';
import type { PackTagMap } from '../prompts/validate';
import { cleanErrors } from '../prompts/validate';
import type { RunOpts } from '../prompts/runner';
import { runJsonPrompt } from '../prompts/runner';
import type { CoreErrorGroup, ErrorItem, RegisterFit, TargetUse } from '../prompts/shared';
import type { WritingCorrectInput, WritingCorrectResponse } from '../prompts/writingCorrect';
import { writingCorrect } from '../prompts/writingCorrect';

export type ShownError = ErrorItem & { group: CoreErrorGroup; index: number };

export interface WritingFeedback {
  promptId: string;
  providerIds: string[];
  text: string;
  errors: ShownError[];
  registerFit: RegisterFit;
  naturalRewrite: string;
  targetUses: TargetUse[];
  otherNotes: string[];
  encouragement?: string;
}

export type WritingFeedbackResult = { ok: true; feedback: WritingFeedback } | { ok: false; reason: 'no-provider' | 'unavailable' | 'aborted' };

/** Paragraph chunks of ≤ maxChars with their offsets in the original text (PROMPTS §2). */
export function splitForWriting(text: string, maxChars = WRITING_MAX_CHARS): { start: number; text: string }[] {
  if (text.length <= maxChars) return [{ start: 0, text }];
  const paras: { start: number; text: string }[] = [];
  const re = /\n\s*\n/g;
  let last = 0;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    paras.push({ start: last, text: text.slice(last, m.index) });
    last = m.index + m[0].length;
  }
  paras.push({ start: last, text: text.slice(last) });
  const pieces = paras.flatMap((p) => {
    const out: { start: number; text: string }[] = [];
    for (let i = 0; i < p.text.length; i += maxChars) out.push({ start: p.start + i, text: p.text.slice(i, i + maxChars) });
    return out.length ? out : [];
  });
  const chunks: { start: number; text: string }[] = [];
  for (const p of pieces) {
    const cur = chunks[chunks.length - 1];
    if (cur && p.start + p.text.length - cur.start <= maxChars) cur.text = text.slice(cur.start, p.start + p.text.length);
    else chunks.push({ ...p });
  }
  return chunks.filter((c) => c.text.trim().length > 0);
}

const FIT_RANK: Record<RegisterFit['fit'], number> = { good: 0, ok: 1, mismatch: 2 };

function mergeTargetUses(all: TargetUse[]): TargetUse[] {
  const by = new Map<string, TargetUse>();
  for (const u of all) {
    const cur = by.get(u.unitId);
    if (!cur) by.set(u.unitId, { ...u });
    else if (u.used) by.set(u.unitId, cur.used ? { unitId: u.unitId, used: true, correct: cur.correct && u.correct } : { ...u });
  }
  return [...by.values()];
}

/** Keeps errors of the first ≤ 3 categories (pack tags, model priority order); the rest become short notes. */
export function limitCategories(errors: (ErrorItem & { group: CoreErrorGroup })[], focus: readonly string[] | undefined, notes: string[]): { errors: (ErrorItem & { group: CoreErrorGroup })[]; notes: string[] } {
  const order = [...(focus ?? []), ...errors.map((e) => e.tag)];
  const cats: string[] = [];
  for (const t of order) if (!cats.includes(t) && errors.some((e) => e.tag === t) && cats.length < FEEDBACK_MAX_CATEGORIES) cats.push(t);
  const kept = errors.filter((e) => cats.includes(e.tag));
  const extra = errors.filter((e) => !cats.includes(e.tag)).map((e) => `${e.original} → ${e.correction}`);
  return { errors: kept, notes: [...notes, ...extra].slice(0, 5) };
}

export interface WritingRequest extends Omit<WritingCorrectInput, 'packTags' | 'text'> {
  text: string;
  packTags: PackTagMap;
}

export async function requestWritingFeedback(chain: readonly LLM[], req: WritingRequest, opts: RunOpts = {}): Promise<WritingFeedbackResult> {
  const chunks = splitForWriting(req.text);
  const responses: { start: number; res: WritingCorrectResponse }[] = [];
  const providerIds: string[] = [];
  for (const c of chunks) {
    const out = await runJsonPrompt(chain, writingCorrect, { ...req, text: c.text, packTags: Object.keys(req.packTags) }, opts);
    if (!out.ok) return { ok: false, reason: out.reason };
    responses.push({ start: c.start, res: out.value });
    if (!providerIds.includes(out.providerId)) providerIds.push(out.providerId);
  }
  const shifted: ErrorItem[] = responses.flatMap(({ start, res }) => res.errors.map((e) => ({ ...e, span: [(e.span[0] ?? -1) + start, (e.span[1] ?? -1) + start] })));
  // Spans are validated per chunk position first, then (if the model miscounted) re-anchored in the whole text.
  const cleaned = cleanErrors(req.text, shifted, req.packTags);
  const focus = responses.flatMap(({ res }) => res.focusCategories ?? []);
  const limited = limitCategories(cleaned, focus, responses.flatMap(({ res }) => res.otherNotes));
  const worst = responses.map((r) => r.res.registerFit).reduce((a, b) => (FIT_RANK[b.fit] > FIT_RANK[a.fit] ? b : a));
  const enc = responses.find((r) => r.res.encouragement)?.res.encouragement;
  return {
    ok: true,
    feedback: {
      promptId: writingCorrect.id,
      providerIds,
      text: req.text,
      errors: limited.errors.map((e, index) => ({ ...e, index })),
      registerFit: worst,
      naturalRewrite: responses.map((r) => r.res.naturalRewrite).join('\n\n'),
      targetUses: mergeTargetUses(responses.flatMap((r) => r.res.targetUses)),
      otherNotes: limited.notes,
      ...(enc ? { encouragement: enc } : {}),
    },
  };
}

// ---------------------------------------------------------------- feedback ladder (client flow, PROMPTS §2)
export type LadderStep = 1 | 2 | 3;
export interface LadderItem {
  error: ShownError;
  fixed: boolean;
  /** Current span of this error in the learner's latest text. */
  span: [number, number];
  /** The hint for the current step; null once fixed. */
  hint: string | null;
}
export interface LadderView {
  step: LadderStep;
  text: string;
  items: LadderItem[];
  /** Step 3 (or everything fixed): show `naturalRewrite` and the register slider. */
  showRewrite: boolean;
  done: boolean;
}

export interface ErrorBankProposal {
  tag: string;
  category: CoreErrorGroup;
  original: string;
  corrected: string;
  explanation: string;
  source: 'writing' | 'conversation';
}
export interface CoachOutcome {
  ladderStep: 0 | 1 | 2 | 3;
  finalText: string;
  revisions: string[];
  errorBank: ErrorBankProposal[];
  /** Units with `used && correct` and register fit ≠ mismatch → transfer evidence (ALGORITHMS §8). */
  transferUnitIds: string[];
  transferSource: 'writing' | 'conversation';
  providerIds: string[];
  promptId: string;
}

const CTX = 12;

/** Finds where an old span lives in the edited text using the unchanged text on both sides. */
export function relocateSpan(oldText: string, newText: string, span: readonly [number, number], avoid: readonly (readonly [number, number])[] = []): [number, number] | null {
  const [s, e] = span;
  const leftLimit = Math.max(0, ...avoid.filter(([, ae]) => ae <= s).map(([, ae]) => ae));
  const rightLimit = Math.min(oldText.length, ...avoid.filter(([as]) => as >= e).map(([as]) => as));
  for (const n of [CTX, 6, 3, 1, 0]) {
    const left = oldText.slice(Math.max(leftLimit, s - n), s);
    const right = oldText.slice(e, Math.min(rightLimit, e + n));
    const leftAtStart = left.length === 0 && Math.max(leftLimit, s - n) === 0;
    const rightAtEnd = right.length === 0 && Math.min(rightLimit, e + n) === oldText.length;
    let li: number;
    if (left.length) {
      li = newText.indexOf(left);
      if (li < 0 || newText.indexOf(left, li + 1) >= 0) continue;
      li += left.length;
    } else if (leftAtStart) li = 0;
    else continue;
    let ri: number;
    if (right.length) {
      ri = newText.indexOf(right, li);
      if (ri < 0) continue;
    } else if (rightAtEnd) ri = newText.length;
    else continue;
    return [li, ri];
  }
  return null;
}

export class FeedbackLadder {
  private step: LadderStep = 1;
  private text: string;
  private readonly items: LadderItem[];
  private readonly revisions: string[] = [];

  constructor(
    private readonly feedback: WritingFeedback,
    /** The pack normaliser in strict mode (accents count), used for "the span now equals the correction". */
    private readonly normalise: (s: string) => string,
  ) {
    this.text = feedback.text;
    this.items = feedback.errors.map((error) => ({ error, fixed: false, span: [error.span[0] ?? 0, error.span[1] ?? 0], hint: error.ladder.prompt }));
  }

  view(): LadderView {
    const open = this.items.filter((i) => !i.fixed);
    return { step: this.step, text: this.text, items: this.items.map((i) => ({ ...i })), showRewrite: this.step === 3 || open.length === 0, done: this.step === 3 || open.length === 0 };
  }

  /** The learner edited the text: re-check locally, then move the remaining errors one ladder step down. */
  submitRevision(newText: string): LadderView {
    const oldText = this.text;
    const spans = this.items.map((i) => i.span);
    for (const [k, it] of this.items.entries()) {
      if (it.fixed) continue;
      const loc = relocateSpan(oldText, newText, it.span, spans.filter((_, j) => j !== k));
      if (!loc) continue; // cannot find it any more: leave open, keep hinting
      it.span = loc;
      if (this.normalise(newText.slice(loc[0], loc[1])) === this.normalise(it.error.correction)) {
        it.fixed = true;
        it.hint = null;
      }
    }
    this.text = newText;
    this.revisions.push(newText);
    if (this.step < 3) this.step = (this.step + 1) as LadderStep;
    for (const it of this.items) if (!it.fixed) it.hint = this.step === 1 ? it.error.ladder.prompt : this.step === 2 ? it.error.ladder.metalinguistic : it.error.ladder.explicit;
    return this.view();
  }

  /** The learner asks for the next step without editing. */
  reveal(): LadderView {
    return this.submitRevision(this.text);
  }

  finish(): CoachOutcome {
    return writingOutcome(this.feedback, this.step, this.text, this.revisions);
  }
}

export function writingOutcome(fb: WritingFeedback, step: LadderStep | 0, finalText: string, revisions: string[]): CoachOutcome {
  const fitOk = fb.registerFit.fit !== 'mismatch';
  return {
    ladderStep: step,
    finalText,
    revisions,
    errorBank: fb.errors.map((e) => ({ tag: e.tag, category: e.group, original: e.original, corrected: e.correction, explanation: e.ladder.explicit, source: 'writing' })),
    transferUnitIds: fitOk ? fb.targetUses.filter((u) => u.used && u.correct).map((u) => u.unitId) : [],
    transferSource: 'writing',
    providerIds: fb.providerIds,
    promptId: fb.promptId,
  };
}
