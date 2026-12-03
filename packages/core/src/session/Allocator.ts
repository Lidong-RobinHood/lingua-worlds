// ALGORITHMS §10 allocator: splits a session budget into one-language blocks (reviews + strand minutes).
// Pure: the caller supplies per-language state (due load, risk, weekly targets, deadline, last session) and the
// interference watch between packs (§23.6, from the TransferProfile). Trial packs are never allocated (ADR-0029);
// two study packs with interference watch ≥ medium are never in the same session and get a soft cooldown (ADR-0017).
//
// Resolutions where the spec is silent or inconsistent (recorded in the M4 report / docs/progress.md):
// - "never together" uses watch ≥ medium (ADR-0017, §10 bullet, TEST_PLAN §4.2.9), not the pseudo-code's "!== 'none'",
//   and the cooldown applies at every budget (ADR-0017), not only to micro sessions (§23.6 `medium`).
// - Context strands (§9.2 has no strand column) come from `strandsFor`; they move to ContextGate when it is built.
// - Audio contexts produce one `episode` block per chosen language (§12 plans one language per episode).
// - Screen 30 min: one deep block when the top language is inside its deadline ramp (§9.3), else a split.
//   Screen 60 min: the §11 deep core (45 min) for the top language + a 15-min block for a second language when one
//   is chosen (else a second input block), so at most 2 languages; MAX_BLOCKS[60] = 3 is not reachable on screen.
// - Only pause languages chosen: their reviews are planned and the rest of the budget is reported as `unfilledMin`.
import {
  ALLOCATOR_SCORE,
  DEEP_EXTENSION_MIN,
  EPISODE_MINUTES,
  EXPLAIN_MAX_LINES,
  FLOOR_OVERHEAD_MIN,
  INTERFERENCE_COOLDOWN_HOURS,
  LANG_SWITCH_BUFFER_SEC,
  MAX_BLOCKS,
  MICRO_BUDGET_MAX,
  MIN_BLOCK_MINUTES,
  MIN_BLOCK_MINUTES_MICRO,
  PAUSE_REVIEW_WEIGHT,
  PROFILE_WEIGHT,
  RAMP_MAX,
  RAMP_START_WEEKS,
  REVIEW_SHARE_CAP,
  SESSION_MINUTES_SCREEN,
  DAY_START_HOUR,
} from '../config/defaults';
import type { BacklogLevel, Mode, PackRole, PickerContext, Profile } from '../model/enums';
import type { ProfileLangRow } from '../model/rows';
import type { Clock } from '../ports/platform';

export type Strand = 'input' | 'output' | 'language' | 'fluency';
export const STRANDS: readonly Strand[] = ['input', 'output', 'language', 'fluency'];
import type { InterferenceLevel } from '../transfer/types';
export type { InterferenceLevel };
export type BudgetMinutes = 2 | 5 | 10 | 15 | 20 | 30 | 45 | 60;

/** Per-language allocator input (§10 `LangState`). Minutes are planning minutes (Σ EST_SEC / 60). */
export interface LangState {
  lang: string;
  enabled: boolean;
  role: PackRole;
  profile: Profile;
  /** Σ EST_SEC of the cards due now / 60 (for `car`: only cards the context gate allows). */
  dueLoadMin: number;
  /** Σ (1 − R) over the due cards. */
  risk: number;
  /** optional count of due cards, used only by the explanation. */
  dueCount?: number;
  /** weekly target minutes per strand (see `weekTargetsOf`). */
  weekTargets: Record<Strand, number>;
  /** minutes achieved this week per strand (minutesLedger). */
  weekAchieved: Record<Strand, number>;
  deadline?: number;
  /** end of the last **study** session of this language (ms). */
  lastSessionAt?: number;
  /** §16 backlog guard level, for the explanation. */
  backlog?: BacklogLevel;
}

