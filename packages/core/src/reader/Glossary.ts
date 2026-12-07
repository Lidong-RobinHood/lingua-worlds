// ADR-0051 (Proposed): reader tap-lookup over the pack's own glossary and build-time tokens (UI_SPEC §3.5,
// LANGUAGE_PACK_SPEC §3.1). Generic: the pack supplies the data (headwords, readings, form → entry lists, tokens per
// text id); core only indexes and matches. Nothing is guessed: a surface without an entry stays "not found".
import type { LanguagePack, PackGlossary, PackGlossaryEntry, PreToken, WordSegment } from '../ports/pack';
import { tapSegments } from '../session/FirstEncounter';
import type { ReaderText } from './ReaderText';

export interface GlossaryIndex {
  /** ADR-0052: ids of the example sentences of an entry. */
  examples(e: PackGlossaryEntry): string[];
  /** Entries for the first key that has any: listed form, then headword. `reading` narrows repeated headwords. */
  find(keys: readonly (string | undefined)[], reading?: string): PackGlossaryEntry[];
  /** ADR-0052 addendum 2: credit line of the dictionary behind the entries' `s` senses. */
  credit?: string;
}

/** Apostrophe variants count as one character (typed `'` vs typographic `’`). */
const glossKey = (fold: (s: string) => string, s: string) => fold(s).replace(/['’ʼ]/g, '’').replace(/\s+/g, ' ').trim();

export function indexGlossary(g: PackGlossary, fold: (s: string) => string): GlossaryIndex {
  const byHead = new Map<string, PackGlossaryEntry[]>();
  for (const e of g.entries) {
    const k = glossKey(fold, e.h);
    byHead.set(k, [...(byHead.get(k) ?? []), e]);
  }
  const forms = new Map<string, PackGlossaryEntry[]>();
  for (const [f, ix] of Object.entries(g.forms)) {
    const list = ix.map((i) => g.entries[i]).filter((e): e is PackGlossaryEntry => !!e);
    if (list.length) forms.set(glossKey(fold, f), list);
  }
  const narrow = (list: PackGlossaryEntry[], reading?: string) => {
    const same = reading ? list.filter((e) => e.r === reading) : [];
    return same.length ? same : list;
  };
  return {
    ...(g.credit ? { credit: g.credit } : {}),
    examples: (e) => (e.e ?? []).map((i) => g.ex?.[i]).filter((x): x is string => !!x),
    find(keys, reading) {
      for (const raw of keys) {
        if (!raw) continue;
        const k = glossKey(fold, raw);
        const hit = forms.get(k) ?? byHead.get(k);
        if (hit) return narrow(hit, reading);
      }
      return [];
    },
  };
}

/**
 * ADR-0052 addendum: key of a text for finding its build-time tokens without an id — its letters only (punctuation,
 * symbols and spaces are not tap words, so the tokens of a text spell exactly this). The leading NUL keeps the key
 * apart from every text id.
 */
const textKey = (s: string) => `\u0000${s.replace(/[\p{P}\p{S}\s]/gu, '')}`;

/** The pack's tokens by text id, plus the same lists under each text's own key (lesson lines carry no stable id). */
export function withTextKeys(tokens: Readonly<Record<string, PreToken[]>>): Record<string, PreToken[]> {
  const out: Record<string, PreToken[]> = { ...tokens };
  for (const toks of Object.values(tokens)) out[textKey(toks.map((t) => t[0]).join(''))] ??= toks;
  return out;
}

/** Segments of one span from its build-time tokens, or undefined when a token is not found in order (stale data). */
function fromTokens(text: string, from: number, to: number, toks: readonly PreToken[]): WordSegment[] | undefined {
  const out: WordSegment[] = [];
  let pos = from;
  for (const [surface, lemma, reading, surfaceReading, parts] of toks) {
    const at = text.indexOf(surface, pos);
    if (!surface || at < 0 || at + surface.length > to) return undefined;
    out.push({ text: surface, start: at, end: at + surface.length, ...(lemma ? { lemma } : {}), ...(reading ? { reading } : {}), ...(surfaceReading ? { surfaceReading } : {}), ...(parts ? { parts } : {}) });
    pos = at + surface.length;
  }
  return out;
}

/**
 * Tap segments of a reader text: the pack's build-time tokens for each sentence (or the whole text) when it has them
 * and they still match, else the given segmenter over that span. Offsets always index `text.text`.
 */
export function readerSegments(text: Pick<ReaderText, 'id' | 'text' | 'sentences'>, tokens: Readonly<Record<string, readonly PreToken[]>> | undefined, segment: (s: string) => WordSegment[]): WordSegment[] {
  const span = (id: string, from: number, to: number): WordSegment[] => {
    for (const toks of tokens ? [tokens[id], tokens[textKey(text.text.slice(from, to))]] : []) {
      const viaTokens = toks ? fromTokens(text.text, from, to, toks) : undefined;
      if (viaTokens) return viaTokens;
    }
    return segment(text.text.slice(from, to)).map((s) => ({ ...s, start: s.start + from, end: s.end + from }));
  };
  if (text.sentences?.length) return text.sentences.flatMap((se) => span(se.id, se.start, se.end));
  return span(text.id, 0, text.text.length);
}

/**
 * Tap segments of a reader text for a pack: its build-time tokens where it has them, else its segmenter (ADR-0051).
 * A pack that segments by build-time tokens never falls back to the generic per-character split: a text without
 * tokens then has no tap words at all (shown as plain text) rather than meaningless one-character taps.
 */
export const readerSegmentsOf = (pack: LanguagePack, text: Pick<ReaderText, 'id' | 'text' | 'sentences'>, tokens?: Readonly<Record<string, readonly PreToken[]>>): WordSegment[] =>
  readerSegments(text, tokens, (s) => pack.text.segmentWords?.(s) ?? (pack.tokens ? [] : tapSegments(s)));
