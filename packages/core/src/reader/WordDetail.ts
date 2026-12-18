// ADR-0052 (Proposed): the word detail sheet's view model and the reading-aid policy (UI_SPEC §3.5; LANGUAGE_PACK_SPEC
// §3.2 deinflection, §3.7 reading aids). Generic: glosses come from the lookup (pack units, pack glossary, licensed
// dictionary), every language fact (part-of-speech label, gender, inflection notes, ruby spans, which characters to
// break down) from the pack's `details` / `readingAids` capabilities. Nothing is invented here.
import { COVERAGE_KNOWN_R } from '../config/defaults';
import type { LanguagePack, ReadingAids, ReadingAnnotation, WordDetailProvider, WordPartNote, WordSegment } from '../ports/pack';
import type { GlossaryIndex } from './Glossary';
import type { Lexicon, LookupHit } from './Lookup';
import { levelIndex, levelSpan } from './levels';

type Level = { label: string; d0: number };

/** Whether a word's reading aid is drawn: `always`, `auto-known` (only for words not known yet), anything else hides. */
export function aidShown(mode: string | undefined, known: boolean): boolean {
  return mode === 'always' || (mode === 'auto-known' && !known);
}

/** The stored per-language mode when the pack offers it, else the pack's default; undefined without reading aids. */
export function resolveAidMode(aids: Pick<ReadingAids, 'modes' | 'defaultMode' | 'levelDefault'> | undefined, stored: string | undefined, level?: number): string | undefined {
  if (!aids || aids.modes.length === 0) return undefined;
  if (stored !== undefined && aids.modes.includes(stored)) return stored;
  const ld = aids.levelDefault;
  if (ld && aids.modes.includes(ld.mode) && (level === undefined || level < ld.below)) return ld.mode;
  return aids.defaultMode;
}

/** The pack level a difficulty falls in (last level starting at or below it), or the text level label of the entry. */
export function levelLabelFor(e: { d?: number; l?: string }, levels: readonly Level[]): string | undefined {
  if (typeof e.d === 'number' && levels.length) return levels.reduce((best, l) => (l.d0 <= e.d! ? l : best), levels[0]!).label;
  return e.l;
}

export interface KnownDeps {
  lexicon: Lexicon;
  fold(s: string): string;
  lemmaCandidates?(surface: string): string[];
  glossary?: GlossaryIndex;
  levels: readonly Level[];
  /** The learner's self-rated level label (pack levels); undefined = no level prior. */
  selfRated?: string;
  /** Evidence (or the unit level prior) says the learner knows this unit for reading. */
  unitKnown(unitId: string): boolean;
}

/**
 * Smart reading aids: is this tap word known to the learner? A pack unit follows the learner evidence; a glossary word
 * counts as known only when it lies below the learner's self-rated level (difficulty below that level's start, or a
 * text level entirely below it). Anything else is not assumed known, so its aid stays visible.
 */
export function segmentKnown(seg: WordSegment, d: KnownDeps): boolean {
  const k = (s: string) => d.fold(s).replace(/\s+/g, ' ').trim();
  const keys = [seg.text, ...(seg.lemma ? [seg.lemma] : []), ...(d.lemmaCandidates?.(seg.text) ?? [])];
  for (const key of keys) {
    const units = d.lexicon.byHead.get(k(key));
    if (units?.length) return units.some((u) => d.unitKnown(u.unitId));
  }
  const learner = levelIndex(d.selfRated, d.levels);
  if (learner === undefined) return false;
  const e = d.glossary?.find([seg.text, seg.lemma], seg.reading)[0];
  if (!e) return false;
  if (typeof e.d === 'number') return e.d < d.levels[learner]!.d0;
  const span = levelSpan(e.l, d.levels);
  return span !== undefined && span[1] < learner;
}

export interface WordSense {
  headword: string;
  reading?: string;
  ipa?: string;
  glosses: Record<string, string>;
  from: 'unit' | 'glossary' | 'dictionary';
  /** Pack unit behind the sense (status, capture). */
  unitId?: string;
  lemmaKey?: string;
  pos?: Record<string, string>;
  /** The pack's part-of-speech code(s) of the sense (e.g. for a pack romaniser's particle rule). */
  posCode?: string;
  level?: string;
  /** ADR-0052 addendum 2: `glosses` are AI-drafted (glossary `drafted`; shown with that label). */
  drafted?: boolean;
  /** Licensed dictionary senses per support language (they replace `glosses` for these languages); `pos` only where
   * the part of speech changes from the sense before. */
  dict?: Record<string, { text: string; pos?: Record<string, string> }[]>;
  /** The dictionary marks the word as common. */
  common?: boolean;
}

