// ADR-0047 word pieces: an easier step where the learner builds the answer by tapping pieces into order.
// Pure and language-agnostic: the pack's tokeniser (or core tap segments) cuts the answer into word pieces; one
// word is cut only at hyphens/apostrophes, never into letters (addendum 3); distractors are whole words or tokens
// of other answers of the same pack.
import { PIECES_DISTRACTORS, PIECES_MAX_NEEDED, PIECES_MAX_PARTS, PIECES_MAX_STABILITY_DAYS } from '../config/defaults';
export { PIECES_MAX_NEEDED };
import type { Mode, PickerContext } from '../model/enums';
import type { CheckMode, CheckResult, LanguagePack, PreToken, WordSegment } from '../ports/pack';
import type { Rng } from '../ports/platform';
import { seededRng } from '../util/rng';
import { isScreenContext } from '../engine/AuditService';
import { tapSegments } from './FirstEncounter';

/** What the pieces are: whole words, hyphen/apostrophe parts of one word, or one whole word (no pieces offered). */
export type PiecesKind = 'words' | 'parts' | 'whole';

/** How the chosen pieces are put back together: words with one space, tokens/parts with nothing. */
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

/** The parts of a token cut at hyphens and apostrophes, when that gives 2+ parts that each carry a letter or digit. */
function innerParts(word: string): string[] | undefined {
  const parts = word.split(INNER_CUT).filter(Boolean);
  return parts.length >= 2 && parts.length <= PIECES_MAX_PARTS && parts.every((p) => /[\p{L}\p{N}]/u.test(p)) ? parts : undefined;
}

/**
 * Pieces of one token: cut at hyphens and apostrophes ("Envoie-le-moi" → Envoie / -le / -moi, "l'homme" → l' /
 * homme); otherwise the token stays whole. Never letter fragments ("passaient" is not "pa ss ai en t"; addendum 3).
 */
