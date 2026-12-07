// ADR-0059 task cues: the plain words a session card uses to say what to do, in the app language only.
// - the "Show the pattern" hint of the fill-the-gap ladder: the unit's pattern (target language) + its plain meaning;
// - the notice step's instruction: "Tap the words that mean '…'" (or "… that show: …" for form-type points).
// Source order: the pack's task cues (content/seed/cues.json, LANGUAGE_PACK_SPEC §3 `cues`) in the app language → the
// unit gloss in the app language, cleaned of meta notes → the same in any language (labelled by `lang`).

/** One grammar unit's cue: a short pattern in the target language and a plain meaning per support language. */
export interface PackTaskCue {
  p: string;
  m: Record<string, string>;
}

/**
 * The pack's task cues. `kind` says how a meaning reads in an instruction: 'means' — a translation-like meaning
 * ("just when (unluckily)"); 'shows' — what the form does ("a pronoun for 'him, her, them'").
 */
export interface PackTaskCues {
  kind: 'means' | 'shows';
  items: Record<string, PackTaskCue>;
}

export interface TaskCue {
  /** the pattern in the target language (grammar units with a pack cue only) */
  pattern?: string;
  meaning: string;
  /** language of `meaning` (the app language unless the data has no text in it) */
  meaningLang: string;
  kind: 'means' | 'shows';
}

/**
 * A gloss as plain words: the first alternative, without bracketed notes, placeholders (X, Y, A, B standing alone)
 * or leading/trailing ellipses — "ausgerechnet X (Pech/Vertrauen)" → "ausgerechnet".
 */
export function plainGloss(gloss: string): string {
  const first = gloss.split(/[;；]/)[0] ?? '';
  return first
    .replace(/\s*[(（][^)）]*[)）]/gu, '')
    .replace(/(^|\s)[XYAB](?=\s|$|[,，.])/gu, '$1')
    .replace(/^[\s~〜…·.,，]+|[\s~〜…·.,，]+$/gu, '')
    .replace(/\s{2,}/gu, ' ')
    .trim();
}

/** The cue of a unit in the given help languages (the app language first); undefined when nothing has text. */
export function taskCueFor(i: { unitId: string; glosses?: Readonly<Record<string, string>> | undefined; cues?: PackTaskCues | undefined; langs: readonly string[] }): TaskCue | undefined {
  const cue = i.cues?.items[i.unitId];
  const kind = cue ? (i.cues?.kind ?? 'means') : 'means';
  const pattern = cue?.p ? { pattern: cue.p } : {};
  const glosses = i.glosses ?? {};
  for (const l of i.langs) {
    if (cue?.m[l]) return { ...pattern, meaning: cue.m[l]!, meaningLang: l, kind };
    const g = glosses[l] ? plainGloss(glosses[l]!) : '';
    if (g) return { ...pattern, meaning: g, meaningLang: l, kind };
  }
  const anyCue = cue ? Object.entries(cue.m).find(([, v]) => !!v) : undefined;
  if (anyCue) return { ...pattern, meaning: anyCue[1], meaningLang: anyCue[0], kind };
  for (const [l, v] of Object.entries(glosses)) {
    const g = v ? plainGloss(v) : '';
    if (g) return { ...pattern, meaning: g, meaningLang: l, kind };
  }
  return undefined;
}