export interface WordSheet {
  surface: string;
  /** Dictionary form (first sense), or the surface when nothing was found. */
  headword: string;
  /** Reading of the dictionary form. */
  reading?: string;
  /** The tapped form differs from the dictionary form. */
  inflected: boolean;
  /** A guess from the word's ending: the possible dictionary form (the headword stays the tapped form). */
  base?: string;
  via: LookupHit['via'];
  guessed: boolean;
  /** At least one shown gloss is AI-drafted glossary data (label it). */
  drafted: boolean;
  senses: WordSense[];
  facts: Record<string, string>[];
  parts?: WordPartNote[];
  chars: string[];
  /** Ruby spans over the surface / the headword (offsets into each), when the pack has reading aids and data. */
  surfaceRuby?: ReadingAnnotation[];
  headRuby?: ReadingAnnotation[];
  exampleIds: string[];
  /** Credit line of the licensed dictionary when a sense carries its data. */
  credit?: string;
}

/** Part-of-speech label of space-separated pack codes: each code through the pack's `details`, joined per language. */
function posLabel(codes: string, details: WordDetailProvider | undefined, q: { surface: string; headword: string }): Record<string, string> | undefined {
  const labels = codes
    .split(' ')
    .filter(Boolean)
    .map((pos) => details?.describe({ ...q, pos }).pos)
    .filter((x): x is Record<string, string> => !!x);
  if (!labels.length) return undefined;
  const out: Record<string, string> = {};
  for (const l of new Set(labels.flatMap((x) => Object.keys(x)))) out[l] = labels.map((x) => x[l] ?? x.en ?? Object.values(x)[0]).join(', ');
  return out;
}

