// ADR-0047 word pieces: an easier step where the learner builds the answer by tapping pieces into order.
// Pure and language-agnostic: the pack's tokeniser (or core tap segments) cuts the answer into word pieces; a
// one-token answer is cut into grapheme chunks; distractors come from other answers of the same pack.
import { PIECES_CHUNK, PIECES_DISTRACTORS, PIECES_MAX_NEEDED, PIECES_MAX_STABILITY_DAYS, PIECES_WHOLE_WORD_MAX } from '../config/defaults';
export { PIECES_MAX_NEEDED, PIECES_WHOLE_WORD_MAX };
import type { Mode, PickerContext } from '../model/enums';
import type { CheckMode, CheckResult, WordSegment } from '../ports/pack';
import type { Rng } from '../ports/platform';
import { isScreenContext } from '../engine/AuditService';
import { tapSegments } from './FirstEncounter';

/** What the pieces are: whole words, hyphen/apostrophe parts of one word, or grapheme chunks of one word. */
export type PiecesKind = 'words' | 'parts' | 'chunks';

/** How the chosen pieces are put back together: words with one space, chunks with nothing. */
export type PiecesJoin = ' ' | '';

export interface PiecesSet {
  /** All pieces in shown order (answer pieces + distractors, shuffled). Duplicates are possible. */
  options: string[];
  /** The answer's own pieces, in order. */
  answer: string[];
  join: PiecesJoin;
}

/** A candidate answer from the same pack; `near` = same unit kind or cluster (offered first). */
export interface PiecePoolEntry {
  text: string;
  near?: boolean;
}

const MARK = /\p{M}/u;
const cpOf = (c: string) => c.codePointAt(0) ?? 0;
/** Attaches to the previous cluster: marks, ZWJ, variation selectors, emoji skin-tone modifiers, tag characters. */
const EXTEND = {
  test(c: string): boolean {
    const cp = cpOf(c);
    return MARK.test(c) || cp === 0x200d || cp === 0xfe0e || cp === 0xfe0f || (cp >= 0x1f3fb && cp <= 0x1f3ff) || (cp >= 0xe0020 && cp <= 0xe007f);
  },
};
const REGIONAL = {
  test: (c: string): boolean => cpOf(c) >= 0x1f1e6 && cpOf(c) <= 0x1f1ff,
};

/**
 * Grapheme-ish clusters without `Intl.Segmenter`: code points (surrogate pairs kept), with combining marks,
 * variation selectors, emoji modifiers, tag characters and ZWJ sequences attached to the previous cluster, and
 * regional-indicator pairs kept together.
 */
export function graphemes(text: string): string[] {
  const out: string[] = [];
  let joinNext = false;
  for (const cp of text) {
    const last = out.length - 1;
    if (last >= 0 && (joinNext || EXTEND.test(cp))) {
      out[last] += cp;
      joinNext = cp === '‍';
      continue;
    }
    if (last >= 0 && REGIONAL.test(cp)) {
      const prev = Array.from(out[last]!);
      if (prev.length === 1 && REGIONAL.test(prev[0]!)) {
        out[last] += cp;
        continue;
      }
    }
    out.push(cp);
    joinNext = false;
  }
  return out;
}

