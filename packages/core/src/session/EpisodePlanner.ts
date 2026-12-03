// ALGORITHMS §12, commute MVP (M2b): an episode is a playlist of build-time clips and silences (ADR-0016),
// one render per episode (TL-only cues: the packs ship no support-language audio yet), no branching ([P]).
// Pure: the caller passes the drill sources (cards with an audio context), the floor content and an Rng.
import { CAR_MIN_STABILITY_DAYS, NATURAL_MOMENT_MIN } from '../config/defaults';
import type { EPISODE_MINUTES } from '../config/defaults';
import type { FacetCode } from '../model/enums';
import type { FloorReport } from '../model/rows';
import type { Rng } from '../ports/platform';
import type { FloorContent } from './SessionBuilder';
import { SLOW_REPEAT_GAP_MS } from '../config/defaults';

export type EpisodeContext = 'transit-audio' | 'walk' | 'gym' | 'car' | 'home';
export type Cadence = 'slow' | 'normal' | 'fast';
export type EpisodeMinutes = (typeof EPISODE_MINUTES)[number];

export type Seg = { clip: { hash: string; durMs: number } } | { silenceMs: number };

export interface DrillSource {
  unitId: string;
  facet: FacetCode;
  contextId: string;
  clip: { hash: string; durMs: number };
  stability: number;
  reps: number;
}

export interface EpisodeChapter {
  id: string;
  kind: 'opener' | 'drill' | 'natural' | 'listen' | 'culture' | 'echo' | 'closer';
  segs: Seg[];
  durMs: number;
  unitId?: string;
  facet?: FacetCode;
  contextId?: string;
  stability?: number;
  reask?: boolean;
  /** Drill chapters: grading window = [gradingFromMs, durMs) (answer start to chapter end). */
  gradingFromMs?: number;
  /** Chapters with a learner-output gap: silent in transit, aloud elsewhere (OUTPUT 'prompted'). */
  rehearsal?: 'silent' | 'aloud';
  /** Floor item shown on screen (scene, natural, culture). */
  floorId?: string;
}

export interface EpisodePlan {
  minutes: EpisodeMinutes;
  ctx: EpisodeContext;
  grading: 'graded' | 'auto';
  chapters: EpisodeChapter[];
  floor: FloorReport;
}

const durOf = (segs: Seg[]) => segs.reduce((s, x) => s + ('clip' in x ? x.clip.durMs : x.silenceMs), 0);

/** §12 gap after the cue: clamp(f × answerMs + 1000, 2000, 9000), f = 1.5 slow / 1.35 normal / 1.2 fast. */
export function gapMs(answerMs: number, cadence: Cadence): number {
  const f = cadence === 'slow' ? 1.5 : cadence === 'fast' ? 1.2 : 1.35;
  return Math.round(Math.min(9000, Math.max(2000, f * answerMs + 1000)));
}

export const episodeSeconds = (p: EpisodePlan): number => p.chapters.reduce((s, c) => s + c.durMs, 0) / 1000;

function shuffle<T>(xs: readonly T[], rng: Rng): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng.next() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

