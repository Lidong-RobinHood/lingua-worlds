// UI_SPEC §3.5 reader texts (M3): the pack's natural-speed, culture and scene passages from the floor starter set,
// then seed contexts. Held-out contexts are reserved for transfer checks (ALGORITHMS §4) and never shown (ADR-0042).
// Graded retellings of public-domain works (pack capability `pdTexts`, ADR-0050 Proposed) come first, as one running
// text with sentence spans so tap-lookup and coverage work unchanged while each sentence keeps its own clip.
import type { ContentContextRow } from '../model/rows';
import type { PackPdText } from '../ports/pack';
import type { FloorContent } from '../session/SessionBuilder';

export type ReaderSource = 'retelling' | 'natural' | 'culture' | 'scene' | 'context' | 'corner';

/** One sentence of a multi-sentence text: [start, end) offsets into `ReaderText.text`. */
export interface ReaderSentence {
  id: string;
  text: string;
  gloss: Record<string, string>;
  audio?: { clipHash: string; durMs: number };
  start: number;
  end: number;
}

export interface ReaderText {
  id: string;
  source: ReaderSource;
  text: string;
  gloss: Record<string, string>;
  audio?: { clipHash: string; durMs: number };
  /** Culture note anchored to the end of the text (UI_SPEC §3.5 inline culture notes). */
  note?: string;
  situation?: string;
  /** Units the text was written for (seed contexts); empty for floor passages. */
  unitIds: string[];
  review: 'approved' | 'unreviewed';
  /** Retellings: title, level label, source work ("retelling inspired by …"), per-language culture note, sentences. */
  title?: { text: string; gloss: Record<string, string> };
  level?: string;
  work?: { title: string; author?: string };
  noteByLang?: Record<string, string>;
  sentences?: ReaderSentence[];
}

/** PD retellings as reader texts: sentences joined with the pack's separator; whole-text gloss in the languages
 * every sentence has. No whole-text clip: each sentence plays its own. */
export function retellingTexts(pd: { sentenceSeparator: string; texts: readonly PackPdText[] }): ReaderText[] {
  return pd.texts.map((r) => {
    let text = '';
    const sentences: ReaderSentence[] = r.sentences.map((x, k) => {
      if (k) text += pd.sentenceSeparator;
      const start = text.length;
      text += x.text;
      return { id: x.id, text: x.text, gloss: x.gloss, ...(x.audio ? { audio: { clipHash: x.audio.clipHash, durMs: x.audio.durMs } } : {}), start, end: text.length };
    });
    const langs = Object.keys(r.sentences[0]?.gloss ?? {}).filter((l) => r.sentences.every((x) => x.gloss[l]));
    const gloss = Object.fromEntries(langs.map((l) => [l, r.sentences.map((x) => x.gloss[l]).join(' ')]));
    return { id: r.id, source: 'retelling' as const, text, gloss, unitIds: [], review: r.review, title: r.title, level: r.level, work: r.work, noteByLang: r.note, sentences };
  });
}

type Loose = { id: string; text: string; gloss?: Record<string, string>; audio?: { clipHash: string; durMs: number }; review?: string; note?: string; situation?: string };

function fromFloor(x: Loose, source: ReaderSource): ReaderText {
  return {
    id: x.id,
    source,
    text: x.text,
    gloss: x.gloss ?? {},
    ...(x.audio ? { audio: { clipHash: x.audio.clipHash, durMs: x.audio.durMs } } : {}),
    ...(typeof x.note === 'string' && x.note ? { note: x.note } : {}),
    ...(typeof x.situation === 'string' && x.situation ? { situation: x.situation } : {}),
    unitIds: [],
    review: x.review === 'approved' ? 'approved' : 'unreviewed',
  };
}

export function readerTexts(floor: FloorContent, contexts: readonly ContentContextRow[], pd?: { sentenceSeparator: string; texts: readonly PackPdText[] }): ReaderText[] {
  const out: ReaderText[] = [
    ...(pd ? retellingTexts(pd) : []),
    ...floor.natural.map((x) => fromFloor(x as Loose, 'natural')),
    ...floor.culture.map((x) => fromFloor(x as Loose, 'culture')),
    ...floor.scenes.map((x) => fromFloor(x as Loose, 'scene')),
  ];
  const seen = new Set(out.map((t) => t.id));
  for (const c of contexts) {
    if (c.heldOut || seen.has(c.id)) continue;
    seen.add(c.id);
    out.push({
      id: c.id,
      source: 'context',
      text: c.text,
      gloss: c.gloss,
      ...(c.audio ? { audio: { clipHash: c.audio.clipHash, durMs: c.audio.durMs } } : {}),
      ...(c.situation ? { situation: c.situation } : {}),
      unitIds: [...c.unitIds],
      review: c.review,
    });
  }
  return out;
}
