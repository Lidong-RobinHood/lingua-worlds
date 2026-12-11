// ADR-0052 (Proposed): tap-lookup and reading aids for any TL text of the active pack (reader, story lines, lesson
// sentences). Generic: segments come from the pack's build-time tokens or its segmenter, ruby spans from its
// `readingAids`, the sheet's language facts from its `details` — nothing here knows a language (golden rule 1).
// Data loads only when needed: tokens (and, for packs with reading aids, what the smart mode needs) with the screen;
// the glossary and the detail rules with the screen in the reader (`eager`), else with the first tap.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { aidShown, foldOf, lookupAt, readerSegmentsOf, resolveAidMode, romaniseLine, wordSheet } from '@lw/core';
import type { GlossaryIndex, Lexicon, PreToken, ReaderText, ReadingAnnotation, Romaniser, WordDetailProvider, WordSegment, WordSheet } from '@lw/core';
import { useProfile } from '../../state/profile';
import { useServices, type PackEntry } from '../../state/services';
import { placeLevelOf } from '../journey/usePlaceLevel';

/** The sentence a word was tapped in (what the sheet may play, translate and keep with a capture). */
export interface TapSource {
  id: string;
  text: string;
  gloss: Record<string, string>;
  audio?: { clipHash: string; durMs: number };
  /** Where a capture came from. */
  origin: 'reader' | 'session';
}

export interface OpenWord {
  sheet: WordSheet;
  source: TapSource;
  /** Segment index and hit range in the text the segments belong to. */
  k: number;
  start: number;
  end: number;
  /** A recall is still open: no sentence translation and no example (they could give the answer away). */
  guarded: boolean;
  /** ADR-0052 addendum 2: the tap words of the sentence the word was tapped in (for its romanisation in the sheet). */
  line: readonly WordSegment[];
}

interface OpenOpts {
  blocked?: readonly [number, number];
  guarded?: boolean;
}

export interface WordLookup {
  ready: boolean;
  /** The pack's reading-aid modes and the learner's current one (undefined when the pack has no reading aids). */
  modes: readonly string[];
  mode: string | undefined;
  setMode(mode: string): void;
  segments(text: Pick<ReaderText, 'id' | 'text' | 'sentences'>): WordSegment[];
  /** Ruby spans for a word under the current mode (smart: only for words the learner does not know yet). */
  aid(seg: WordSegment): ReadingAnnotation[] | undefined;
  /** Looks the word up and opens the sheet; false when the hit would touch the `blocked` span (a recall target). */
  open(text: string, segs: readonly WordSegment[], k: number, source: TapSource, opts?: OpenOpts): boolean;
  current: OpenWord | undefined;
  close(): void;
  /**
   * ADR-0052 addendum 4: with "Show romaji"-type setting on (and a pack romanisation), the words in Latin letters for a
   * line under the text; undefined when off, not loaded, not romanisable, or when a word touches `blocked`.
   */
  roman(segs: readonly WordSegment[], blocked?: readonly [number, number]): string | undefined;
  /** BCP-47 tag of the romanised line (from the pack). */
  romanLang: string | undefined;
}

type Base = { lx: Lexicon; tokens?: Record<string, PreToken[]>; known?: (seg: WordSegment) => boolean };
type Full = { gx?: GlossaryIndex; details?: WordDetailProvider };