export interface AllocatorInput {
  budgetMin: number;
  context: PickerContext;
  /** only `home` can be either; other contexts imply their mode (§9.2). Defaults to the context's mode. */
  mode?: Mode;
  /** the learner opened a pack (incl. a trial pack): single-language plan. */
  explicitLang?: string;
  now: Date;
  langs: LangState[];
  /** fraction of the learner's week elapsed, 0–1 (`weekFractionOf`). */
  weekFraction: number;
  /** §23.6 symmetric interference watch between two target packs; defaults to 'none'. */
  interference?: (a: string, b: string) => InterferenceLevel;
}

export interface StrandMinutes {
  strand: Strand;
  minutes: number;
}
export interface AllocationBlock {
  lang: string;
  kind: 'screen' | 'episode';
  minutes: number;
  reviewMinutes: number;
  strands: StrandMinutes[];
  /** new units allowed by the context gate and the profile (pause: never). */
  newAllowed: boolean;
}
export type ExplainLine =
  | { key: 'explicit'; lang: string; role: PackRole }
  | { key: 'backlog'; lang: string; level: BacklogLevel }
  | { key: 'reviewsFirst'; lang: string; dueMinutes: number; dueCount?: number }
  | { key: 'strandBehind'; lang: string; strand: Strand }
  | { key: 'deadline'; lang: string; weeks: number }
  | { key: 'cooldown'; lang: string; other: string }
  | { key: 'reviewsOnly'; lang: string }
  | { key: 'nothingToPlan' };
export type DeepExtension = { kind: 'secondInput' } | { kind: 'secondLanguage'; lang: string };
export type SessionShape = 'single' | 'split' | 'deep' | 'episode';

export interface Allocation {
  minutes: number;
  context: PickerContext;
  mode: Mode;
  blocks: AllocationBlock[];
  floorOverheadMin: number;
  /** seconds between two language blocks. */
  bufferSec: number;
  shape: SessionShape;
  /** present when shape = 'deep' (screen 30/60): §11 core language and the 60-min extension. */
  deep?: { lang: string; extension?: DeepExtension };
  /** budget minutes no block could use (only pause languages chosen, or nothing eligible). */
  unfilledMin: number;
  /** false for an explicitly opened trial pack: it never starts or extends a study cooldown (ADR-0029). */
  startsCooldown: boolean;
  explanation: ExplainLine[];
}

const AUDIO_CONTEXTS: ReadonlySet<PickerContext> = new Set(['transit-audio', 'walk', 'gym', 'car']);
const RANK: Record<InterferenceLevel, number> = { none: 0, medium: 2, high: 3 };
const WEEK_MS = 7 * 24 * 3600 * 1000;

/** §9.2 strands each context can serve (input = listening/reading, output, language-focused, fluency). */
export function strandsFor(ctx: PickerContext, mode: Mode): Strand[] {
  switch (ctx) {
    case 'car':
      return ['input'];
    case 'gym':
    case 'transit-audio':
      return ['input', 'fluency'];
    case 'walk':
      return ['input', 'output', 'fluency'];
    case 'transit-screen':
      return ['input', 'output', 'language'];
    case 'home':
      return mode === 'audio' ? ['input', 'output', 'fluency'] : [...STRANDS];
    case 'desk':
      return [...STRANDS];
  }
}

/** §9.2 contexts in which new units may be planned (audio: only episode first-listen exposure, not here). */
function newAllowedIn(ctx: PickerContext, mode: Mode): boolean {
  return mode === 'screen' && (ctx === 'transit-screen' || ctx === 'home' || ctx === 'desk');
}

export function modeFor(ctx: PickerContext, mode?: Mode): Mode {
  if (AUDIO_CONTEXTS.has(ctx)) return 'audio';
  if (ctx === 'home') return mode ?? 'screen';
  return 'screen';
}

/** Budget validation: screen 2/5/15/30/60, audio 10/15/20/30/45 (§9.3, ADR-0003). */
export function isValidBudget(budget: number, mode: Mode): budget is BudgetMinutes {
  return mode === 'screen' ? (SESSION_MINUTES_SCREEN as readonly number[]).includes(budget) : (EPISODE_MINUTES as readonly number[]).includes(budget);
}

