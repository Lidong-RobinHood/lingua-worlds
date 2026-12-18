// ALGORITHMS §9 session builder for screen contexts (M2a: transit-screen, home, desk; 2/5/15 min) with the
// immersion floor enforced from the pack's floor starter set (N-3). Pure: the runner supplies queues and content.
import type { ListenTask } from '../model/listen';
import { EST_SEC, FLOOR_EST_SEC, NATURAL_MOMENT_MIN, OPENER_SEC } from '../config/defaults';
import type { FacetCode } from '../model/enums';
import type { FloorReport, FloorSlot } from '../model/rows';
import type { Rng } from '../ports/platform';
import type { SessionStep } from './SeedSession';
import type { SessionTheme } from '../memory/MemoryHooks';
import { TEXT_SEC_PER_TOKEN } from '../config/defaults';
import { onRampLine } from './OnRamp';

export interface FloorAudio {
  clipHash: string;
  durMs: number;
}
export interface FloorScene {
  id: string;
  text: string;
  gloss: Record<string, string>;
  audio?: FloorAudio;
}
export interface FloorNatural {
  id: string;
  kind: 'line' | 'passage';
  text: string;
  gloss: Record<string, string>;
  /** build-time coverage label: eligible when the learner's reading position ≥ coverageAt (§9.1). */
  coverageAt: number;
  situation?: string;
  audio?: FloorAudio;
}
export interface FloorCulture {
  id: string;
  kind: string;
  text: string;
  note?: string;
  /** the note in each app language (learner check S2-3; `note` is the English source) */
  noteGloss?: Record<string, string>;
  gloss: Record<string, string>;
  audio?: FloorAudio;
}
export interface FloorContent {
  scenes: FloorScene[];
  natural: FloorNatural[];
  culture: FloorCulture[];
}

export type PlanItem =
  | { kind: 'opener'; id: string; scenes: FloorScene[]; textFirst: boolean; seconds: number; /** ADR-0072 addendum: listen, then answer this question about the scene (text hidden until answered) */ question?: ListenTask }
  | { kind: 'review'; id: string; step: SessionStep; production: boolean; seconds: number }
  | { kind: 'new'; id: string; step: SessionStep; production: boolean; seconds: number }
  | { kind: 'natural'; id: string; items: FloorNatural[]; textFirst: boolean; seconds: number; tokens: number; /** ADR-0084: the sound-off delivery of this moment (§9.1 text minimum), chosen with the plan for "Can't listen now" */ textAlt?: NaturalText }
  | { kind: 'culture'; id: string; item: FloorCulture; seconds: number }
  | { kind: 'echo'; id: string; line: { id: string; text: string }; seconds: number; /** §9.7 playful framing of the theme (support languages). */ prompt?: Record<string, string> }
  /** ADR-0072: one listening exercise per lesson (added by SeedRunner after the plan is built; outside the floor).
   * ADR-0084: `read` = the reading version after "Can't listen now" (the sentence shown, no audio; same grading). */
  | { kind: 'listen'; id: string; listen: ListenTask; seconds: number; read?: boolean };

/** ADR-0084: a natural-speed moment delivered as text (TL text without glosses ≥ the §9.1 token minimum). */
export interface NaturalText {
  items: FloorNatural[];
  tokens: number;
  seconds: number;
}

export interface SessionPlan {
  minutes: number;
  items: PlanItem[];
  floor: FloorReport;
  /** §9.7: the session theme and which of its parts this plan really uses. */
  theme?: { id: string; scene: boolean; culture: boolean };
}

export interface ScreenPlanInput {
  minutes: number;
  /** due reviews in priority order. */
  reviews: SessionStep[];
  /** entry steps of frontier-selected new units, in order. */
  newSteps: SessionStep[];
  floor: FloorContent;
  soundOff: boolean;
  firstOfDay: boolean;
  /** displayed reading position (θ_reading − offset) for the coverage labels. */
  readingPosition: number;
  /** §9.7 theme of the day (ADR-0053): preferred scene and culture touch; never loosens a floor rule. */
  theme?: SessionTheme;
  /** ADR-0076: id of a floor culture item to use as the culture touch first (the food card of the place visited). */
  cultureFirst?: string;
  /**
   * This plan continues a lesson that was left earlier the same day ("Continue where you left off"). The floor is
   * unchanged — the plan still opens with a TL scene, voice first — but the opener takes the short later-in-the-day
   * form and avoids the scenes the learner already met in that lesson when the pack has another one.
   */
  resumed?: { sceneIds: readonly string[] };
  /** ADR-0088: scenes earlier lessons opened with today — the opener avoids them while the pack has another one. */
  seenToday?: readonly string[];
  /** ADR-0088 addendum (owner 18 Dec 2026): the beginner on-ramp — without a theme scene the opener takes the shortest
   * scene, and the echo copies at most `maxTokens` tokens of it (its first clause, `onRampLine`). */
  onRamp?: { tokens: (text: string) => number; maxTokens: number };
  rng: Rng;
}

