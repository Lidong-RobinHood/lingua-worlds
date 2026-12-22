// UI_SPEC §3.17a Library (ADR-0049 Proposed): the pack's trimmed curriculum reference (grammar points, words,
// can-dos by level) and read-only helpers that join it with the learner's real evidence. No engine behaviour:
// statuses come from the same §8 honest-mastery fold as Progress; nothing here writes or schedules.
import type { ReviewEvent } from '../model/events';
import type { ContentUnitRow } from '../model/rows';
import { masteryFacetsOf, type FacetFlags, type FacetUnit } from '../scheduler/FacetService';
import { foldMastery, unitMastery, type UnitMasteryState } from '../engine/MasteryService';

/** A level band on the shared 0–100 scale: items with difficulty ≤ `upTo` (and above the previous band). */
export interface LibraryLevelBand {
  /** The pack's own level label (curriculum framework code, e.g. a CEFR or exam level). */
  label: string;
  upTo: number;
}

/** A grammar point as the Library shows it (trimmed from the curriculum GrammarItem). */
export interface LibraryGrammar {
  id: string;
  clusterId: string;
  /** TL pattern / point (may contain notes in `notesLang`). */
  form: string;
  /** the title in each app language when `form` carries words of the notes language (learner check S2-3) */
  formGloss?: Record<string, string>;
  /** Short meaning per support language. */
  gloss: Record<string, string>;
  /** Difficulty on the shared scale. */
  d: number;
  /** One short TL example sentence. */
  example?: string;
  /** Example translation per support language (only languages the curriculum has). */
  exampleGloss?: Record<string, string>;
  /** Learner-error note, in `notesLang`. */
  error?: string;
  /** Contrast note, in `notesLang`. */
  contrast?: string;
  /** Forms often confused with this one (source text). */
  confusedWith?: string;
  prereqs: string[];
  /** Register value when not neutral. */
  register?: string;
  /** Curriculum review status (e.g. "ai-drafted"); shown as "unreviewed" unless approved. */
  review?: string;
}

/** A word (trimmed from the curriculum LexiconEntry). */
export interface LibraryWord {
  id: string;
  lemma: string;
  reading?: string;
  pos: string;
  gloss: Record<string, string>;
  /** Topic domain label, in `notesLang`. */
  domain: string;
  /** Frequency band id (builder estimate until S0 ranks exist; LANGUAGE_PACK_SPEC §9.1). */
  band: string;
  d: number;
  register?: string;
  /** Tracked tier (productive facets) vs receptive-only. */
  active: boolean;
  /** Support languages for which this word is a false friend. */
  falseFriendFor?: string[];
  review?: string;
}

export interface LibraryCanDo {
  id: string;
  /** The curriculum's own label. */
  level: string;
  skill: string;
  text: Record<string, string>;
  d: number;
  grammar: string[];
}

/** LANGUAGE_PACK_SPEC §3 `library` (ADR-0049 Proposed): build-time trimmed reference data, loaded lazily. */
export interface PackLibrary {
  /** Language of the curriculum notes (cluster names, domains, error and contrast notes, can-do fallback). */
  notesLang: string;
  levels: LibraryLevelBand[];
  /** `nameGloss`: the section name in each app language (learner check S2-3); `name` is the notesLang source. */
  clusters: { id: string; name: string; nameGloss?: Record<string, string> }[];
  /** set when a grammar entry's `form` is a name in this language (fr/es curriculum), not the target-language pattern */
  formLang?: string;
  bands: { id: string; rankFrom: number; rankTo: number }[];
  /** ADR-0101: topic (word domain) names in the app languages, keyed by the domain label in `notesLang`; absent = the label itself. */
  domainGloss?: Record<string, Record<string, string>>;
  /** ADR-0101: shelf order of the topics (low = everyday things a traveller needs first, 90+ = grammar-like word groups last); absent = 50. */
  domainRank?: Record<string, number>;
  grammar: LibraryGrammar[];
  words: LibraryWord[];
  canDos: LibraryCanDo[];
}