export function smoothstep(x: number): number {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
}

/** §10 deadline weight: 1 until RAMP_START_WEEKS before, then a smooth ramp to 1 + RAMP_MAX; 1 again after. */
export function deadlineWeight(deadline: number | undefined, now: Date): number {
  if (deadline === undefined) return 1;
  const weeks = (deadline - now.getTime()) / WEEK_MS;
  if (weeks < 0) return 1;
  return 1 + RAMP_MAX * smoothstep((RAMP_START_WEEKS - weeks) / RAMP_START_WEEKS);
}

/** Fraction of the local week (Monday at DAY_START_HOUR) elapsed at `now`, from the Clock's local day key. */
export function weekFractionOf(clock: Clock, now: Date): number {
  const key = clock.localDayKey(now);
  const weekday = (new Date(`${key}T00:00:00Z`).getUTCDay() + 6) % 7; // Monday = 0
  const hour = clock.localHour ? clock.localHour(now) : now.getUTCHours();
  const intoDay = (((hour - DAY_START_HOUR) % 24) + 24) % 24;
  return Math.min(1, (weekday + intoDay / 24) / 7);
}

/** Weekly strand targets in minutes from a profileLangs row (shares × weekly minutes). */
export function weekTargetsOf(row: Pick<ProfileLangRow, 'weeklyMinutesTarget' | 'strandTargets'>): Record<Strand, number> {
  const t = row.strandTargets;
  return { input: t.input * row.weeklyMinutesTarget, output: t.output * row.weeklyMinutesTarget, language: t.language * row.weeklyMinutesTarget, fluency: t.fluency * row.weeklyMinutesTarget };
}

function watch(i: AllocatorInput, a: string, b: string): InterferenceLevel {
  return i.interference ? i.interference(a, b) : 'none';
}
const conflicts = (i: AllocatorInput, a: string, b: string) => RANK[watch(i, a, b)] >= RANK.medium;

/** §10 / ADR-0017: another study pack with watch ≥ medium had a session within INTERFERENCE_COOLDOWN_HOURS. */
export function cooldownWith(l: LangState, studyPacks: readonly LangState[], now: Date, interference: (a: string, b: string) => InterferenceLevel): string | undefined {
  const windowMs = INTERFERENCE_COOLDOWN_HOURS * 3600 * 1000;
  const hit = studyPacks.find(
    (o) => o.lang !== l.lang && o.role === 'study' && o.lastSessionAt !== undefined && now.getTime() - o.lastSessionAt < windowMs && now.getTime() >= o.lastSessionAt && RANK[interference(l.lang, o.lang)] >= RANK.medium,
  );
  return hit?.lang;
}

const round1 = (x: number) => Math.round(x * 10) / 10;
const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

/** Splits `total` by weights, rounded to 0.1 min, exact sum (largest remainder). */
function proportional(weights: readonly number[], total: number): number[] {
  const W = sum(weights);
  if (total <= 0 || weights.length === 0) return weights.map(() => 0);
  const ws = W > 0 ? weights : weights.map(() => 1);
  const Wn = sum(ws);
  const tenths = Math.round(total * 10);
  const raw = ws.map((w) => (w / Wn) * tenths);
  const floor = raw.map(Math.floor);
  let left = tenths - sum(floor);
  const order = raw.map((r, k) => ({ k, rem: r - Math.floor(r) })).sort((a, b) => b.rem - a.rem || a.k - b.k);
  for (const o of order) {
    if (left <= 0) break;
    floor[o.k]! += 1;
    left--;
  }
  return floor.map((t) => t / 10);
}

