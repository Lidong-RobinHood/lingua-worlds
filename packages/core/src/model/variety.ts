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