export class FloorViolation extends Error {
  constructor(readonly missing: FloorSlot[]) {
    super(`immersion floor violated: ${missing.join(', ')}`);
  }
}

const PRODUCTION: ReadonlySet<FacetCode> = new Set(['W', 'S', 'V', 'P', 'H']);

/** Generic token count: words when the text has spaces, else about two characters per token. */
export function countTokens(text: string): number {
  const t = text.trim();
  if (!t) return 0;
  return /\s/.test(t) ? t.split(/\s+/).length : Math.ceil([...t].length / 2);
}

function textSeconds(text: string): number {
  return Math.max(2, Math.round(countTokens(text) * TEXT_SEC_PER_TOKEN));
}

function shuffle<T>(xs: readonly T[], rng: Rng): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng.next() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** §26.1 cost of a new unit: grammar/chunks run pretest + explanation + 2 notice items + entry task. */
export function newStepSeconds(st: SessionStep): number {
  const entry = EST_SEC[st.task.facet];
  const guessFirst = st.intro && (st.intro.kind === 'grammar' || st.intro.kind === 'chunk');
  return FLOOR_EST_SEC.explanation + entry + (guessFirst ? EST_SEC.W + 2 * FLOOR_EST_SEC.notice : 0);
}

export function planSeconds(p: SessionPlan): number {
  return p.items.reduce((s, i) => s + i.seconds, 0);
}

function opener(all: FloorContent, soundOff: boolean, firstOfDay: boolean, rng: Rng, themeSceneId?: string, seen: readonly string[] = [], tokens?: (text: string) => number): PlanItem {
  const textFirst = soundOff || !all.scenes.some((s) => s.audio);
  // a resumed lesson: other scenes first; the seen ones stay as the fallback so the opener always exists
  const usable = all.scenes.filter((s) => textFirst || s.audio);
  const fresh = usable.filter((s) => !seen.includes(s.id));
  const floor = { scenes: fresh.length ? fresh : usable };
  const withAudio = floor.scenes.filter((s) => s.audio);
  // §9.7: the theme scene leads when it fits the opener rules (text-first: any; audio: has a clip; later: short enough)
  const lead0 = (pool: readonly FloorScene[]) => (themeSceneId ? pool.find((s) => s.id === themeSceneId) : undefined);
  // ADR-0088 addendum: on the on-ramp the shortest scene follows the theme scene (a random order breaks ties)
  const lead = (pool: readonly FloorScene[]) => lead0(pool) ?? (tokens && pool.length ? shuffle(pool, rng).map((s, k) => ({ s, k, n: tokens(s.text) })).sort((a, b) => a.n - b.n || a.k - b.k)[0]!.s : undefined);
  if (textFirst) {
    const s = lead(floor.scenes) ?? shuffle(floor.scenes, rng)[0]!;
    return { kind: 'opener', id: 'opener', scenes: [s], textFirst, seconds: textSeconds(s.text) };
  }
  const sec = (s: FloorScene) => s.audio!.durMs / 1000;
  if (firstOfDay) {
    // ADR-0068 (owner 10 Dec 2026): one scene — never a second, unrelated scene to fill the time. The theme scene leads;
    // else the scene closest to the 10–20 s window: the longest within it or below it, else the shortest above it.
    const [, hi] = OPENER_SEC.firstOfDay;
    const fit = shuffle(withAudio, rng).sort((a, b) => {
      const over = (s: FloorScene) => (sec(s) > hi ? 1 : 0);
      return over(a) - over(b) || (over(a) ? sec(a) - sec(b) : sec(b) - sec(a));
    });
    const s = lead(withAudio) ?? fit[0]!;
    return { kind: 'opener', id: 'opener', scenes: [s], textFirst, seconds: Math.round(sec(s)) };
  }
  const short = withAudio.filter((s) => sec(s) <= OPENER_SEC.later[1]);
  const s = lead(short) ?? (short.length ? shuffle(short, rng)[0]! : [...withAudio].sort((a, b) => sec(a) - sec(b))[0]!);
  return { kind: 'opener', id: 'opener', scenes: [s], textFirst, seconds: Math.round(sec(s)) };
}