/** Review split by risk (pause: half weight), never above a language's own due load (water-filling). */
function splitReviews(chosen: readonly LangState[], reviewMin: number): Map<string, number> {
  const out = new Map<string, number>(chosen.map((l) => [l.lang, 0]));
  let active = chosen.filter((l) => l.dueLoadMin > 0);
  let remaining = reviewMin;
  const weightOf = (l: LangState) => l.risk * (l.profile === 'pause' ? PAUSE_REVIEW_WEIGHT : 1);
  while (active.length && remaining > 1e-9) {
    const ws = active.map(weightOf);
    const useDue = sum(ws) <= 0;
    const shares = proportional(useDue ? active.map((l) => l.dueLoadMin) : ws, remaining);
    const over = active.filter((l, k) => shares[k]! > l.dueLoadMin + 1e-9);
    if (!over.length) {
      active.forEach((l, k) => out.set(l.lang, round1(out.get(l.lang)! + shares[k]!)));
      break;
    }
    for (const l of over) {
      out.set(l.lang, round1(l.dueLoadMin));
      remaining -= round1(l.dueLoadMin);
    }
    active = active.filter((l) => !over.includes(l));
  }
  return out;
}

interface Cell {
  l: LangState;
  s: Strand;
  w: number;
}

/** §10 greedyChunks: shares by weight (deficit·dw·pw; target shares when nothing is behind), smallest cells dropped
 *  until every chunk is ≥ minChunk; highest weight first. */
function chunks(cells: Cell[], rest: number, minChunk: number, dw: (l: LangState) => number): { cell: Cell; minutes: number }[] {
  if (rest <= 0 || !cells.length) return [];
  let pool = cells.filter((c) => c.w > 0);
  if (!pool.length) {
    pool = cells.map((c) => ({ ...c, w: c.l.weekTargets[c.s] * dw(c.l) * PROFILE_WEIGHT[c.l.profile] }));
  }
  pool = [...pool].sort((a, b) => b.w - a.w || (a.l.lang < b.l.lang ? -1 : a.l.lang > b.l.lang ? 1 : STRANDS.indexOf(a.s) - STRANDS.indexOf(b.s)));
  for (;;) {
    const shares = proportional(
      pool.map((c) => c.w),
      rest,
    );
    const minK = shares.reduce((m, x, k) => (x < shares[m]! ? k : m), 0);
    if (pool.length === 1 || shares[minK]! >= minChunk - 1e-9) return pool.map((cell, k) => ({ cell, minutes: shares[k]! })).filter((x) => x.minutes > 0);
    pool = pool.filter((_, k) => k !== minK);
  }
}

interface FillOut {
  blocks: AllocationBlock[];
  reviewMin: number;
  topCell?: Cell;
  unfilled: number;
}

function fill(i: AllocatorInput, chosen: LangState[], minutes: number, overhead: number, mode: Mode, dw: (l: LangState) => number): FillOut {
  const due = sum(chosen.map((l) => l.dueLoadMin));
  const reviewMin = Math.floor(Math.min(due, REVIEW_SHARE_CAP * minutes) * 10 + 1e-9) / 10; // never above the cap
  const reviewSplit = splitReviews(chosen, reviewMin);
  const rest = round1(Math.max(0, minutes - reviewMin - overhead));
  const strands = strandsFor(i.context, mode);
  const deficit = (l: LangState, s: Strand) => Math.max(0, l.weekTargets[s] * i.weekFraction - l.weekAchieved[s]);
  const cells: Cell[] = chosen.filter((l) => l.profile !== 'pause').flatMap((l) => strands.map((s) => ({ l, s, w: deficit(l, s) * dw(l) * PROFILE_WEIGHT[l.profile] })));
  const assign = chunks(cells, rest, i.budgetMin <= MICRO_BUDGET_MAX ? MIN_BLOCK_MINUTES_MICRO : MIN_BLOCK_MINUTES, dw);
  const blocks: AllocationBlock[] = [];
  for (const l of chosen) {
    const st = assign.filter((a) => a.cell.l.lang === l.lang).map((a) => ({ strand: a.cell.s, minutes: a.minutes }));
    st.sort((a, b) => STRANDS.indexOf(a.strand) - STRANDS.indexOf(b.strand));
    const rv = reviewSplit.get(l.lang) ?? 0;
    const total = round1(rv + sum(st.map((x) => x.minutes)));
    if (total <= 0) continue;
    blocks.push({ lang: l.lang, kind: mode === 'audio' ? 'episode' : 'screen', minutes: total, reviewMinutes: rv, strands: st, newAllowed: newAllowedIn(i.context, mode) && l.profile !== 'pause' });
  }
  const top = cells.filter((c) => c.w > 0).sort((a, b) => b.w - a.w)[0];
  return { blocks, reviewMin, ...(top ? { topCell: top } : {}), unfilled: assign.length ? 0 : rest };
}

