// UI_SPEC §3.5 reader texts (M3): the pack's natural-speed, culture and scene passages from the floor starter set,
// then seed contexts. Held-out contexts are reserved for transfer checks (ALGORITHMS §4) and never shown (ADR-0042).
import type { ContentContextRow } from '../model/rows';
import type { FloorContent } from '../session/SessionBuilder';

export type ReaderSource = 'natural' | 'culture' | 'scene' | 'context';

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

export function readerTexts(floor: FloorContent, contexts: readonly ContentContextRow[]): ReaderText[] {
  const out: ReaderText[] = [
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