function naturalMoment(floor: FloorContent, minutes: number, soundOff: boolean, position: number, rng: Rng): PlanItem {
  const key = minutes <= 2 ? 2 : minutes <= 5 ? 5 : 'long';
  const minSec = NATURAL_MOMENT_MIN.audioSec[key];
  const minTok = NATURAL_MOMENT_MIN.textTokens[key];
  const eligible = shuffle(floor.natural.filter((n) => n.coverageAt <= position), rng);
  const rest = floor.natural.filter((n) => n.coverageAt > position).sort((a, b) => a.coverageAt - b.coverageAt || (a.id < b.id ? -1 : 1));
  const ordered = [...eligible, ...rest];
  const take = (pool: FloorNatural[], measure: (n: FloorNatural) => number, min: number) => {
    // prefer the shortest eligible item that meets the minimum on its own (keeps the plan inside its time budget)
    const head = pool.filter((n) => eligible.includes(n));
    const single = head.filter((n) => measure(n) >= min).sort((a, b) => measure(a) - measure(b))[0];
    if (single) return [single];
    // otherwise accumulate in order: eligible items first, then the least-beyond-coverage items
    const out: FloorNatural[] = [];
    let total = 0;
    for (const n of pool) {
      if (total >= min) break;
      out.push(n);
      total += measure(n);
    }
    return total >= min ? out : undefined;
  };
  if (!soundOff) {
    const audioPool = ordered.filter((n) => n.audio);
    const got = take(audioPool, (n) => n.audio!.durMs / 1000, minSec);
    if (got) {
      const seconds = Math.round(got.reduce((s, n) => s + n.audio!.durMs / 1000, 0));
      const tokens = got.reduce((s, n) => s + countTokens(n.text), 0);
      // ADR-0084: the text delivery for "Can't listen now" — the same lines when they reach the text minimum, else the
      // pick a sound-off plan makes from the same order (no extra random draw, so the plan itself is unchanged)
      const alt = tokens >= minTok ? got : take(ordered, (n) => countTokens(n.text), minTok);
      const altTokens = alt?.reduce((s, n) => s + countTokens(n.text), 0) ?? 0;
      const textAlt = alt ? { textAlt: { items: alt, tokens: altTokens, seconds: Math.round(altTokens * TEXT_SEC_PER_TOKEN) } } : {};
      return { kind: 'natural', id: 'natural', items: got, textFirst: false, seconds, tokens, ...textAlt };
    }
  }
  const got = take(ordered, (n) => countTokens(n.text), minTok);
  if (!got) throw new FloorViolation(['natural']);
  const tokens = got.reduce((s, n) => s + countTokens(n.text), 0);
  return { kind: 'natural', id: 'natural', items: got, textFirst: true, seconds: Math.round(tokens * TEXT_SEC_PER_TOKEN), tokens };
}

/**
 * ADR-0088 addendum (owner 18 Dec 2026): the beginner's echo line — the opener scene when it is short enough, else the
 * shortest sentence of ≤ maxTokens tokens the lesson showed before the echo (a TL line just seen), else the scene's
 * first clause.
 */
function onRampEcho(scene: { id: string; text: string }, before: readonly PlanItem[], r: { tokens: (text: string) => number; maxTokens: number }): { id: string; text: string } {
  if (r.tokens(scene.text) <= r.maxTokens) return { id: scene.id, text: scene.text };
  // the shortest of them (the earliest on a tie)
  const seen = before.flatMap((x) => (x.kind === 'new' || x.kind === 'review' ? [{ id: x.step.task.contextId, text: x.step.task.text, n: r.tokens(x.step.task.text) }] : [])).filter((x) => x.n <= r.maxTokens);
  const best = seen.reduce<(typeof seen)[number] | undefined>((a, x) => (!a || x.n < a.n ? x : a), undefined);
  if (best) return { id: best.id, text: best.text };
  return { id: scene.id, text: onRampLine(scene.text, r.tokens, r.maxTokens) };
}