/** §10 allocator. Throws RangeError for a budget that does not exist for the context's mode. */
export function planAllocation(i: AllocatorInput): Allocation {
  const mode = modeFor(i.context, i.mode);
  if (!isValidBudget(i.budgetMin, mode)) throw new RangeError(`budget ${i.budgetMin} min is not a ${mode} budget`);
  const budget = i.budgetMin;
  const overhead = FLOOR_OVERHEAD_MIN[budget]!;
  const dw = (l: LangState) => deadlineWeight(l.deadline, i.now);
  const explanation: ExplainLine[] = [];
  const base = { minutes: budget, context: i.context, mode, floorOverheadMin: overhead, bufferSec: 0 };

  let chosen: LangState[];
  let startsCooldown = true;
  if (i.explicitLang !== undefined) {
    const l = i.langs.find((x) => x.lang === i.explicitLang);
    if (!l) throw new Error(`explicitLang ${i.explicitLang} has no language state`);
    chosen = [l];
    startsCooldown = l.role === 'study';
    explanation.push({ key: 'explicit', lang: l.lang, role: l.role });
  } else {
    const eligible = i.langs.filter((l) => l.enabled && l.role === 'study' && (l.profile !== 'pause' || l.dueLoadMin > 0));
    if (!eligible.length) return { ...base, blocks: [], shape: mode === 'audio' ? 'episode' : 'single', unfilledMin: round1(budget - overhead), startsCooldown: true, explanation: [{ key: 'nothingToPlan' }] };
    const interference = (a: string, b: string) => watch(i, a, b);
    const maxOf = (f: (l: LangState) => number) => Math.max(0, ...eligible.map(f));
    const deficitSum = (l: LangState) => sum(STRANDS.map((s) => Math.max(0, l.weekTargets[s] * i.weekFraction - l.weekAchieved[s])));
    const norm = (x: number, max: number) => (max > 0 ? x / max : 0);
    const mRisk = maxOf((l) => l.risk);
    const mDef = maxOf(deficitSum);
    const mDw = maxOf(dw);
    const cooldown = new Map(eligible.map((l) => [l.lang, cooldownWith(l, eligible, i.now, interference)]));
    const score = (l: LangState) =>
      ALLOCATOR_SCORE.risk * norm(l.risk, mRisk) + ALLOCATOR_SCORE.deficit * norm(deficitSum(l), mDef) * PROFILE_WEIGHT[l.profile] + ALLOCATOR_SCORE.deadline * norm(dw(l), mDw) - (cooldown.get(l.lang) ? ALLOCATOR_SCORE.cooldownPenalty : 0);
    const ranked = [...eligible].sort((a, b) => score(b) - score(a) || (a.lang < b.lang ? -1 : a.lang > b.lang ? 1 : 0));
    let maxBlocks = MAX_BLOCKS[budget]!;
    if (mode === 'screen' && budget === 30 && dw(ranked[0]!) > 1) maxBlocks = 1; // §9.3 one 30-min deep block (deadline ramp)
    if (mode === 'screen' && budget === 60) maxBlocks = Math.min(maxBlocks, 2); // §9.3 / §11: 45-min core + one 15-min block
    chosen = [];
    for (const l of ranked) {
      if (chosen.length >= maxBlocks) break;
      if (chosen.some((c) => conflicts(i, c.lang, l.lang))) continue; // ADR-0017: never in the same session
      chosen.push(l);
    }
    const cd = chosen.map((l) => [l, cooldown.get(l.lang)] as const).find(([, o]) => o);
    if (cd) explanation.push({ key: 'cooldown', lang: cd[0].lang, other: cd[1]! });
  }

  // fill: screen 60 with two languages = deep core (45 min) + a 15-min second-language block
  let out: FillOut;
  if (mode === 'screen' && budget === 60 && chosen.length === 2) {
    const core = budget - DEEP_EXTENSION_MIN;
    const coreOverhead = round1((overhead * core) / budget);
    const a = fill(i, [chosen[0]!], core, coreOverhead, mode, dw);
    const b = fill(i, [chosen[1]!], DEEP_EXTENSION_MIN, round1(overhead - coreOverhead), mode, dw);
    out = { blocks: [...a.blocks, ...b.blocks], reviewMin: a.reviewMin + b.reviewMin, ...(a.topCell ?? b.topCell ? { topCell: (a.topCell ?? b.topCell)! } : {}), unfilled: round1(a.unfilled + b.unfilled) };
  } else {
    out = fill(i, chosen, budget, overhead, mode, dw);
    // §10 orderBlocks: highest deficit first (ties: higher review minutes, then id)
    const defOf = (lang: string) => {
      const l = chosen.find((x) => x.lang === lang)!;
      return sum(STRANDS.map((s) => Math.max(0, l.weekTargets[s] * i.weekFraction - l.weekAchieved[s]))) * dw(l) * PROFILE_WEIGHT[l.profile];
    };
    out.blocks.sort((a, b) => defOf(b.lang) - defOf(a.lang) || b.reviewMinutes - a.reviewMinutes || (a.lang < b.lang ? -1 : 1));
  }

  // explanation (structured; the UI renders 1–3 sentences)
  for (const l of chosen) if (l.backlog && l.backlog !== 'ok') explanation.push({ key: 'backlog', lang: l.lang, level: l.backlog });
  const topReview = [...out.blocks].sort((a, b) => b.reviewMinutes - a.reviewMinutes)[0];
  if (topReview && topReview.reviewMinutes > 0) {
    const l = chosen.find((x) => x.lang === topReview.lang)!;
    explanation.push({ key: 'reviewsFirst', lang: l.lang, dueMinutes: topReview.reviewMinutes, ...(l.dueCount !== undefined ? { dueCount: l.dueCount } : {}) });
  }
  if (out.topCell) explanation.push({ key: 'strandBehind', lang: out.topCell.l.lang, strand: out.topCell.s });
  for (const l of chosen) if (dw(l) > 1) explanation.push({ key: 'deadline', lang: l.lang, weeks: Math.max(0, Math.ceil((l.deadline! - i.now.getTime()) / WEEK_MS)) });
  if (out.unfilled > 0 && chosen.every((l) => l.profile === 'pause')) explanation.push({ key: 'reviewsOnly', lang: chosen[0]!.lang });
  if (!explanation.length) explanation.push({ key: 'nothingToPlan' });

  let shape: SessionShape;
  let deep: Allocation['deep'];
  if (mode === 'audio') shape = 'episode';
  else if ((budget === 30 && out.blocks.length === 1) || budget === 60) {
    shape = out.blocks.length ? 'deep' : 'single';
    if (out.blocks.length) {
      const second = budget === 60 ? out.blocks[1] : undefined;
      deep = { lang: out.blocks[0]!.lang, ...(budget === 60 ? { extension: second ? ({ kind: 'secondLanguage', lang: second.lang } as const) : ({ kind: 'secondInput' } as const) } : {}) };
    }
  } else shape = out.blocks.length > 1 ? 'split' : 'single';

  return {
    ...base,
    bufferSec: Math.max(0, out.blocks.length - 1) * LANG_SWITCH_BUFFER_SEC,
    blocks: out.blocks,
    shape,
    ...(deep ? { deep } : {}),
    unfilledMin: out.unfilled,
    startsCooldown,
    explanation: explanation.slice(0, EXPLAIN_MAX_LINES),
  };
}

/** Σ block minutes (reviews + strands). */
export function allocatedMinutes(a: Allocation): number {
  return round1(sum(a.blocks.map((b) => b.minutes)));
}
