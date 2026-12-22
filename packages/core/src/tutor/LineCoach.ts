// ADR-0093 LineCoach: for a free line, finds likely slips with no model: an unknown form that is close to a known form
// (spelling, accents) and the nearest course sentence with its word-level difference. Everything is tentative ("Did
// you mean …?"). It never says a line is right or wrong, never grades, never writes evidence; a form the pack's
// lexicon knows is never a slip, so the other variety's words (both are always accepted) are never marked.
import { slipDistance } from '../engine/answerCheck';
import { IntentMatcher, type LineDiff } from './IntentMatcher';
import { rawTokens } from './textTools';
import type { SentenceRow, TutorPackText } from './types';
import type { SentenceIndex } from './SentenceIndex';

/** Known word forms of the pack (e.g. the glossary's surface forms) and optionally how common each is (lower = commoner). */
export interface KnownForms {
  forms: readonly string[];
  /** commonness rank per form (same order); absent = by length */
  ranks?: readonly number[];
}

export type CoachHint =
  | { kind: 'spelling'; typed: string; suggestion: string; accentsOnly: boolean }
  | { kind: 'similar'; row: SentenceRow; similarity: number; diff: LineDiff }
  | { kind: 'course'; row: SentenceRow };

export interface CoachResult {
  hints: CoachHint[];
  /** words the lexicon does not know and that have no close form (shown as "not in the course yet"), at most 3 */
  unknown: string[];
}

const MAX_SLIPS = 3;

export class LineCoach {
  private readonly known = new Set<string>();
  private readonly byFold = new Map<string, { form: string; rank: number }[]>();
  private readonly byLen = new Map<number, { f: string; form: string; rank: number }[]>();
  private readonly matcher: IntentMatcher;

  constructor(
    private readonly pack: TutorPackText,
    forms: KnownForms,
    private readonly index?: SentenceIndex,
    /** words never to flag (closed class, numbers…) */
    private readonly ignore: (folded: string) => boolean = () => false,
  ) {
    this.matcher = new IntentMatcher(pack);
    forms.forms.forEach((form, i) => {
      const n = pack.normalise(form);
      if (!n.folded) return;
      this.known.add(n.strict);
      const rank = forms.ranks?.[i] ?? 1e6 + Array.from(n.folded).length;
      const e = { form: n.strict, rank };
      (this.byFold.get(n.folded) ?? this.byFold.set(n.folded, []).get(n.folded)!).push(e);
      const len = Array.from(n.folded).length;
      (this.byLen.get(len) ?? this.byLen.set(len, []).get(len)!).push({ f: n.folded, ...e });
    });
  }

  private isKnown(word: string): boolean {
    const n = this.pack.normalise(word);
    if (!n.folded || this.ignore(n.folded) || /^[\d\s.,:;]+$/.test(n.folded)) return true;
    if (this.known.has(n.strict)) return true;
    // a lemma the pack knows for this surface form is known too
    return (this.pack.lemmaCandidates?.(n.strict) ?? []).some((l) => this.known.has(this.pack.normalise(l).strict));
  }

  /** The commonest known form for an unknown word: same letters without accents, else one slip away. */
  private suggest(word: string): { suggestion: string; accentsOnly: boolean } | undefined {
    const n = this.pack.normalise(word);
    const fold = this.byFold.get(n.folded);
    if (fold?.length) return { suggestion: [...fold].sort((a, b) => a.rank - b.rank)[0]!.form, accentsOnly: true };
    const len = Array.from(n.folded).length;
    if (len < 4) return undefined;
    const max = len >= 8 ? 2 : 1;
    let best: { form: string; rank: number; d: number } | undefined;
    for (const l of [len - 1, len, len + 1, ...(max === 2 ? [len - 2, len + 2] : [])]) {
      for (const c of this.byLen.get(l) ?? []) {
        const d = slipDistance(n.folded, c.f, max);
        if (d > max) continue;
        if (!best || d < best.d || (d === best.d && c.rank < best.rank)) best = { form: c.form, rank: c.rank, d };
      }
    }
    return best ? { suggestion: best.form, accentsOnly: false } : undefined;
  }

  async coach(line: string): Promise<CoachResult> {
    const hints: CoachHint[] = [];
    const unknown: string[] = [];
    const seen = new Set<string>();
    for (const w of rawTokens(line, this.pack)) {
      if (hints.length >= MAX_SLIPS) break;
      const key = this.pack.normalise(w).strict;
      if (seen.has(key)) continue;
      seen.add(key);
      if (this.isKnown(w)) continue;
      const s = this.suggest(w);
      if (s) hints.push({ kind: 'spelling', typed: w, suggestion: s.suggestion, accentsOnly: s.accentsOnly });
      else if (unknown.length < 3) unknown.push(w);
    }
    if (this.index?.ready || (this.index && this.index.size > 0)) {
      const [near] = await this.index.nearest(line, 1);
      if (near && near.similarity >= 0.35) {
        const same = this.pack.normalise(near.row.text).strict === this.pack.normalise(line).strict;
        hints.push(same ? { kind: 'course', row: near.row } : { kind: 'similar', row: near.row, similarity: near.similarity, diff: this.matcher.diff(line, near.row.text) });
      }
    }
    return { hints, unknown };
  }
}
