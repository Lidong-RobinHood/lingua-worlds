// UI_SPEC §3.5 tap-lookup (M3) and the lemma counts the coverage badge needs (ALGORITHMS §7).
// Order (ADR-0042): the pack's own unit glosses (longest unit form covering the tap, then the pack's lemma
// candidates), then a licensed pack dictionary if one ships, else "not in your units yet" — never an invented gloss.
import type { ContentUnitRow } from '../model/rows';
import type { Dictionary, DictionaryEntry, WordSegment } from '../ports/pack';

export interface LexEntry {
  unitId: string;
  lemmaKey: string;
  headword: string;
  reading?: string;
  ipa?: string;
  glosses: Record<string, string>;
}

export interface Lexicon {
  entries: LexEntry[];
  byHead: ReadonlyMap<string, LexEntry[]>;
  unitByLemma(lemmaKey: string): string | undefined;
  /** CoverageDeps.alwaysKnown over the keys `textLemmaCounts` produces (numbers + the pack's closed class). */
  alwaysKnownKey(pack?: (surface: string) => boolean): (key: string) => boolean;
}

export interface LookupOpts {
  fold(s: string): string;
  lemmaCandidates?(surface: string): string[];
  dictionary?: Dictionary;
}

export interface LookupHit {
  start: number;
  end: number;
  surface: string;
  entries: LexEntry[];
  via: 'unit' | 'deinflect' | 'dictionary' | 'none';
  dict?: DictionaryEntry[];
}

/** Longest unit form, in segments (multi-word units; characters in texts without spaces). */
const MAX_SPAN = 12;
const NUMBER = /^\p{N}+([.,:]\p{N}+)*$/u;
const key = (fold: (s: string) => string, s: string) => fold(s).replace(/\s+/g, ' ').trim();

export function buildLexicon(units: readonly ContentUnitRow[], fold: (s: string) => string): Lexicon {
  const entries: LexEntry[] = [];
  for (const u of units) {
    if (u.kind === 'grammar') continue;
    const rec = ((u.json ?? {}) as { record?: Record<string, unknown> }).record ?? {};
    const headword = typeof rec.lemma === 'string' ? rec.lemma : typeof rec.form === 'string' ? rec.form : undefined;
    if (!headword) continue;
    entries.push({
      unitId: u.id,
      lemmaKey: u.lemmaKey ?? u.id,
      headword,
      ...(typeof rec.reading === 'string' && rec.reading !== headword ? { reading: rec.reading } : {}),
      ...(typeof rec.ipa === 'string' && rec.ipa ? { ipa: rec.ipa } : {}),
      glosses: (rec.glosses ?? {}) as Record<string, string>,
    });
  }
  const byHead = new Map<string, LexEntry[]>();
  for (const e of entries) {
    const k = key(fold, e.headword);
    byHead.set(k, [...(byHead.get(k) ?? []), e]);
  }
  const byLemma = new Map(entries.map((e) => [e.lemmaKey, e.unitId]));
  return {
    entries,
    byHead,
    unitByLemma: (lk) => byLemma.get(lk),
    alwaysKnownKey: (pack) => (k) => k.startsWith('~') && (NUMBER.test(k.slice(1)) || (pack?.(k.slice(1)) ?? false)),
  };
}

function unitMatch(text: string, segs: readonly WordSegment[], i: number, j: number, lx: Lexicon, fold: (s: string) => string): LexEntry[] | undefined {
  return lx.byHead.get(key(fold, text.slice(segs[i]!.start, segs[j]!.end)));
}

function viaCandidates(surface: string, lx: Lexicon, o: LookupOpts): LexEntry[] {
  const seen = new Set<string>();
  const out: LexEntry[] = [];
  for (const c of o.lemmaCandidates?.(surface) ?? []) {
    for (const e of lx.byHead.get(key(o.fold, c)) ?? []) {
      if (seen.has(e.unitId)) continue;
      seen.add(e.unitId);
      out.push(e);
    }
  }
  return out;
}

/** The lookup for the tapped segment `k`: longest unit form covering it, then deinflection, then the dictionary. */
export function lookupAt(text: string, segs: readonly WordSegment[], k: number, lx: Lexicon, o: LookupOpts): LookupHit {
  const seg = segs[k]!;
  let best: { i: number; j: number; entries: LexEntry[] } | undefined;
  for (let i = Math.max(0, k - MAX_SPAN + 1); i <= k; i++) {
    for (let j = k; j < Math.min(segs.length, i + MAX_SPAN); j++) {
      const m = unitMatch(text, segs, i, j, lx, o.fold);
      if (m && (!best || segs[j]!.end - segs[i]!.start > segs[best.j]!.end - segs[best.i]!.start)) best = { i, j, entries: m };
    }
  }
  if (best) {
    const start = segs[best.i]!.start;
    const end = segs[best.j]!.end;
    return { start, end, surface: text.slice(start, end), entries: best.entries, via: 'unit' };
  }
  const base = { start: seg.start, end: seg.end, surface: seg.text };
  const cand = viaCandidates(seg.text, lx, o);
  if (cand.length) return { ...base, entries: cand, via: 'deinflect' };
  if (o.dictionary) {
    const forms = [seg.text, key(o.fold, seg.text), ...(o.lemmaCandidates?.(seg.text) ?? [])];
    for (const f of forms) {
      const d = o.dictionary.lookup(f);
      if (d.length) return { ...base, entries: [], via: 'dictionary', dict: d };
    }
  }
  return { ...base, entries: [], via: 'none' };
}

/**
 * Lemma counts of a text for CoverageEstimator: greedy longest unit form from each segment, then deinflection;
 * anything else is keyed `~<folded surface>` (known only when it is a number or in the pack's closed class).
 */
export function textLemmaCounts(text: string, segs: readonly WordSegment[], lx: Lexicon, o: LookupOpts & { alwaysKnown?(surface: string): boolean }): Record<string, number> {
  const counts: Record<string, number> = {};
  const add = (k: string) => (counts[k] = (counts[k] ?? 0) + 1);
  for (let i = 0; i < segs.length; ) {
    let hit: { j: number; e: LexEntry } | undefined;
    for (let j = Math.min(segs.length, i + MAX_SPAN) - 1; j >= i && !hit; j--) {
      const m = unitMatch(text, segs, i, j, lx, o.fold);
      if (m) hit = { j, e: m[0]! };
    }
    if (hit) {
      add(hit.e.lemmaKey);
      i = hit.j + 1;
      continue;
    }
    const cand = viaCandidates(segs[i]!.text, lx, o);
    add(cand.length ? cand[0]!.lemmaKey : `~${key(o.fold, segs[i]!.text)}`);
    i++;
  }
  return counts;
}
