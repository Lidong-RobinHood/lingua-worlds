// Pure text helpers of the built-in partner (ADR-0093): folded tokens, character n-grams, a token-level diff. They
// work on the pack's own normaliser (`folded` view) and segmenter, so scripts without spaces fall back to characters.
import { slipDistance } from '../engine/answerCheck';
import { tapSegments } from '../session/FirstEncounter';
import type { TutorPackText } from './types';

export const NO_SPACE_SCRIPT = /[\u0e00-\u0eff\u1000-\u109f\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af\uf900-\ufaff]/u;
const EDGE = /^[\p{P}\p{S}]+|[\p{P}\p{S}]+$/gu;

/** The pack's segmenter, else words split at spaces; characters only for scripts written without spaces. */
export function segments(text: string, pack: TutorPackText): { text: string }[] {
  if (pack.segmentWords) return pack.segmentWords(text);
  if (NO_SPACE_SCRIPT.test(text)) return tapSegments(text);
  return text
    .split(/\s+/)
    .map((w) => w.replace(EDGE, ''))
    .filter(Boolean)
    .map((w) => ({ text: w }));
}

const SEP = /[\s\p{P}\p{S}]+/gu;

export interface Prepared {
  strict: string;
  folded: string;
  /** folded string without spaces and marks, for character n-grams */
  dense: string;
  tokens: string[];
  /** tokens are single characters (a script without spaces) */
  chars: boolean;
  grams: Set<string>;
  lemmas: Set<string>[];
}

export function bigrams(dense: string): Set<string> {
  const cs = Array.from(dense);
  const out = new Set<string>();
  if (cs.length === 1) out.add(cs[0]!);
  for (let i = 0; i + 1 < cs.length; i++) out.add(cs[i]! + cs[i + 1]!);
  return out;
}

export function prepare(text: string, pack: TutorPackText): Prepared {
  const n = pack.normalise(text);
  const segs = segments(text, pack).map((s) => pack.normalise(s.text).folded).filter(Boolean);
  const tokens = segs.length ? segs : n.folded.split(/\s+/).filter(Boolean);
  const dense = n.folded.replace(SEP, '');
  const chars = tokens.length > 0 && tokens.join('').length / tokens.length <= 1.3;
  const lemmas = tokens.map((t) => new Set([t, ...(pack.lemmaCandidates?.(t) ?? []).map((l) => pack.normalise(l).folded)]));
  return { strict: n.strict, folded: n.folded, dense, tokens, chars, grams: bigrams(dense), lemmas };
}

export function dice(a: ReadonlySet<string>, b: ReadonlySet<string>): number {
  if (!a.size || !b.size) return 0;
  let hit = 0;
  for (const x of a) if (b.has(x)) hit++;
  return (2 * hit) / (a.size + b.size);
}

/** Token equality: same, small slip in a longer word, or a shared lemma. */
export function sameToken(a: string, b: string, la?: ReadonlySet<string>, lb?: ReadonlySet<string>): boolean {
  if (a === b) return true;
  if (la && lb && Array.from(a).length >= 4 && Array.from(b).length >= 4) for (const x of la) if (lb.has(x)) return true;
  return Array.from(a).length >= 5 && Array.from(b).length >= 5 && slipDistance(a, b, 1) <= 1;
}

/** F1 of a greedy one-to-one token matching (order free). */
export function tokenF1(line: Prepared, form: Prepared): number {
  if (!line.tokens.length || !form.tokens.length) return 0;
  const used = new Set<number>();
  let hit = 0;
  line.tokens.forEach((t, i) => {
    for (let j = 0; j < form.tokens.length; j++) {
      if (used.has(j)) continue;
      if (sameToken(t, form.tokens[j]!, line.lemmas[i], form.lemmas[j])) {
        used.add(j);
        hit++;
        break;
      }
    }
  });
  const p = hit / line.tokens.length;
  const r = hit / form.tokens.length;
  return p + r === 0 ? 0 : (2 * p * r) / (p + r);
}

export interface DiffPart {
  kind: 'same' | 'missing' | 'extra' | 'changed';
  /** what the learner wrote (extra, changed) */
  typed?: string;
  /** what the course form has (missing, changed) */
  expected?: string;
}

/** Token diff (longest common subsequence on folded tokens); `joiner` is '' for scripts without spaces. */
export function diffTokens(line: Prepared, form: Prepared, rawLine: readonly string[], rawForm: readonly string[]): DiffPart[] {
  const a = line.tokens;
  const b = form.tokens;
  const n = a.length;
  const m = b.length;
  const L: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i]![j] = a[i] === b[j] ? L[i + 1]![j + 1]! + 1 : Math.max(L[i + 1]![j]!, L[i]![j + 1]!);
  const ops: DiffPart[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      ops.push({ kind: 'same', typed: rawLine[i] ?? a[i]!, expected: rawForm[j] ?? b[j]! });
      i++;
      j++;
    } else if (L[i + 1]![j]! >= L[i]![j + 1]!) ops.push({ kind: 'extra', typed: rawLine[i++] ?? a[i - 1]! });
    else ops.push({ kind: 'missing', expected: rawForm[j++] ?? b[j - 1]! });
  }
  while (i < n) ops.push({ kind: 'extra', typed: rawLine[i++] ?? a[i - 1]! });
  while (j < m) ops.push({ kind: 'missing', expected: rawForm[j++] ?? b[j - 1]! });
  // an extra next to a missing is one changed word
  const out: DiffPart[] = [];
  for (const op of ops) {
    const last = out[out.length - 1];
    if (last && ((last.kind === 'extra' && op.kind === 'missing') || (last.kind === 'missing' && op.kind === 'extra'))) {
      out[out.length - 1] = { kind: 'changed', typed: last.typed ?? op.typed!, expected: last.expected ?? op.expected! };
    } else out.push(op);
  }
  return out;
}

/** Display tokens of a text (as written), aligned with `prepare().tokens`. */
export function rawTokens(text: string, pack: TutorPackText): string[] {
  const segs = segments(text, pack).map((s) => s.text).filter((t) => pack.normalise(t).folded);
  return segs;
}

export { slipDistance };

/** Index keys of a target-language text: its folded words, or character pairs for scripts without spaces (no lemmas: cheap). */
export function tlKeys(text: string, pack: TutorPackText): Set<string> {
  const n = pack.normalise(text);
  const segs = segments(text, pack).map((s) => pack.normalise(s.text).folded).filter(Boolean);
  const chars = segs.length > 0 && segs.join('').length / segs.length <= 1.3;
  if (chars) return bigrams(n.folded.replace(SEP, ''));
  return new Set(segs.filter((t) => Array.from(t).length >= 2));
}
