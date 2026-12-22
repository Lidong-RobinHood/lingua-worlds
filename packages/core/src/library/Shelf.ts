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

/**
 * One book per word topic. Order: topics with words the learner already met first, then everyday topics a traveller
 * needs (the pack's `domainRank`), grammar-like word groups last; ties by median difficulty, then name.
 */
export function wordBooks(lib: Pick<PackLibrary, 'words' | 'domainRank'>, statuses: ReadonlyMap<string, UnitMasteryState>): ShelfBook[] {
  const by = new Map<string, LibraryWord[]>();
  for (const w of lib.words) {
    const a = by.get(w.domain);
    if (a) a.push(w);
    else by.set(w.domain, [w]);
  }
  const med = (xs: LibraryWord[]) => [...xs].map((x) => x.d).sort((a, b) => a - b)[xs.length >> 1] ?? 0;
  return [...by]
    .map(([label, ws]) => ({ label, ws, m: med(ws), met: ws.some((w) => isLearned(statuses.get(w.id))) ? 0 : 1, r: lib.domainRank?.[label] ?? 50 }))
    .sort((a, b) => a.met - b.met || a.r - b.r || a.m - b.m || (a.label < b.label ? -1 : 1))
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

/** A topic's short name in the first language of the learner's order that has one; else the pack's label (in `notesLang`). */
export function topicName(label: string, lib: Pick<PackLibrary, 'domainGloss' | 'notesLang'>, order: readonly string[]): { text: string; lang: string } {
  for (const l of order) {
    const g = lib.domainGloss?.[label]?.[l];
    if (g) return { text: g, lang: l };
  }
  return { text: label, lang: lib.notesLang };
}

const PLACEHOLDER = /(?<![A-Za-z])(?:N\d?|V|A|Adj|Adv|X|Y|S)(?:-(?=[\u3040-\u30ff])|-[a-z]+(?![A-Za-z]))?(?![A-Za-z])|(?<=\+\s)(?:inf|infinitive|verb|noun|adj|adjective|time|number|participle|subj|subjunctive|pronouns?)(?![A-Za-z])|(?<![A-Za-z])(?:inf|infinitive|verb|noun|adj|time)(?=\s\+)/g;
const ENGLISH = /\b(?:and|of|with|for|the|to|or|in|without|after|before|that|from|only)\b/i;
const items = (x: string, n = 2) => x.split(/,\s*/).slice(0, n).join(', ');
const CJK = /[\u3040-\u30ff\u4e00-\u9fff]/;

/**
 * What a grammar chip shows: the form itself in the target language, the syllabus notation cleaned up (a placeholder such as
 * N1, V-te, X becomes 〜 in a form written with kana or kanji and … otherwise; "~" is written 〜), a long list cut to its first
 * alternative and a long English description replaced by the target-language examples inside it. Its plain meaning is
 * shown on tap, never in the chip.
 */
export function grammarChip(form: string, example?: string): string {
  let s = form.trim();
  const par = /\(([^()]*)\)/.exec(s);
  const outside = s.replace(/\([^()]*\)/g, '').replace(/\s+/g, ' ').trim();
  // a form written in a script without spaces is already the target-language form; for the rest a part of the form whose
  // words occur in the grammar point's own example sentence is target-language text (the rest is the curriculum's description)
  const known = example && !CJK.test(form) ? new Set(example.toLocaleLowerCase().match(/\p{L}{2,}/gu)) : undefined;
  const inExample = (x: string) => !!known && (x.toLocaleLowerCase().match(/\p{L}{2,}/gu) ?? []).some((w) => known.has(w));
  const parts = [...outside.split(/[;:]|,\s|\s→\s/), ...(par?.[1] ?? '').split(/[;,]\s?/)].map((x) => x.trim()).filter((x) => x && x.length <= 34);
  const own = parts.find(inExample);
  const colon = outside.indexOf(':');
  const head = colon > 0 ? outside.slice(0, colon).trim() : '';
  if (own) s = own;
  else if (colon > 0) s = ENGLISH.test(head) ? items(outside.slice(colon + 1).trim()) : head;
  else if (par && ENGLISH.test(outside) && par[1]) s = items(par[1]);
  else s = (outside || s).split(/,\s/)[0]!;
  s = s.split(/\s\/\s|;\s?/)[0]!.trim();
  const mark = CJK.test(s) ? '〜' : '…';
  s = s.replace(/~/g, '〜').replace(PLACEHOLDER, mark);
  s = s.replace(new RegExp(`${mark}(?:\\s*[+/・]?\\s*${mark})+`, 'g'), mark).replace(/\s+\+\s*$/, '').replace(/\s+/g, ' ').trim();
  return s.length > 34 ? `${s.slice(0, 33).replace(/[\s,+]+\S*$/, '')}…` : s;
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
