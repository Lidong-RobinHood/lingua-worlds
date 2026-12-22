// ADR-0101 Library shelf: the books (one per word topic, one per grammar level) and the one search over words AND grammar.
// Pure and generic: topic names, levels and glosses all come from the pack's library; nothing here reads or writes evidence.
import { foldForSearch, libraryLevelOf, type LibraryGrammar, type LibraryWord, type PackLibrary } from './Library';
import type { UnitMasteryState } from '../engine/MasteryService';

export interface ShelfBook {
  id: string;
  kind: 'words' | 'grammar';
  /** word topic (the pack's label, `notesLang`) or grammar level label */
  label: string;
  total: number;
  /** items met in a lesson: learning, mastered or needs refresh (the Library's own states) */
  learned: number;
  /** item ids: learned first, then the rest of the course, then what is only for reading; easiest first within each */
  ids: string[];
}

/** An item the learner has met: any state past "new" (the Library's `learning`, `mastered`, `needs-refresh`). */
export const isLearned = (s: UnitMasteryState | undefined): boolean => s === 'learning' || s === 'mastered' || s === 'needs-refresh';

const tier = (s: UnitMasteryState | undefined) => (isLearned(s) ? 0 : s === undefined ? 2 : 1);

function ordered<T extends { id: string; d: number }>(items: T[], statuses: ReadonlyMap<string, UnitMasteryState>): string[] {
  return [...items].sort((a, b) => tier(statuses.get(a.id)) - tier(statuses.get(b.id)) || a.d - b.d || (a.id < b.id ? -1 : 1)).map((x) => x.id);
}

/** One book per word topic, the easiest topics first (median difficulty), then by name. */
export function wordBooks(lib: Pick<PackLibrary, 'words'>, statuses: ReadonlyMap<string, UnitMasteryState>): ShelfBook[] {
  const by = new Map<string, LibraryWord[]>();
  for (const w of lib.words) {
    const a = by.get(w.domain);
    if (a) a.push(w);
    else by.set(w.domain, [w]);
  }
  const med = (xs: LibraryWord[]) => [...xs].map((x) => x.d).sort((a, b) => a - b)[xs.length >> 1] ?? 0;
  return [...by]
    .map(([label, ws]) => ({ label, ws, m: med(ws) }))
    .sort((a, b) => a.m - b.m || (a.label < b.label ? -1 : 1))
    .map(({ label, ws }) => ({ id: `w:${label}`, kind: 'words' as const, label, total: ws.length, learned: ws.filter((w) => isLearned(statuses.get(w.id))).length, ids: ordered(ws, statuses) }));
}

/** One book per level that has grammar, in the pack's level order. */
export function grammarBooks(lib: Pick<PackLibrary, 'grammar' | 'levels'>, statuses: ReadonlyMap<string, UnitMasteryState>): ShelfBook[] {
  const levels = [...lib.levels].sort((a, b) => a.upTo - b.upTo);
  return levels
    .map((l) => ({ l, gs: lib.grammar.filter((g) => libraryLevelOf(g.d, lib.levels) === l.label) }))
    .filter((x) => x.gs.length > 0)
    .map(({ l, gs }) => ({ id: `g:${l.label}`, kind: 'grammar' as const, label: l.label, total: gs.length, learned: gs.filter((g) => isLearned(statuses.get(g.id))).length, ids: ordered(gs, statuses) }));
}

const firstOf = (map: Record<string, string> | undefined, order: readonly string[]): { lang: string; text: string } | undefined => {
  if (!map) return undefined;
  const l = order.find((x) => map[x]) ?? Object.keys(map).find((x) => map[x]);
  return l ? { lang: l, text: map[l]! } : undefined;
};

/** A topic's name in the app language order; without a translation the pack's label, with its language (`notesLang`). */
export function topicName(label: string, lib: Pick<PackLibrary, 'domainGloss' | 'notesLang'>, order: readonly string[]): { text: string; lang: string } {
  // the first language of the learner's order that has the name; the label is already in `notesLang`
  for (const l of order) {
    if (l === lib.notesLang) break;
    const g = lib.domainGloss?.[label]?.[l];
    if (g) return { text: g, lang: l };
  }
  return { text: label, lang: lib.notesLang };
}