/** §9.3 recipes for 2 / 5 / 15-minute screen sessions + §9.5 enforcement. Throws FloorViolation (a bug) on a gap. */
export function buildScreenPlan(i: ScreenPlanInput): SessionPlan {
  if (!i.floor.scenes.length) throw new FloorViolation(['voiceFirst', 'scene']);
  if (!i.floor.culture.length) throw new FloorViolation(['culture']);
  const open = opener(i.floor, i.soundOff, i.firstOfDay && !i.resumed, i.rng, i.theme?.sceneId, [...(i.resumed?.sceneIds ?? []), ...(i.seenToday ?? [])], i.onRamp?.tokens);
  const nat = naturalMoment(i.floor, i.minutes, i.soundOff, i.readingPosition, i.rng);
  const firstCulture = i.cultureFirst ? i.floor.culture.find((c) => c.id === i.cultureFirst) : undefined;
  const themeCulture = i.theme ? i.floor.culture.find((c) => c.id === i.theme!.cultureId) : undefined;
  const cultureItem = firstCulture ?? themeCulture ?? shuffle(i.floor.culture, i.rng)[0]!;
  const cul: PlanItem = { kind: 'culture', id: 'culture', item: cultureItem, seconds: cultureItem.audio ? Math.round(cultureItem.audio.durMs / 1000) + 5 : FLOOR_EST_SEC.culture };
  const target = i.minutes * 60;
  const budget = target * 1.1 - open.seconds - nat.seconds - cul.seconds;
  const maxItems = i.minutes <= 2 ? 8 : Infinity;
  // ADR-0036: a 2-min plan gets no new units unless nothing is due, then exactly one
  const maxNew = i.minutes <= 2 ? (i.reviews.length === 0 ? 1 : 0) : i.minutes <= 5 ? 2 : Infinity;
  // mix: first new item after ≥ 2 reviews (when reviews exist), then one new per two reviews
  const news = i.newSteps.slice(0, maxNew === Infinity ? undefined : maxNew);
  const mixed: { st: SessionStep; isNew: boolean }[] = [];
  let r = 0;
  let n = 0;
  while (r < i.reviews.length || n < news.length) {
    const reviewsBefore = mixed.filter((x) => !x.isNew).length;
    const wantNew = n < news.length && (r >= i.reviews.length || (reviewsBefore >= 2 && (mixed.length === 0 || mixed[mixed.length - 1]!.isNew === false) && reviewsBefore >= 2 * (n + 1)));
    if (wantNew) mixed.push({ st: news[n++]!, isNew: true });
    else if (r < i.reviews.length) mixed.push({ st: i.reviews[r++]!, isNew: false });
    else mixed.push({ st: news[n++]!, isNew: true });
  }
  const core: PlanItem[] = [];
  let used = 0;
  for (const x of mixed) {
    if (core.length >= maxItems) break;
    const seconds = x.isNew ? newStepSeconds(x.st) : EST_SEC[x.st.task.facet];
    if (used + seconds > budget && core.length > 0) {
      if (x.isNew) continue; // a cheaper review may still fit
      continue;
    }
    const id = `${x.isNew ? 'n' : 'r'}:${x.st.task.unitId}|${x.st.task.facet}`;
    core.push(x.isNew ? { kind: 'new', id, step: x.st, production: PRODUCTION.has(x.st.task.facet), seconds } : { kind: 'review', id, step: x.st, production: PRODUCTION.has(x.st.task.facet), seconds });
    used += seconds;
  }
  // OUTPUT: a verified production; swap one in from the queue, else an echo (copy-type a TL line just heard/seen)
  let output = core.find((c) => (c.kind === 'review' || c.kind === 'new') && c.production);
  if (!output) {
    const cand = i.reviews.find((s) => PRODUCTION.has(s.task.facet) && !core.some((c) => c.kind === 'review' && c.step === s));
    if (cand) {
      const item: PlanItem = { kind: 'review', id: `r:${cand.task.unitId}|${cand.task.facet}`, step: cand, production: true, seconds: EST_SEC[cand.task.facet] };
      if (core.length) core[core.length - 1] = item;
      else core.push(item);
      output = item;
    } else {
      const scene = open.kind === 'opener' ? open.scenes[0]! : i.floor.scenes[0]!;
      // the 2-min cap holds: at the cap the echo takes the last item's place
      const before = core.length >= maxItems ? core.slice(0, -1) : core;
      const line = i.onRamp ? onRampEcho(scene, before, i.onRamp) : { id: scene.id, text: scene.text };
      output = { kind: 'echo', id: 'echo', line, seconds: FLOOR_EST_SEC.echo, ...(i.theme && line.id === i.theme.sceneId ? { prompt: i.theme.output } : {}) };
      if (core.length >= maxItems) core[core.length - 1] = output;
      else core.push(output);
    }
  }
  const items: PlanItem[] = [open, ...core, nat, cul];
  const floor: FloorReport = {
    slots: { voiceFirst: open.id, scene: open.id, natural: nat.id, culture: cul.id, output: output.id },
    voiceFirst: open.kind === 'opener' && !open.textFirst ? 'audio' : 'text-fallback',
    naturalSource: nat.kind === 'natural' && !nat.textFirst ? 'tts' : 'text',
    output: 'verified',
  };
  const missing = (['voiceFirst', 'scene', 'natural', 'culture', 'output'] as FloorSlot[]).filter((s) => !floor.slots[s]);
  if (missing.length || items[0]!.kind !== 'opener') throw new FloorViolation(missing);
  const themed = i.theme ? { theme: { id: i.theme.id, scene: open.kind === 'opener' && open.scenes[0]?.id === i.theme.sceneId, culture: !!themeCulture && cultureItem === themeCulture } } : {};
  return { minutes: i.minutes, items, floor, ...themed };
}