/** The sheet for a tapped word: the lookup result joined with the pack's (loaded) details for the first sense. */
export function wordSheet(hit: LookupHit, seg: Pick<WordSegment, 'text' | 'lemma' | 'reading' | 'surfaceReading' | 'parts'>, pack: Pick<LanguagePack, 'manifest' | 'readingAids'>, glossary?: GlossaryIndex, details?: WordDetailProvider): WordSheet {
  const levels = pack.manifest.levels ?? [];
  const describe = (headword: string, reading: string | undefined, pos: string | undefined, withParts: boolean) =>
    details?.describe({ surface: hit.surface, headword, ...(reading ? { reading } : {}), ...(pos ? { pos } : {}), ...(withParts && seg.parts ? { parts: seg.parts } : {}) });
  const senses: WordSense[] = [];
  const raw: { headword: string; reading?: string; pos?: string }[] = [];
  for (const e of hit.entries) {
    const level = levelLabelFor({ ...(e.difficulty !== undefined ? { d: e.difficulty } : {}) }, levels);
    raw.push({ headword: e.headword, ...(e.reading ? { reading: e.reading } : {}), ...(e.pos ? { pos: e.pos } : {}) });
    senses.push({ headword: e.headword, ...(e.reading ? { reading: e.reading } : {}), ...(e.ipa ? { ipa: e.ipa } : {}), glosses: e.glosses, from: 'unit', unitId: e.unitId, lemmaKey: e.lemmaKey, ...(level ? { level } : {}) });
  }
  if (hit.via === 'glossary')
    for (const g of hit.gloss ?? []) {
      const level = levelLabelFor(g, levels);
      raw.push({ headword: g.h, ...(g.r ? { reading: g.r } : {}), ...(g.p ? { pos: g.p } : {}) });
      const dict = g.s
        ? Object.fromEntries(
            Object.entries(g.s).map(([l, list]) => [
              l,
              list.map(([text, codes]) => {
                const pos = codes ? posLabel(codes, details, { surface: hit.surface, headword: g.h }) : undefined;
                return { text, ...(pos ? { pos } : {}) };
              }),
            ]),
          )
        : undefined;
      senses.push({
        headword: g.h,
        ...(g.r ? { reading: g.r } : {}),
        glosses: g.g,
        from: 'glossary',
        ...(level ? { level } : {}),
        drafted: g.src === 'drafted' && Object.keys(g.g).length > 0,
        ...(dict ? { dict } : {}),
        ...(g.c ? { common: true } : {}),
      });
    }
  if (hit.via === 'dictionary')
    for (const d of hit.dict ?? []) {
      raw.push({ headword: d.headword, ...(d.reading ? { reading: d.reading } : {}) });
      senses.push({ headword: d.headword, ...(d.reading ? { reading: d.reading } : {}), glosses: Object.fromEntries(Object.entries(d.senses).map(([l, v]) => [l, v.join('; ')])), from: 'dictionary' });
    }
  const guessed = hit.guessed === true;
  // a multi-word unit match (the hit is wider than the tapped word) is its own headword; a guess keeps the surface
  const first = raw[0];
  const sameWord = hit.surface === seg.text;
  // nothing found: the build-time token still knows the dictionary form (ADR-0052 addendum; never the surface as its own stem)
  const tokenLemma = !first && sameWord ? seg.lemma : undefined;
  const headword = first && !guessed ? first.headword : (tokenLemma ?? hit.surface);
  const reading = (first && !guessed ? first.reading : undefined) ?? (sameWord ? seg.reading : undefined);
  let facts: Record<string, string>[] = [];
  let parts: WordPartNote[] | undefined;
  let chars: string[] = [];
  raw.forEach((r, i) => {
    const d = describe(r.headword, r.reading, r.pos, i === 0 && sameWord && !guessed);
    if (!d) return;
    if (d.pos) senses[i]!.pos = d.pos;
    if (r.pos) senses[i]!.posCode = r.pos;
    if (i === 0 && !guessed) {
      facts = d.facts ?? [];
      parts = d.parts?.length ? d.parts : undefined;
      chars = d.chars ?? [];
    }
  });
  if (!first || guessed) {
    const d = describe(headword, seg.reading, undefined, sameWord);
    parts = d?.parts?.length ? d.parts : undefined;
    chars = d?.chars ?? [];
    // a guess: what the pack's rules say about the tapped form as a form of the possible base
    if (first && raw[0]) facts = describe(raw[0].headword, raw[0].reading, raw[0].pos, false)?.facts ?? [];
  }
  const aids = pack.readingAids;
  const surfaceRuby = aids && sameWord ? aids.annotate(seg) : undefined;
  const headRuby = aids && reading && headword !== hit.surface ? aids.annotate({ text: headword, reading }) : undefined;
  const fold = (s: string) => s.normalize('NFC').toLocaleLowerCase(pack.manifest.bcp47);
  const exampleIds = hit.via === 'glossary' && !guessed && glossary && hit.gloss?.[0] ? glossary.examples(hit.gloss[0]) : [];
  return {
    surface: hit.surface,
    headword,
    ...(reading ? { reading } : {}),
    inflected: fold(headword) !== fold(hit.surface),
    ...(guessed && first ? { base: first.headword } : {}),
    via: hit.via,
    guessed,
    drafted: senses.some((x) => x.drafted),
    senses,
    facts,
    ...(parts ? { parts } : {}),
    chars,
    ...(surfaceRuby?.length ? { surfaceRuby } : {}),
    ...(headRuby?.length ? { headRuby } : {}),
    exampleIds,
    ...(glossary?.credit && senses.some((x) => x.dict) ? { credit: glossary.credit } : {}),
  };
}

export type WordStatus = 'new' | 'basic' | 'learning' | 'known';

/**
 * ADR-0052 addendum: a word without any evidence is shown as "basic" instead of "new" when it lies below the
 * learner's self-rated level — its level label (pack levels or a text level range) ends below that level, or the pack
 * lists it as closed class (particles, articles) and the learner is past the first level. A display hint only: it is
 * never evidence and never counts as known (ADR-0042 item 5).
 */
export function wordBelowLevel(a: { level?: string | undefined; closed?: boolean; levels: readonly Level[]; selfRated?: string | undefined }): boolean {
  const learner = levelIndex(a.selfRated, a.levels);
  if (learner === undefined) return false;
  if (a.closed) return learner > 0;
  const span = levelSpan(a.level, a.levels);
  return span !== undefined && span[1] < learner;
}

/** Status line of the sheet, from evidence only: reading-card R or learner-model K at the known threshold → known;
 * any card, K cell or a kept capture → learning; else new. Never a self-declared "known" (ADR-0042 item 5). */
export function wordStatus(a: { r: number | undefined; k: number | undefined; captured: boolean }): WordStatus {
  if ((a.r ?? a.k ?? 0) >= COVERAGE_KNOWN_R) return 'known';
  return a.r !== undefined || a.k !== undefined || a.captured ? 'learning' : 'new';
}