export function planEpisode(i: { minutes: EpisodeMinutes; ctx: EpisodeContext; cadence: Cadence; items: readonly DrillSource[]; floor: FloorContent; rng: Rng }): EpisodePlan {
  const target = i.minutes * 60_000;
  const rehearsal = i.ctx === 'transit-audio' ? 'silent' : 'aloud';
  const pool = i.items.filter((x) => i.ctx !== 'car' || x.stability >= CAR_MIN_STABILITY_DAYS);
  const scenes = shuffle(i.floor.scenes.filter((s) => s.audio), i.rng);
  const naturals = shuffle(i.floor.natural.filter((n) => n.audio), i.rng);
  const cultures = shuffle(i.floor.culture.filter((c) => c.audio), i.rng);
  if (!scenes.length || !naturals.length || !cultures.length) throw new Error('episode needs scene, natural and culture audio');
  let n = 0;
  const id = (k: string) => `${k}:${n++}`;
  const clipSeg = (a: { clipHash: string; durMs: number }): Seg => ({ clip: { hash: a.clipHash, durMs: a.durMs } });
  const chapter = (c: Omit<EpisodeChapter, 'id' | 'durMs'>): EpisodeChapter => ({ ...c, id: id(c.kind), durMs: durOf(c.segs) });

  const sc = scenes[0]!;
  const opener = chapter({ kind: 'opener', segs: [clipSeg(sc.audio!), { silenceMs: 1000 }], floorId: sc.id });
  // natural-speed moment meets NATURAL_MOMENT_MIN (§9.1; episodes are ≥ 10 min → the long minimum)
  const natSegs: Seg[] = [];
  const natIds: string[] = [];
  let natMs = 0;
  let ni = 0;
  while (natMs < NATURAL_MOMENT_MIN.audioSec.long * 1000 && ni < naturals.length) {
    const it = naturals[ni++]!;
    natSegs.push(clipSeg(it.audio!), { silenceMs: 1000 });
    natIds.push(it.id);
    natMs += it.audio!.durMs + 1000;
  }
  const natural = chapter({ kind: 'natural', segs: natSegs, floorId: natIds.join(',') });
  const cu = cultures[0]!;
  const culture = chapter({ kind: 'culture', segs: [clipSeg(cu.audio!), { silenceMs: 1500 }], floorId: cu.id });
  const cl = scenes[1 % scenes.length]!;
  const closer = chapter({ kind: 'closer', segs: [{ silenceMs: 1000 }, clipSeg(cl.audio!), { silenceMs: 1500 }], floorId: cl.id });
  const reserved = opener.durMs + natural.durMs + culture.durMs + closer.durMs;

  const drill = (s: DrillSource, reask: boolean): EpisodeChapter => {
    const gap = gapMs(s.clip.durMs, i.cadence);
    const segs: Seg[] = [{ clip: s.clip }, { silenceMs: gap }, { clip: s.clip }, { silenceMs: SLOW_REPEAT_GAP_MS }];
    return chapter({ kind: 'drill', segs, unitId: s.unitId, facet: s.facet, contextId: s.contextId, stability: s.stability, reask, gradingFromMs: s.clip.durMs + gap, rehearsal });
  };
  const echo = (): EpisodeChapter => {
    const s = scenes[(n + 2) % scenes.length]!;
    const gap = gapMs(s.audio!.durMs, i.cadence);
    return chapter({ kind: 'echo', segs: [clipSeg(s.audio!), { silenceMs: gap }, clipSeg(s.audio!), { silenceMs: SLOW_REPEAT_GAP_MS }], rehearsal, floorId: s.id });
  };
  let li = ni; // listening filler continues after the natural-moment items
  const listen = (): EpisodeChapter => {
    const it = naturals[li++ % naturals.length]!;
    return chapter({ kind: 'listen', segs: [clipSeg(it.audio!), { silenceMs: 1000 }], floorId: it.id });
  };

  const body: EpisodeChapter[] = [];
  let t = 0; // body time (ms)
  const pending: { at: number; src: DrillSource }[] = [];
  let idx = 0;
  let pass = 0;
  const room = (c: EpisodeChapter) => t + c.durMs + reserved <= target * 1.08;
  const push = (c: EpisodeChapter) => {
    body.push(c);
    t += c.durMs;
  };
  for (let guard = 0; guard < 2000 && t + reserved < target * 0.95; guard++) {
    pending.sort((a, b) => a.at - b.at);
    let next: EpisodeChapter;
    let src: DrillSource | undefined;
    if (pending.length && pending[0]!.at <= t) next = drill(pending.shift()!.src, true);
    else if (idx < pool.length) {
      src = pool[idx++]!;
      next = drill(src, false);
    } else if (pending.length && body.length) next = listen(); // wait for the next re-ask with natural listening
    else if (pool.length && pass < 2) {
      idx = 0; // a second pass over a short queue
      pass++;
      continue;
    } else next = body.some((c) => c.rehearsal) || !pool.length ? (body.some((c) => c.rehearsal) ? listen() : echo()) : listen();
    if (!room(next)) {
      if (next.kind === 'drill' && next.reask) continue; // drop a re-ask that does not fit
      break;
    }
    push(next);
    if (src && pass === 0 && src.stability < CAR_MIN_STABILITY_DAYS) {
      // Pimsleur-style graduated re-asks 20–60 s and 3–5 min after this drill
      pending.push({ at: t + 20_000 + i.rng.next() * 40_000, src }, { at: t + 180_000 + i.rng.next() * 120_000, src });
    }
  }
  if (!body.some((c) => c.rehearsal)) body.unshift(echo());
  // natural-speed moment at 40 % and culture at 70 % of the body (by time)
  const insertAt = (c: EpisodeChapter, frac: number) => {
    let acc = 0;
    let k = 0;
    const total = body.reduce((s, x) => s + x.durMs, 0);
    while (k < body.length && acc + body[k]!.durMs <= total * frac) acc += body[k++]!.durMs;
    body.splice(k, 0, c);
  };
  insertAt(natural, 0.4);
  insertAt(culture, 0.7);
  const chapters = [opener, ...body, closer];
  const output = chapters.find((c) => c.rehearsal)!;
  return {
    minutes: i.minutes,
    ctx: i.ctx,
    grading: i.ctx === 'car' || i.ctx === 'gym' ? 'auto' : 'graded',
    chapters,
    floor: { slots: { voiceFirst: opener.id, scene: opener.id, natural: natural.id, culture: culture.id, output: output.id }, voiceFirst: 'audio', naturalSource: 'tts', output: 'prompted' },
  };
}

