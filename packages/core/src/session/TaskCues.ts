// ADR-0059 task cues: the plain words a session card uses to say what to do, in the app language only.
// - the "Show the pattern" hint of the fill-the-gap ladder: the unit's pattern (target language) + its plain meaning;
// - the notice step's instruction: "Tap the words that mean '…'" (or "… that show: …" for form-type points).
// Source order: the pack's task cues (content/seed/cues.json, LANGUAGE_PACK_SPEC §3 `cues`) in the app language → the
// unit gloss in the app language, cleaned of meta notes → the same in any language (labelled by `lang`).

/** One grammar unit's cue: a short pattern in the target language and a plain meaning per support language. */
export interface PackTaskCue {
  p: string;
  m: Record<string, string>;
  /**
   * Learner check S2-4: a unit that teaches several forms ("~わけがない / ~はずがない") lists each with the `keys` that
   * find it in a context's answer (the first key is the form's own spelling in a swap) and, if it differs, its own
   * meaning `m`. The first entry is the main pattern `p`.
   */
  forms?: { p: string; keys: string[]; m?: Record<string, string> }[];
  /** the unit treats its forms as interchangeable in the same slot: the checker accepts either (pack data, ADR-0059) */
  same?: true;
  /**
   * ADR-0092: the meaning describes the grammar ("i-adjective, describes a noun") rather than saying what the words
   * mean; the notice step then asks to find the pattern (`kind: 'find'`) instead of quoting the description.
   */
  find?: true;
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
  /** 'find' (ADR-0092): the meaning is a grammar description — instructions name the pattern instead */
  kind: 'means' | 'shows' | 'find';
}

/** ADR-0092: the pattern as a "Find: …" target — bracketed notes written in Latin letters ("(adj.)") are dropped. */
export function findPattern(pattern: string): string {
  return pattern.replace(/\s*\([A-Za-z][A-Za-z.\s/-]*\)/g, '').trim() || pattern.trim();
}

/**
 * ADR-0092 (Fable pass 2, leftover 14): a grammar form written as notation — a standalone capital placeholder (N1, A-,
 * V, X) or a "+" between parts — reads as a formula, not as a headline for a beginner.
 */
export function isNotation(form: string): boolean {
  return /(?<![A-Za-z])[A-Z](?![A-Za-z])/.test(form) || form.includes('+');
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

/** The form of a multi-form cue whose key occurs in `answer` (the longest matching key wins); undefined when none. */
export function cueForm(cue: PackTaskCue | undefined, answer: string | undefined): { p: string; keys: string[]; m?: Record<string, string> } | undefined {
  return bestKey(cue, answer)?.form;
}

function bestKey(cue: PackTaskCue | undefined, answer: string | undefined): { form: NonNullable<PackTaskCue['forms']>[number]; key: string } | undefined {
  if (!cue?.forms || !answer) return undefined;
  let best: { form: NonNullable<PackTaskCue['forms']>[number]; key: string } | undefined;
  for (const form of cue.forms) for (const key of form.keys) if (key && answer.includes(key) && (!best || key.length > best.key.length)) best = { form, key };
  return best;
}

/** The expected answers plus, for interchangeable forms (`same`), each answer with the other forms in the same slot. */
export function equivalentAnswers(expected: readonly string[], cue: PackTaskCue | undefined): string[] {
  const out = [...expected];
  if (!cue?.same || !cue.forms) return out;
  for (const e of expected) {
    const hit = bestKey(cue, e);
    if (!hit) continue;
    // the slot is the form's first key when the answer has it (a polite form found by its longer key keeps its
    // ending: "はずがありません" → "わけがありません"), else the key that found the form
    const first = hit.form.keys[0];
    const slot = first && e.includes(first) ? first : hit.key;
    for (const other of cue.forms) {
      const k = other.keys[0];
      if (other === hit.form || !k || k === slot) continue;
      const alt = e.split(slot).join(k);
      if (!out.includes(alt)) out.push(alt);
    }
  }
  return out;
}

/** The cue of a unit in the given help languages (the app language first); undefined when nothing has text.
 * `answer`: the context's expected answer — a multi-form unit then names the form that answer uses (S2-4). */
export function taskCueFor(i: { unitId: string; glosses?: Readonly<Record<string, string>> | undefined; cues?: PackTaskCues | undefined; langs: readonly string[]; answer?: string | undefined }): TaskCue | undefined {
  const base = i.cues?.items[i.unitId];
  const form = cueForm(base, i.answer);
  const cue = base && form ? { ...base, p: form.p, m: { ...base.m, ...(form.m ?? {}) } } : base;
  const kind = cue?.find && cue.p ? 'find' : cue ? (i.cues?.kind ?? 'means') : 'means';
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
