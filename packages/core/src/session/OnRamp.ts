// ADR-0088 beginner on-ramp (ALGORITHMS §6.3b): a true beginner's first new units come easiest first, never above the
// first level band, with short sentences. Pure and deterministic (no clock, no random source); SeedRunner applies it.
import { ONRAMP } from '../config/defaults';
import type { WordSegment } from '../ports/pack';

/** On for seed 0 (no self-rated level) until ONRAMP.units units were met or a placement probe ran. */
export function onRampActive(i: { d0: number; introduced: number; probed: boolean }): boolean {
  return i.d0 <= 0 && !i.probed && i.introduced < ONRAMP.units;
}

/** Top of the pack's first level band: its second level's seed d0, else ONRAMP.maxDifficulty. */
export function onRampCeiling(levels: readonly { label?: string; d0: number }[]): number {
  return levels.length >= 2 ? levels[1]!.d0 : ONRAMP.maxDifficulty;
}

/**
 * Tokens of a sentence: the pack segmenter's segments that hold a letter or digit; without one, words between spaces
 * and punctuation for spaced text, else letters ÷ ONRAMP.charsPerToken (rounded up).
 */
export function sentenceTokens(text: string, tokenize?: (text: string) => WordSegment[]): number {
  const word = /[\p{L}\p{N}]/u;
  if (tokenize) {
    const segs = tokenize(text);
    if (segs.length) return segs.filter((s) => word.test(s.text)).length;
  }
  if (/\s/.test(text.trim())) return (text.match(/[\p{L}\p{N}\p{M}'’-]+/gu) ?? []).filter((w) => word.test(w)).length;
  return Math.ceil((text.match(/[\p{L}\p{N}]/gu) ?? []).length / ONRAMP.charsPerToken);
}

export interface OnRampUnit {
  id: string;
  order: number;
  difficulty?: number;
  register?: string;
  prereqs?: string[];
}

/**
 * The on-ramp order: units not met yet, at or below `ceiling`, no slang or vulgar register, every installed
 * prerequisite already met; the pack's `first` units (greetings, courtesy, yes/no — ADR-0088 addendum) first in their
 * list order, then those with a practice sentence of ≤ maxTokens tokens (`shortest`), then by difficulty, curriculum
 * order and id; at most n.
 */
export function onRampPick<U extends OnRampUnit>(i: { units: readonly U[]; introduced: ReadonlySet<string>; ceiling: number; n: number; shortest: (id: string) => number | undefined; maxTokens: number; first?: readonly string[] }): U[] {
  const installed = new Set(i.units.map((u) => u.id));
  const d = (u: U) => u.difficulty ?? i.ceiling;
  const ok = i.units.filter((u) => !i.introduced.has(u.id) && d(u) <= i.ceiling && u.register !== 'slang' && u.register !== 'vulgar' && (u.prereqs ?? []).every((p) => !installed.has(p) || i.introduced.has(p)));
  const short = (u: U) => {
    const n = i.shortest(u.id);
    return n !== undefined && n <= i.maxTokens ? 0 : 1;
  };
  const lead = (u: U) => {
    const k = i.first?.indexOf(u.id) ?? -1;
    return k < 0 ? Infinity : k;
  };
  return ok.sort((a, b) => (lead(a) === lead(b) ? 0 : lead(a) < lead(b) ? -1 : 1) || short(a) - short(b) || d(a) - d(b) || a.order - b.order || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)).slice(0, Math.max(0, i.n));
}

/**
 * ADR-0088 addendum (owner 18 Dec 2026): the line a beginner copies. The whole line when it has at most `maxTokens`
 * tokens, else its first clause: the first part between ; : or commas with at least ONRAMP.clauseMinTokens tokens
 * (the ideographic comma marks phrases rather than clauses, so it does not split), else the whole line.
 */
export function onRampLine(text: string, tokens: (text: string) => number, maxTokens: number): string {
  if (tokens(text) <= maxTokens) return text;
  const clause = text.split(/[;:,；：，]/u).map((x) => x.trim()).find((x) => tokens(x) >= ONRAMP.clauseMinTokens);
  return clause && clause !== text.trim() ? clause.replace(/[.!?。！？]+$/u, '') : text;
}
