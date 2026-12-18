// ADR-0076 food stop: QC for the AI-drafted per-place food data before it reaches a pack. Blocks unknown or missing
// places, duplicates, wrong line bands (2 beginner, 2 intermediate, 1 advanced), a word list that is not four words,
// a missing support language, and a missing reading where the pack writes readings.
export interface FoodText {
  text: string;
  reading?: string;
  gloss: Record<string, string>;
}
export interface FoodSrc {
  placeId: string;
  dish: FoodText;
  kind: string;
  lines: (FoodText & { band: string })[];
  words: FoodText[];
  culture: FoodText & { note: string; noteGloss: Record<string, string> };
  fact?: string;
}
export interface FoodFinding {
  code: 'place' | 'missing-place' | 'dup' | 'kind' | 'bands' | 'words' | 'lang' | 'reading' | 'empty';
  at: string;
  detail?: string;
}
const KINDS = new Set(['dish', 'sweet', 'street-food']);

export function qcFood(i: { items: readonly FoodSrc[]; placeIds: readonly string[]; langs: readonly string[]; readings: boolean }): FoodFinding[] {
  const out: FoodFinding[] = [];
  const known = new Set(i.placeIds);
  const seen = new Set<string>();
  for (const f of i.items) {
    const at = f.placeId;
    if (!known.has(at)) out.push({ code: 'place', at });
    if (seen.has(at)) out.push({ code: 'dup', at });
    seen.add(at);
    if (!KINDS.has(f.kind)) out.push({ code: 'kind', at, detail: f.kind });
    const bands = f.lines.map((l) => l.band).join(',');
    if (bands !== 'beginner,beginner,intermediate,intermediate,advanced') out.push({ code: 'bands', at, detail: bands });
    if (f.words.length !== 4) out.push({ code: 'words', at, detail: String(f.words.length) });
    const texts: [string, FoodText][] = [['dish', f.dish], ...f.lines.map((l, k): [string, FoodText] => [`line ${k + 1}`, l]), ...f.words.map((w, k): [string, FoodText] => [`word ${k + 1}`, w]), ['culture', f.culture]];
    for (const [where, x] of texts) {
      if (!x.text.trim()) out.push({ code: 'empty', at, detail: where });
      for (const l of i.langs) if (!x.gloss[l]?.trim()) out.push({ code: 'lang', at, detail: `${where} ${l}` });
      if (i.readings && !x.reading?.trim()) out.push({ code: 'reading', at, detail: where });
    }
    if (!f.culture.note.trim()) out.push({ code: 'empty', at, detail: 'culture note' });
    for (const l of i.langs) if (!f.culture.noteGloss[l]?.trim()) out.push({ code: 'lang', at, detail: `culture note ${l}` });
  }
  for (const id of i.placeIds) if (!seen.has(id)) out.push({ code: 'missing-place', at: id });
  return out;
}

/** The pack file: the QC'd items in place order, without the build-only `fact` (English-only source note). */
export function assembleFood(items: readonly FoodSrc[], placeIds: readonly string[]): Omit<FoodSrc, 'fact'>[] {
  const by = new Map(items.map((f) => [f.placeId, f]));
  return placeIds.flatMap((id) => {
    const f = by.get(id);
    if (!f) return [];
    const { fact: _fact, ...rest } = f;
    return [rest];
  });
}