/** A grammar point's short plain title: its meaning in the app language (never the syllabus notation). */
export function grammarShort(g: LibraryGrammar, lib: Pick<PackLibrary, 'formLang'>, order: readonly string[]): { text: string; lang?: string } {
  const m = firstOf(g.gloss, order);
  if (m) return { text: m.text, lang: m.lang };
  return lib.formLang ? { text: g.form, lang: lib.formLang } : { text: g.form };
}

// ---------------------------------------------------------------- search
export interface ShelfEntry {
  kind: 'word' | 'grammar';
  id: string;
  d: number;
  /** folded lemma / form first (ranking) */
  head: string;
  /** every searchable field, folded and joined */
  key: string;
}

/** A long vowel as typed on a keyboard: "ō" is also written "ou" or "oo" (romanised readings only). */
const typed = (r: string): string[] => (/[āīūēō]/.test(r) ? [r, r.replace(/ā/g, 'aa').replace(/ī/g, 'ii').replace(/ū/g, 'uu').replace(/ē/g, 'ee').replace(/ō/g, 'ou'), r.replace(/ō/g, 'oo')] : [r]);

/**
 * The search index of a library, built once (a few ms for thousands of words). Fields: the target-language form (as
 * stored and as displayed), its reading, the reading romanised when the pack has a romaniser, and every gloss in every
 * language the pack carries (so a German learner can find a word by its English meaning too).
 */
export function buildShelfIndex(lib: Pick<PackLibrary, 'words' | 'grammar'>, display: (s: string) => string = (s) => s, romanise?: (reading: string) => string | undefined): ShelfEntry[] {
  const out: ShelfEntry[] = [];
  for (const w of lib.words) {
    const rom = w.reading ? romanise?.(w.reading) : undefined;
    const fields = [w.lemma, display(w.lemma), w.reading, ...(rom ? typed(rom) : []), ...Object.values(w.gloss)];
    out.push({ kind: 'word', id: w.id, d: w.d, head: foldForSearch(w.lemma), key: fields.filter(Boolean).map((f) => foldForSearch(f!)).join('\n') });
  }
  for (const g of lib.grammar) {
    const fields = [g.form, ...Object.values(g.formGloss ?? {}), g.example, ...Object.values(g.gloss)];
    out.push({ kind: 'grammar', id: g.id, d: g.d, head: foldForSearch(g.form), key: fields.filter(Boolean).map((f) => foldForSearch(f!)).join('\n') });
  }
  return out;
}

/** Every word of the query is in the entry. Prefix hits on the form first, then words before grammar, easiest first. */
export function searchShelf(index: readonly ShelfEntry[], query: string, max = 200): ShelfEntry[] {
  const ws = foldForSearch(query).split(/\s+/).filter(Boolean);
  if (ws.length === 0) return [];
  const hits: [number, ShelfEntry][] = [];
  for (const e of index) {
    if (!ws.every((w) => e.key.includes(w))) continue;
    hits.push([e.head.startsWith(ws[0]!) ? 0 : e.head.includes(ws[0]!) ? 1 : 2, e]);
  }
  hits.sort((a, b) => a[0] - b[0] || (a[1].kind === b[1].kind ? 0 : a[1].kind === 'word' ? -1 : 1) || a[1].d - b[1].d);
  return hits.slice(0, max).map((h) => h[1]);
}

/** The target word's span in its sentence for marking: the stored span when there is one, else the lemma as written. */
export function wordSpan(text: string, lemma: string, json: unknown): [number, number] | undefined {
  const sp = (json as { targetSpan?: unknown } | null)?.targetSpan;
  if (Array.isArray(sp) && typeof sp[0] === 'number' && typeof sp[1] === 'number' && sp[1] <= text.length && sp[0] < sp[1]) return [sp[0], sp[1]];
  const i = text.toLocaleLowerCase().indexOf(lemma.toLocaleLowerCase());
  return i >= 0 ? [i, i + lemma.length] : undefined;
}