/** Cut points inside a token: after an apostrophe (it stays with the left part), before a hyphen (it starts the right part). */
const INNER_CUT = /(?<=['’])|(?=-)/u;

/**
 * Pieces of one token. A token with hyphens or apostrophes is cut there first and the parts are the pieces
 * ("Envoie-le-moi" → Envoie / -le / -moi), so no meaningless fragments like "-mo". Otherwise chunks of graphemes:
 * single graphemes for short words, else ~PIECES_CHUNK.size, at most maxChunks chunks.
 */
/** The parts of a token cut at hyphens and apostrophes, when that gives 2+ parts that each carry a letter or digit. */
function innerParts(word: string): string[] | undefined {
  const parts = word.split(INNER_CUT).filter(Boolean);
  return parts.length >= 2 && parts.length <= PIECES_CHUNK.maxChunks && parts.every((p) => /[\p{L}\p{N}]/u.test(p)) ? parts : undefined;
}

export function chunkWord(word: string): string[] {
  const parts = innerParts(word);
  if (parts) return parts;
  const g = graphemes(word);
  const size = g.length <= PIECES_CHUNK.singleUpTo ? 1 : Math.max(PIECES_CHUNK.size, Math.ceil(g.length / PIECES_CHUNK.maxChunks));
  const out: string[] = [];
  for (let i = 0; i < g.length; i += size) out.push(g.slice(i, i + size).join(''));
  return out;
}

/**
 * Word pieces that cover the whole text, so joining them gives the text back. The text between two segments is cut
 * at its last space: what comes before stays on the previous word (",", "、"), what follows goes to the next ("¿").
 */
function coverPieces(text: string, segs: readonly Pick<WordSegment, 'start' | 'end'>[], spacedOnly = false): string[] {
  if (segs.length === 0) return [];
  const sorted = [...segs].sort((a, b) => a.start - b.start);
  const cuts = [0];
  for (let k = 1; k < sorted.length; k++) {
    const gapStart = sorted[k - 1]!.end;
    const gap = text.slice(gapStart, sorted[k]!.start);
    const ws = gap.search(/\s\S*$/);
    // pieces joined by a space are cut only at a space (a segmenter that splits l'eau or dis-moi keeps them whole)
    if (spacedOnly && ws < 0) continue;
    cuts.push(ws >= 0 ? gapStart + ws : sorted[k]!.start);
  }
  cuts.push(text.length);
  return cuts.slice(0, -1).map((c, k) => text.slice(c, cuts[k + 1]).trim()).filter(Boolean);
}

/**
 * Splits an answer into pieces. `tokenize` = the pack's word segmenter when it has one (LANGUAGE_PACK_SPEC §3.1);
 * otherwise words are taken only when the text has spaces. Fewer than two word pieces → grapheme chunks.
 */
export function splitAnswer(answer: string, tokenize?: (text: string) => WordSegment[]): { pieces: string[]; join: PiecesJoin; kind: PiecesKind } {
  const text = answer.trim();
  const spaced = /\s/.test(text);
  const segs = tokenize ? tokenize(text) : spaced ? tapSegments(text) : [];
  const words = coverPieces(text, segs, spaced);
  if (words.length >= 2) return { pieces: words, join: spaced ? ' ' : '', kind: 'words' };
  const one = text.replace(/\s+/g, '');
  return { pieces: one ? chunkWord(one) : [], join: '', kind: innerParts(one) ? 'parts' : 'chunks' };
}

/**
 * ADR-0047 addendum 2: false when the pieces would only be letter fragments of one short word ("ha · it · tc · m"
 * for "matcha") — a single word of up to PIECES_WHOLE_WORD_MAX graphemes that neither the pack tokeniser nor a
 * hyphen/apostrophe cut turns into two or more word pieces. Such an answer stays typed, in every language.
 */
export function piecesMeaningful(answer: string, tokenize?: (text: string) => WordSegment[]): boolean {
  const s = splitAnswer(answer, tokenize);
  if (s.pieces.length === 0) return false;
  return s.kind !== 'chunks' || graphemes(answer.trim().replace(/\s+/g, '')).length > PIECES_WHOLE_WORD_MAX;
}

/** 2 distractors for answers of ≤ 2 pieces, else 3 (ADR-0047 "2–3"). */
export function piecesDistractorCount(answerPieces: number): number {
  return Math.min(PIECES_DISTRACTORS.max, Math.max(PIECES_DISTRACTORS.min, answerPieces));
}

const keyOf = (p: string) => p.normalize('NFC').toLowerCase().replace(/[\p{P}\s]/gu, '');

function shuffle<T>(xs: T[], rng: Rng): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng.next() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/**
 * ADR-0047 §1: the answer's pieces + n distractor pieces from `pool` (near-miss entries first), never equal to a
 * needed piece, shuffled with the injected Rng (deterministic for a seed). The options never start with the
 * answer already in order when another order exists.
 */
export function buildPieces(i: { answer: string; tokenize?: (text: string) => WordSegment[]; pool: readonly PiecePoolEntry[]; rng: Rng; n?: number }): PiecesSet {
  const { pieces: answer, join } = splitAnswer(i.answer, i.tokenize);
  const n = i.n ?? piecesDistractorCount(answer.length);
  const taken = new Set(answer.map(keyOf));
  const candidates = (near: boolean) =>
    shuffle(
      i.pool.filter((e) => !!e.near === near).flatMap((e) => (join === '' ? splitAnswer(e.text).pieces.flatMap((p) => chunkWord(p)) : splitAnswer(e.text, i.tokenize).pieces)),
      i.rng,
    );
  const distractors: string[] = [];
  for (const p of [...candidates(true), ...candidates(false)]) {
    if (distractors.length >= n) break;
    const k = keyOf(p);
    if (!k || taken.has(k)) continue;
    taken.add(k);
    distractors.push(p);
  }
  let options = shuffle([...answer, ...distractors], i.rng);
  if (options.length > 1 && answer.every((p, k) => options[k] === p)) options = [...options.slice(1), options[0]!];
  return { options, answer, join };
}

/** Comfort cap: false when the answer needs more than PIECES_MAX_NEEDED pieces (it stays typed). */
export function piecesFit(answer: string, tokenize?: (text: string) => WordSegment[]): boolean {
  return splitAnswer(answer, tokenize).pieces.length <= PIECES_MAX_NEEDED;
}

/** The learner's built answer as one string (word pieces with single spaces, chunks without). */
export function joinPieces(chosen: readonly string[], join: PiecesJoin): string {
  return chosen.join(join);
}

/** Checks the built answer with the pack's own checker in lenient mode, so spacing/typography stay pack-defined. */
export function checkPieces(i: { chosen: readonly string[]; join: PiecesJoin; check: (answer: string, mode: CheckMode) => CheckResult }): CheckResult {
  return i.check(joinPieces(i.chosen, i.join), 'lenient');
}

/**
 * ADR-0047 §2: pieces are offered on screen only (never audio, car or commute), when the profile setting is on,
 * for a new item's first typed attempt, the re-ask after a miss in the same session, and reviews with stability
 * below PIECES_MAX_STABILITY_DAYS.
 */
export function piecesOffered(i: { enabled: boolean; mode: Mode; context?: PickerContext; kind: 'new' | 'reask' | 'review'; stability?: number }): boolean {
  if (!i.enabled || !isScreenContext({ mode: i.mode, context: i.context ?? 'home' })) return false;
  if (i.kind === 'new' || i.kind === 'reask') return true;
  return (i.stability ?? 0) < PIECES_MAX_STABILITY_DAYS;
}