export function wordParts(word: string): string[] {
  return innerParts(word) ?? [word];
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
 * otherwise words are taken only when the text has spaces. Fewer than two word pieces → hyphen/apostrophe parts, or
 * the word stays whole (kind 'whole': one piece, so no pieces are offered).
 */
export function splitAnswer(answer: string, tokenize?: (text: string) => WordSegment[]): { pieces: string[]; join: PiecesJoin; kind: PiecesKind } {
  const text = answer.trim();
  const spaced = /\s/.test(text);
  const segs = tokenize ? tokenize(text) : spaced ? tapSegments(text) : [];
  const words = coverPieces(text, segs, spaced);
  if (words.length >= 2) return { pieces: words, join: spaced ? ' ' : '', kind: 'words' };
  const one = text.replace(/\s+/g, '');
  if (!one) return { pieces: [], join: '', kind: 'whole' };
  const parts = innerParts(one);
  return parts ? { pieces: parts, join: '', kind: 'parts' } : { pieces: [one], join: '', kind: 'whole' };
}

/**
 * ADR-0047 addenda 2 and 3: true only for real word pieces — two or more words, pack tokens, or hyphen/apostrophe
 * parts. A single word the pack does not split stays typed in every language, whatever its length ("matcha",
 * "passaient", "sometimes"): letter fragments look broken (learner checks 4 and 7 Dec 2026).
 */
export function piecesMeaningful(answer: string, tokenize?: (text: string) => WordSegment[]): boolean {
  return splitAnswer(answer, tokenize).pieces.length >= 2;
}

/** 2 distractors for answers of ≤ 2 pieces, else 3 (ADR-0047 "2–3"). */
export function piecesDistractorCount(answerPieces: number): number {
  return Math.min(PIECES_DISTRACTORS.max, Math.max(PIECES_DISTRACTORS.min, answerPieces));
}

const keyOf = (p: string) => p.normalize('NFC').toLowerCase().replace(/[\p{P}\s]/gu, '');
/** A distractor piece without edge punctuation or symbols (« » ¿ , . …); hyphens and apostrophes of parts stay. */
const cleanPiece = (p: string): string => p.replace(/^[^\p{L}\p{N}\p{M}'’-]+|[^\p{L}\p{N}\p{M}'’-]+$/gu, '');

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
      // whole words / tokens / parts of other answers, never letter chunks; pieces without a letter or digit are dropped
      i.pool.filter((e) => !!e.near === near).flatMap((e) => splitAnswer(e.text, i.tokenize).pieces.map(cleanPiece).filter((p) => /[\p{L}\p{N}]/u.test(p))),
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

/** The learner's built answer as one string (word pieces with single spaces, tokens/parts without). */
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

/**
 * ADR-0059: a word splitter for answers from the pack's build-time tokens (packs without a runtime splitter, e.g. no
 * spaces). An answer is cut into whole tokens when a run of consecutive tokens of one line spells it exactly
 * (spaces ignored); otherwise there are no segments and the answer stays whole and typed (never letter fragments,
 * ADR-0047 addenda 2/3). Results are cached per answer.
 */
export function tokenRunSegmenter(tokens: Readonly<Record<string, readonly PreToken[]>>): (text: string) => WordSegment[] {
  const lines = [...new Set(Object.values(tokens))].map((toks) => {
    const surfaces = toks.map((t) => t[0]);
    const starts: number[] = [];
    let pos = 0;
    for (const sf of surfaces) {
      starts.push(pos);
      pos += sf.length;
    }
    return { joined: surfaces.join(''), surfaces, starts };
  });
  const cache = new Map<string, WordSegment[]>();
  const runOf = (text: string, want: string): WordSegment[] => {
    for (const l of lines) {
      for (let at = l.joined.indexOf(want); at >= 0; at = l.joined.indexOf(want, at + 1)) {
        const first = l.starts.indexOf(at);
        const last = l.starts.findIndex((st, k) => st + l.surfaces[k]!.length === at + want.length);
        if (first < 0 || last < first) continue;
        // offsets index `text` (which may hold spaces the tokens do not)
        let pos = 0;
        const out = l.surfaces.slice(first, last + 1).map((sf) => {
          const start = text.indexOf(sf, pos);
          pos = start + sf.length;
          return { text: sf, start, end: pos };
        });
        if (out.every((sg) => sg.start >= 0)) return out;
      }
    }
    return [];
  };
  return (text: string) => {
    let out = cache.get(text);
    if (!out) {
      const want = text.replace(/\s+/gu, '');
      out = want ? runOf(text, want) : [];
      cache.set(text, out);
    }
    return out;
  };
}

const tokenizers = new WeakMap<object, Promise<((text: string) => WordSegment[]) | undefined>>();

/** The word splitter word pieces use for a pack: its runtime splitter, else its build-time tokens, else none. */
export function piecesTokenizer(pack: Pick<LanguagePack, 'text'> & { tokens?: LanguagePack['tokens'] }): Promise<((text: string) => WordSegment[]) | undefined> {
  if (pack.text.segmentWords) return Promise.resolve(pack.text.segmentWords);
  if (!pack.tokens) return Promise.resolve(undefined);
  let t = tokenizers.get(pack);
  if (!t) {
    t = pack.tokens.load().then(tokenRunSegmenter, () => undefined);
    tokenizers.set(pack, t);
  }
  return t;
}

/**
 * ADR-0088: the echo line ("copy the line", the floor's output fallback) built from its own pieces — no distractors,
 * the line's words (pack segmenter for unspaced text) merged into at most PIECES_MAX_NEEDED runs, shuffled with a seed
 * taken from the line (deterministic). Undefined when the line is one piece. Still a verified output, never evidence.
 */
export function echoPieces(text: string, tokenize?: (text: string) => WordSegment[]): PiecesSet | undefined {
  const { pieces, join } = splitAnswer(text, tokenize);
  if (pieces.length < 2) return undefined;
  const runs = Math.ceil(pieces.length / PIECES_MAX_NEEDED);
  const answer: string[] = [];
  for (let k = 0; k < pieces.length; k += runs) answer.push(pieces.slice(k, k + runs).join(join));
  const seed = [...text].reduce((a, c) => (a * 31 + c.codePointAt(0)!) >>> 0, 7);
  let options = shuffle(answer, seededRng(seed));
  if (answer.every((p, k) => options[k] === p)) options = [...options.slice(1), options[0]!];
  return { options, answer, join };
}
