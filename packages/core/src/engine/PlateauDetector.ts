// ALGORITHMS §18 plateau detector: a weekly, per (language, skill) state machine
// none → suspected (1 week) → active (2nd consecutive week) → cooldown (PLATEAU_COOLDOWN_DAYS).
// Pure: the caller aggregates the two 28-day windows and passes the numbers in.
import { PLATEAU, PLATEAU_COOLDOWN_DAYS, PLATEAU_THETA_SLOPE, PLATEAU_WINDOW_DAYS } from '../config/defaults';
import type { Skill } from '../model/enums';

const DAY = 86_400_000;

/** UI string key of the only plateau message (positive, dismissable: "Time for a new challenge?"). */
export const PLATEAU_MESSAGE_KEY = 'plateau.newChallenge';

export type PlateauPhase = 'none' | 'suspected' | 'active' | 'cooldown';
export type PlateauActionKind = 'stretch-week' | 'new-input' | 'error-drill' | 'mode-change' | 're-probe';
/** Rotation order of the §18 actions. */
export const PLATEAU_ACTIONS: readonly PlateauActionKind[] = ['stretch-week', 'new-input', 'error-drill', 'mode-change', 're-probe'];

export type PlateauAction =
  | { kind: 'stretch-week'; frontierTarget: number; days: number }
  | { kind: 'new-input' }
  | { kind: 'error-drill'; tag: string }
  | { kind: 'mode-change' }
  | { kind: 're-probe' };

export interface PlateauState {
  state: PlateauPhase;
  /** end of the cooldown (epoch ms) while state = 'cooldown'. */
  cooldownUntil?: number;
  /** rotation cursor into PLATEAU_ACTIONS. */
  actionCursor: number;
}

/** Aggregates of window A = (now − 28 d, now] and window B = (now − 56 d, now − 28 d]. */
export interface PlateauInput {
  skill: Skill;
  minutesA: number;
  targetMinutesA: number;
  thetaStartA: number;
  thetaEndA: number;
  /** error-bank occurrences per tag in A and B. */
  tagCountsA: Readonly<Record<string, number>>;
  tagCountsB: Readonly<Record<string, number>>;
  masteredA: number;
  masteredB: number;
  /** reading/listening only: median §7 coverage at θ of the input met in A and B. */
  medianCoverageA?: number;
  medianCoverageB?: number;
}

export interface PlateauSignals {
  practising: boolean;
  s1: boolean;
  s2: boolean;
  s3: boolean;
  s4: boolean;
  signal: boolean;
  /** the top tag that triggered s2 (target of the error-cluster drill). */
  stuckTag?: string;
}

export function initialPlateauState(): PlateauState {
  return { state: 'none', actionCursor: 0 };
}

export function plateauWindows(now: number): { A: [number, number]; B: [number, number] } {
  const w = PLATEAU_WINDOW_DAYS * DAY;
  return { A: [now - w, now], B: [now - 2 * w, now - w] };
}

function topTags(counts: Readonly<Record<string, number>>, k: number): string[] {
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))
    .slice(0, k)
    .map(([t]) => t);
}

export function plateauSignals(i: PlateauInput): PlateauSignals {
  const practising = i.minutesA >= PLATEAU.practisingShare * i.targetMinutesA;
  const s1 = i.thetaEndA - i.thetaStartA < PLATEAU_THETA_SLOPE;
  const stuckTag = topTags(i.tagCountsA, PLATEAU.topTags).find((t) => (i.tagCountsA[t] ?? 0) >= PLATEAU.tagMinCount && (i.tagCountsA[t] ?? 0) >= (i.tagCountsB[t] ?? 0));
  const s2 = stuckTag !== undefined;
  const s3 = i.masteredB >= PLATEAU.masteredMinB && i.masteredA < PLATEAU.masteredDropShare * i.masteredB;
  const s4 =
    (i.skill === 'reading' || i.skill === 'listening') &&
    i.medianCoverageA !== undefined &&
    i.medianCoverageB !== undefined &&
    i.medianCoverageA <= i.medianCoverageB;
  const signal = practising && s1 && (s2 || s3 || s4);
  return { practising, s1, s2, s3, s4, signal, ...(stuckTag !== undefined ? { stuckTag } : {}) };
}

function chooseActions(cursor: number, sig: PlateauSignals): { actions: PlateauAction[]; cursor: number } {
  const actions: PlateauAction[] = [];
  let c = cursor;
  for (let step = 0; step < PLATEAU_ACTIONS.length && actions.length < PLATEAU.maxActions; step++) {
    const kind = PLATEAU_ACTIONS[c % PLATEAU_ACTIONS.length]!;
    c++;
    if (kind === 'stretch-week') actions.push({ kind, frontierTarget: PLATEAU.stretchTarget, days: PLATEAU.stretchDays });
    else if (kind === 'error-drill') {
      if (sig.stuckTag !== undefined) actions.push({ kind, tag: sig.stuckTag });
    } else actions.push({ kind });
  }
  return { actions, cursor: c % PLATEAU_ACTIONS.length };
}

export interface PlateauResult {
  state: PlateauState;
  signals: PlateauSignals;
  /** set only on the week the state becomes 'active'. */
  message?: typeof PLATEAU_MESSAGE_KEY;
  actions?: PlateauAction[];
}

/** §18 weekly step for one (language, skill). */
export function plateauWeekly(prev: PlateauState, input: PlateauInput, now: number): PlateauResult {
  const signals = plateauSignals(input);
  if (prev.state === 'cooldown' && prev.cooldownUntil !== undefined && now < prev.cooldownUntil) return { state: prev, signals };
  if (prev.state === 'active') {
    return { state: { state: 'cooldown', cooldownUntil: now + PLATEAU_COOLDOWN_DAYS * DAY, actionCursor: prev.actionCursor }, signals };
  }
  const from: PlateauPhase = prev.state === 'cooldown' ? 'none' : prev.state;
  if (!signals.signal) return { state: { state: 'none', actionCursor: prev.actionCursor }, signals };
  if (from === 'none') return { state: { state: 'suspected', actionCursor: prev.actionCursor }, signals };
  const { actions, cursor } = chooseActions(prev.actionCursor, signals);
  return { state: { state: 'active', actionCursor: cursor }, signals, message: PLATEAU_MESSAGE_KEY, actions };
}

/** The learner dismissed the message: start the cooldown now. Other states are unchanged. */
export function dismissPlateau(prev: PlateauState, now: number): PlateauState {
  if (prev.state !== 'active') return prev;
  return { state: 'cooldown', cooldownUntil: now + PLATEAU_COOLDOWN_DAYS * DAY, actionCursor: prev.actionCursor };
}