export function useWordLookup(entry: PackEntry | undefined, eager = false): WordLookup {
  const s = useServices();
  const { profile, langs } = useProfile();
  const pack = entry?.pack;
  const [base, setBase] = useState<Base | undefined>();
  const [full, setFull] = useState<Full | undefined>();
  const [wantFull, setWantFull] = useState(eager);
  const [pending, setPending] = useState<{ text: string; segs: readonly WordSegment[]; k: number; source: TapSource; opts?: OpenOpts } | undefined>();
  const [current, setCurrent] = useState<OpenWord | undefined>();
  /** romaniser + glossary (part of speech, for particles), loaded only when the learner turned the setting on */
  const [romaniser, setRomaniser] = useState<{ r: Romaniser; gx?: GlossaryIndex } | undefined>();
  const stored = langs.find((l) => l.lang === pack?.manifest.lang)?.furigana;
  const [picked, setPicked] = useState<string | undefined>();
  // ADR-0073: a pack with a level-dependent default needs the learner's level (only while nothing was picked)
  const chosen = picked ?? stored;
  const needLevel = !!pack?.readingAids?.levelDefault && !(chosen !== undefined && pack.readingAids.modes.includes(chosen));
  const [level, setLevel] = useState<{ lang: string; level?: number } | undefined>();
  useEffect(() => {
    if (!needLevel || !pack || !profile) return;
    let live = true;
    const lang = pack.manifest.lang;
    placeLevelOf(s, profile.id, lang).then(
      (l) => live && setLevel({ lang, ...(l !== undefined ? { level: l } : {}) }),
      () => live && setLevel({ lang }),
    );
    return () => {
      live = false;
    };
  }, [s, needLevel, pack, profile]);
  const myLevel = level?.lang === pack?.manifest.lang ? level?.level : undefined;
  const mode = resolveAidMode(pack?.readingAids, picked ?? stored, myLevel);

  useEffect(() => {
    if (!pack) return;
    let live = true;
    setBase(undefined);
    void (async () => {
      const [lx, tokens, known] = await Promise.all([s.reader.lexicon(pack), s.reader.tokens(pack), pack.readingAids && profile ? s.reader.knownWords(profile.id, pack) : undefined]);
      if (live) setBase({ lx, ...(tokens ? { tokens } : {}), ...(known ? { known } : {}) });
    })();
    return () => {
      live = false;
    };
  }, [s, pack, profile]);
  useEffect(() => {
    setRomaniser(undefined);
    if (!pack?.romanisation || !profile) return;
    let live = true;
    void s.repos.core.getSetting<boolean>(profile.id, 'showRomanised').then(async (on) => {
      if (!on || !live) return;
      const [r, gx] = await Promise.all([s.reader.romaniser(pack), s.reader.glossary(pack)]);
      if (live && r) setRomaniser({ r, ...(gx ? { gx } : {}) });
    });
    return () => {
      live = false;
    };
  }, [s, pack, profile]);
  useEffect(() => {
    if (!pack || !wantFull) return;
    let live = true;
    setFull(undefined);
    void Promise.all([s.reader.glossary(pack), s.reader.details(pack)]).then(([gx, details]) => live && setFull({ ...(gx ? { gx } : {}), ...(details ? { details } : {}) }));
    return () => {
      live = false;
    };
  }, [s, pack, wantFull]);

  const lookupOpts = useCallback(
    (gx?: GlossaryIndex) => (pack ? { fold: foldOf(pack), ...(pack.text.lemmaCandidates ? { lemmaCandidates: pack.text.lemmaCandidates } : {}), ...(gx ? { glossary: gx } : {}), ...(pack.dictionary ? { dictionary: pack.dictionary } : {}) } : undefined),
    [pack],
  );
  // a tap that came before the glossary was there opens as soon as it is
  useEffect(() => {
    const o = lookupOpts(full?.gx);
    if (!pending || !pack || !base || !full || !o) return;
    const { text, segs, k, source, opts } = pending;
    const hit = lookupAt(text, segs, k, base.lx, o);
    setPending(undefined);
    const at = text.indexOf(source.text);
    const line = at < 0 ? segs : segs.filter((x) => x.start >= at && x.end <= at + source.text.length);
    setCurrent({ sheet: wordSheet(hit, segs[k]!, pack, full.gx, full.details), source, k, start: hit.start, end: hit.end, guarded: opts?.guarded === true, line });
  }, [pending, pack, base, full, lookupOpts]);

  const setMode = useCallback(
    (m: string) => {
      setPicked(m);
      if (profile && pack) void s.reader.setAidMode(profile.id, pack.manifest.lang, m);
    },
    [s, profile, pack],
  );
  const close = useCallback(() => setCurrent(undefined), []);

  return useMemo<WordLookup>(() => {
    const aids = pack?.readingAids;
    return {
      ready: !!base,
      modes: aids?.modes ?? [],
      mode,
      setMode,
      segments: (text) => (pack ? readerSegmentsOf(pack, text, base?.tokens) : []),
      aid: (seg) => (aids && base && aidShown(mode, base.known?.(seg) ?? false) ? aids.annotate(seg) : undefined),
      open(text, segs, k, source, opts) {
        const o = lookupOpts();
        if (!pack || !base || !segs[k] || !o) return false;
        // the hit range depends on the pack units only (a glossary hit is the tapped word itself)
        const range = lookupAt(text, segs, k, base.lx, o);
        const b = opts?.blocked;
        if (b && range.start < b[1] && range.end > b[0]) return false;
        setPending({ text, segs, k, source, ...(opts ? { opts } : {}) });
        setWantFull(true);
        return true;
      },
      current,
      close,
      roman: (segs, blocked) => (romaniser ? romaniseLine(segs, romaniser.r, (x) => romaniser.gx?.find([x.text, x.lemma], x.reading)[0]?.p?.split(' ')[0], blocked) : undefined),
      romanLang: pack?.romanisation?.bcp47,
    };
  }, [pack, base, mode, setMode, lookupOpts, current, close, romaniser]);
}