export type LibraryStatus = 'not-in-course' | UnitMasteryState;

/** The level label of a difficulty: the first band (by `upTo`) it does not exceed; above all bands → the last. */
export function libraryLevelOf(d: number, levels: readonly LibraryLevelBand[]): string | undefined {
  const sorted = [...levels].sort((a, b) => a.upTo - b.upTo);
  return (sorted.find((l) => d <= l.upTo) ?? sorted[sorted.length - 1])?.label;
}

/** ADR-0064 level rounds: grammar units or words (lexemes) of one Library level. */
export type LevelPart = 'grammar' | 'words';

/** Units of one Library level (the Library's own rule, `libraryLevelOf`) in one part: words = lexemes, grammar = the rest. */
export function levelUnitIds(rows: readonly Pick<ContentUnitRow, 'id' | 'kind' | 'difficulty'>[], levels: readonly LibraryLevelBand[], label: string, part?: LevelPart): string[] {
  return rows.filter((r) => libraryLevelOf(r.difficulty, levels) === label && (part === undefined || (part === 'words') === (r.kind === 'lexeme'))).map((r) => r.id);
}

/** Search key: NFKC, lower case, Latin combining accents removed (other scripts' marks, e.g. kana voicing, kept). */
export function foldForSearch(s: string): string {
  return s.normalize('NFKC').toLocaleLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').normalize('NFC');
}

/** Every word of the query appears in one of the fields (empty query matches everything). */
export function libraryMatches(query: string, fields: readonly (string | undefined)[]): boolean {
  const words = foldForSearch(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const hay = fields.filter((f): f is string => !!f).map(foldForSearch);
  return words.every((w) => hay.some((h) => h.includes(w)));
}

/**
 * Per course unit, the §8.4 unit state from the learner's events (same fold and pool rule as Progress v1).
 * Units missing from the map are not in the learner's course yet.
 */
export function libraryStatuses(i: { units: readonly FacetUnit[]; events: readonly ReviewEvent[]; dayOf: (ts: number) => string; flags?: FacetFlags; poolStatus?: (unitId: string) => 'learning' | 'ok' }): Map<string, UnitMasteryState> {
  const states = foldMastery(i.events, i.dayOf);
  const out = new Map<string, UnitMasteryState>();
  for (const u of i.units) {
    const facets = masteryFacetsOf(u, i.flags ?? {});
    out.set(u.id, unitMastery(facets, states, u.id, { poolShort: i.poolStatus?.(u.id) === 'learning' }).state);
  }
  return out;
}

export function statusOf(id: string, statuses: ReadonlyMap<string, UnitMasteryState>): LibraryStatus {
  return statuses.get(id) ?? 'not-in-course';
}

export interface LevelCount {
  total: number;
  inCourse: number;
  learning: number;
  mastered: number;
  needsRefresh: number;
}

/** Counts per level label (every band present, zeros included). */
export function levelCounts(entries: readonly { id: string; d: number }[], levels: readonly LibraryLevelBand[], statuses: ReadonlyMap<string, UnitMasteryState>): Record<string, LevelCount> {
  const out: Record<string, LevelCount> = {};
  for (const l of levels) out[l.label] = { total: 0, inCourse: 0, learning: 0, mastered: 0, needsRefresh: 0 };
  for (const e of entries) {
    const label = libraryLevelOf(e.d, levels);
    const c = label !== undefined ? out[label] : undefined;
    if (!c) continue;
    c.total++;
    const s = statuses.get(e.id);
    if (s === undefined) continue;
    c.inCourse++;
    if (s === 'learning') c.learning++;
    else if (s === 'mastered') c.mastered++;
    else if (s === 'needs-refresh') c.needsRefresh++;
  }
  return out;
}

/** Items that list `id` as a prerequisite, easiest first ("used in"). */
export function usedIn(id: string, grammar: readonly LibraryGrammar[]): LibraryGrammar[] {
  return grammar.filter((g) => g.prereqs.includes(id)).sort((a, b) => a.d - b.d || (a.id < b.id ? -1 : 1));
}
