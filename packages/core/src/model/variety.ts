// ADR-0078: regional varieties of one pack (e.g. two national standards in one shared course). Pure helpers; the data
// (tags, labels, voice fallbacks) lives in the pack manifest. An item names its variety, else its place does, else the
// pack default applies.

export interface PackVariety {
  id: string;
  /** BCP-47 tag for `lang` attributes and voices. */
  bcp47: string;
  /** Name in each app language ("Latin America"). */
  label: Record<string, string>;
  /** Device voices to try when no voice has the exact tag. */
  ttsFallback?: string[];
}

/** "The other variety says it like this" (shown next to a sentence or word). */
export interface VarietyNote {
  variety: string;
  /** The form in that variety (target language). */
  text: string;
  /** Short explanation in app languages, when the form alone is not enough. */
  gloss?: Record<string, string>;
}

export interface VarietyManifest {
  bcp47: string;
  varieties?: readonly PackVariety[];
  defaultVariety?: string;
}

export function varietyOf(m: VarietyManifest, item?: { variety?: string | undefined }, place?: { variety?: string | undefined }): PackVariety | undefined {
  const vs = m.varieties;
  if (!vs?.length) return undefined;
  const find = (id: string | undefined) => (id ? vs.find((v) => v.id === id) : undefined);
  return find(item?.variety) ?? find(place?.variety) ?? find(m.defaultVariety) ?? vs[0];
}

/** Voice tags to try in order: the variety's, its fallbacks, then the pack's own. */
export function ttsLangsOf(m: VarietyManifest, v: PackVariety | undefined): string[] {
  return [...new Set([...(v ? [v.bcp47, ...(v.ttsFallback ?? [])] : []), m.bcp47])];
}

/** TTS options and `lang` attribute for an item: its variety's tag with fallbacks, else the pack tag. */
export function voiceOf(m: VarietyManifest, item?: { variety?: string | undefined }, place?: { variety?: string | undefined }): { lang: string; langFallbacks?: string[] } {
  const [lang = m.bcp47, ...rest] = ttsLangsOf(m, varietyOf(m, item, place));
  return rest.length ? { lang, langFallbacks: rest } : { lang };
}

/** ADR-0078: notes keyed by unit or sentence id (pack `varietyNotes`). */
export type PackVarietyNotes = Record<string, readonly VarietyNote[]>;

/** The notes for these ids (e.g. a unit and its sentence), in order, without repeats, only for declared varieties. */
export function varietyNotesFor(m: VarietyManifest, all: PackVarietyNotes | undefined, ids: readonly (string | undefined)[]): { note: VarietyNote; variety: PackVariety }[] {
  const out: { note: VarietyNote; variety: PackVariety }[] = [];
  const seen = new Set<string>();
  for (const id of ids) {
    for (const note of (id && all?.[id]) || []) {
      const variety = m.varieties?.find((v) => v.id === note.variety);
      const key = `${note.variety}|${note.text}`;
      if (!variety || seen.has(key)) continue;
      seen.add(key);
      out.push({ note, variety });
    }
  }
  return out;
}
