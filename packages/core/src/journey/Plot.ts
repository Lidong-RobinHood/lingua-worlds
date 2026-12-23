// ADR-0062 the story red thread ("the guide's letter", owner decision 9 Dec 2026). Each stop of the trip is a chapter
// of the grandparent's travel journal. Pure rules over the stamps (ADR-0056 §3, append-only): a written chapter (a
// real place) closes after its number of visits there; an upcoming city's chapter is "coming". The current chapter is
// the first written one not closed yet, so the story only moves forward. Nothing is locked: every place stays a
// button, a later chapter's visits count whenever they happen, and the next step always names a real place. No
// mastery, no cards, no deadline: a visit is a finished session at a place, exactly what a stamp records.
// Owner decisions 9 Dec 2026 ("level + visits", ADR-0062 §5) and 22 Dec 2026 ("after a fixed count", ADR-0094): with a
// learner's `PlaceOpening`, a place that is not open yet is 'opens' (shown with the words and patterns still to meet,
// never visited); the current chapter is the first OPEN place whose chapter is not closed. Chapters still close by
// visits only; without an opening everything is as before.
import type { Clock } from '../ports/platform';
import { addStamps, openPlaceIds, placeLeft, todayPlace, type PlaceOpening } from './Journey';
import type { PackJourneyPlot, PlotChapter, PlotThread, StampRow } from './types';

/** done = closed by its visits; current = the chapter the story is in; open = a written chapter further on (go any
 *  time); opens = a written chapter whose place is not open yet (opens after a count, ADR-0094);
 *  coming = not written yet. There is no locked state. */
export type PlotChapterState = 'done' | 'current' | 'open' | 'opens' | 'coming';

export interface ChapterProgress {
  chapter: PlotChapter;
  /** 1-based number in its journal. */
  n: number;
  state: PlotChapterState;
  /** Visits (stamps) at the chapter's place so far; 0 for a coming chapter. */
  visits: number;
  /** Visits that close the chapter; 0 for a coming chapter. */
  need: number;
  /** The place to visit (written chapters only). */
  placeId?: string;
  /** 'opens' only: the words and patterns still to meet before the place opens. */
  left?: number;
}

/** ONE next step. start = the chapter's first visit (its opening scene plays at the place); visit = the next visit of
 *  the current chapter; count = every open chapter is closed and the next stop is not open yet — the words and
 *  patterns still to meet (any session at today's place counts); wait = every written chapter is closed and the next is
 *  still being written — any visit to today's place keeps the journey going. */
export type PlotStep =
  | { kind: 'start' | 'visit'; chapter: number; placeId: string; visit: number; need: number }
  | { kind: 'count'; chapter: number; placeId: string; left: number }
  | { kind: 'wait'; chapter: number; placeId: string };

export interface PlotProgress {
  chapters: ChapterProgress[];
  /** Index of the chapter the card shows: the current one, else the first coming one after the closed ones. */
  at: number;
  step: PlotStep;
  /** A visit to the step's place was finished today (the copy then says "any day you like"; never a nudge). */
  arrivedToday: boolean;
  /** Second journals on separate lines: their chapters, all coming until a place is written there. */
  threads: { thread: PlotThread; chapters: ChapterProgress[] }[];
}

function chapterStates(chapters: readonly PlotChapter[], placeIds: ReadonlySet<string>, count: ReadonlyMap<string, number>, open: ReadonlySet<string>, left: ReadonlyMap<string, number>): { list: ChapterProgress[]; at: number } {
  const list = chapters.map((chapter, i): ChapterProgress => {
    const written = placeIds.has(chapter.stop) && !!chapter.visits && chapter.visits > 0;
    if (!written) return { chapter, n: i + 1, state: 'coming', visits: 0, need: 0 };
    const visits = count.get(chapter.stop) ?? 0;
    const base = { chapter, n: i + 1, visits, need: chapter.visits!, placeId: chapter.stop };
    if (visits >= chapter.visits!) return { ...base, state: 'done' };
    return open.has(chapter.stop) ? { ...base, state: 'open' } : { ...base, state: 'opens', left: Math.max(1, left.get(chapter.stop) ?? 1) };
  });
  let at = list.findIndex((c) => c.state === 'open');
  // every open chapter closed: the card names the next stop and how many words and patterns are still to meet
  const waitsForLevel = list.findIndex((c) => c.state === 'opens');
  if (at >= 0) list[at] = { ...list[at]!, state: 'current' };
  else if (waitsForLevel >= 0) at = waitsForLevel;
  else {
    const lastDone = list.map((c) => c.state).lastIndexOf('done');
    const next = list.findIndex((c, i) => i > lastDone && c.state === 'coming');
    at = next >= 0 ? next : Math.max(0, list.length - 1);
  }
  return { list, at };
}

/** The story so far from the stamps of one profile and language, on the local day `dayKey`; undefined without places.
 *  `opening` = what opens places (ADR-0094): places that are not open yet are 'opens'; without it every place is open. */
export function plotProgress(plot: PackJourneyPlot, places: readonly { id: string; opensAt?: number; line?: number }[], stamps: readonly StampRow[], dayKey: string, opening?: PlaceOpening): PlotProgress | undefined {
  if (places.length === 0 || plot.chapters.length === 0) return undefined;
  const placeIds = new Set(places.map((p) => p.id));
  const mine = addStamps([], stamps).filter((s) => placeIds.has(s.placeId));
  const count = new Map<string, number>();
  for (const s of mine) count.set(s.placeId, (count.get(s.placeId) ?? 0) + 1);
  const open = openPlaceIds(places, opening, mine);
  const left = new Map(places.map((p) => [p.id, placeLeft(places, opening, p.id)]));
  const { list, at } = chapterStates(plot.chapters, placeIds, count, open, left);
  const cur = list[at]!;
  const step: PlotStep =
    cur.state === 'current'
      ? { kind: cur.visits === 0 ? 'start' : 'visit', chapter: at, placeId: cur.placeId!, visit: cur.visits + 1, need: cur.need }
      : cur.state === 'opens'
        ? { kind: 'count', chapter: at, placeId: cur.placeId!, left: cur.left ?? 1 }
        : { kind: 'wait', chapter: at, placeId: todayPlace(places.filter((p) => open.has(p.id)), mine, dayKey)!.place.id };
  const threads = (plot.threads ?? []).map((thread) => ({ thread, chapters: chapterStates(thread.chapters, placeIds, count, open, left).list }));
  return { chapters: list, at, step, arrivedToday: mine.some((s) => s.placeId === step.placeId && s.dayKey === dayKey), threads };
}

/** The same, with "today" from the injected clock. */
export function plotNow(plot: PackJourneyPlot, places: readonly { id: string; opensAt?: number; line?: number }[], stamps: readonly StampRow[], clock: Clock, opening?: PlaceOpening): PlotProgress | undefined {
  return plotProgress(plot, places, stamps, clock.localDayKey(clock.now()), opening);
}

/** Chapters of the main journal that the stamps in `after` close and the stamps in `before` did not (the end scene of
 *  the stamp moment). The day does not matter for closing a chapter. */
export function chaptersClosed(plot: PackJourneyPlot, places: readonly { id: string }[], before: readonly StampRow[], after: readonly StampRow[]): PlotChapter[] {
  const a = plotProgress(plot, places, before, '');
  const b = plotProgress(plot, places, after, '');
  if (!a || !b) return [];
  return b.chapters.filter((c, i) => c.state === 'done' && a.chapters[i]!.state !== 'done').map((c) => c.chapter);
}