export type ChapterAction = 'previous' | 'next' | 'end' | 'knew';
export interface ChapterOutcome {
  event?: { kind: 'self_report'; selfReport: 'again' | 'knew' } | { kind: 'exposure' };
  replay?: boolean;
  skip?: boolean;
}

/** §12 chapter actions (ADR-0007): the only audio grade is "again" from previous inside the grading window. */
export function chapterOutcome(i: { chapter: Pick<EpisodeChapter, 'kind' | 'gradingFromMs'>; action: ChapterAction; atMs: number; grading: 'graded' | 'auto' }): ChapterOutcome {
  const isDrill = i.chapter.kind === 'drill';
  const inWindow = isDrill && i.atMs >= (i.chapter.gradingFromMs ?? 0);
  switch (i.action) {
    case 'previous':
      return inWindow && i.grading === 'graded' ? { event: { kind: 'self_report', selfReport: 'again' }, replay: true } : { replay: true };
    case 'next':
      return isDrill ? { event: { kind: 'exposure' }, skip: true } : { skip: true };
    case 'knew':
      return inWindow && i.grading === 'graded' ? { event: { kind: 'self_report', selfReport: 'knew' } } : {};
    case 'end':
      return isDrill ? { event: { kind: 'exposure' } } : {};
  }
}

/** §12 10-second recap at the next screen use: "knew" → Hard (0.6), "not yet" → again; untouched → no event. */
export function recapOutcome(choice: 'knew' | 'notYet' | undefined): { kind: 'self_report'; selfReport: 'again' | 'knew' } | undefined {
  if (choice === 'knew') return { kind: 'self_report', selfReport: 'knew' };
  if (choice === 'notYet') return { kind: 'self_report', selfReport: 'again' };
  return undefined;
}

/** One playlist entry per segment (ADR-0016 playlist): a pack clip or a silence of `ms`. */
export type EpisodeEntry = { kind: 'clip'; hash: string; durSec: number; chapter: number } | { kind: 'silence'; ms: number; durSec: number; chapter: number };
export function episodeEntries(p: EpisodePlan): EpisodeEntry[] {
  return p.chapters.flatMap((c, chapter) =>
    c.segs.map((s): EpisodeEntry => ('clip' in s ? { kind: 'clip', hash: s.clip.hash, durSec: s.clip.durMs / 1000, chapter } : { kind: 'silence', ms: s.silenceMs, durSec: s.silenceMs / 1000, chapter })),
  );
}
/** Chapter start times (s) for the player's position → chapter mapping. */
export function chapterStarts(p: EpisodePlan): number[] {
  let t = 0;
  return p.chapters.map((c) => {
    const s = t;
    t += c.durMs / 1000;
    return s;
  });
}
