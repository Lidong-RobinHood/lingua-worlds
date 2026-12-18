// ADR-0091 (Fable item 5): the Trip's "Units" in the order a learner meets them. The ES pack's course order runs topic
// by topic through every level (pronouns from the alphabet to "el cual", then nouns …), so a part held A1 and B-level
// points side by side. The units are now grouped by the pack's own Library level bands first (A1 before A2 …), in
// course order inside a band; groups and parts never straddle two bands. Display grouping only (no engine change).
import { nodeState } from './nodeState';
import type { UnitMasteryState } from '@lw/core';

export interface CourseStep<U> {
  /** 1-based number over the whole course */
  n: number;
  units: U[];
  state: UnitMasteryState;
  /** the difficulty range of its units (the "Test me out" band) */
  band: [number, number];
}
export interface CoursePart<U> {
  /** the level band's label ("A1"), when the pack has bands */
  level?: string;
  /** 1-based number of the part inside its level */
  n: number;
  steps: CourseStep<U>[];
}

export function courseParts<U extends { row: { difficulty: number }; order: number; state: UnitMasteryState }>(units: readonly U[], bands: readonly { label: string; upTo: number }[] | undefined, perNode: number, perPart: number): CoursePart<U>[] {
  const sorted = [...(bands ?? [])].sort((a, b) => a.upTo - b.upTo);
  // the same rule as the Library's level of a unit (libraryLevelOf): the first band it fits, else the last
  const bandOf = (d: number) => {
    const k = sorted.findIndex((b) => d <= b.upTo);
    return k < 0 ? Math.max(0, sorted.length - 1) : k;
  };
  const byBand = new Map<number, U[]>();
  for (const u of units) {
    const k = bandOf(u.row.difficulty);
    byBand.set(k, [...(byBand.get(k) ?? []), u]);
  }
  const parts: CoursePart<U>[] = [];
  let n = 0;
  for (const k of [...byBand.keys()].sort((a, b) => a - b)) {
    const us = byBand.get(k)!.sort((a, b) => a.order - b.order);
    const steps: CourseStep<U>[] = [];
    for (let i = 0; i < us.length; i += perNode) {
      const chunk = us.slice(i, i + perNode);
      const ds = chunk.map((u) => u.row.difficulty);
      steps.push({ n: ++n, units: chunk, state: nodeState(chunk), band: [Math.max(0, Math.floor(Math.min(...ds))), Math.min(100, Math.ceil(Math.max(...ds)))] });
    }
    for (let i = 0; i < steps.length; i += perPart) parts.push({ ...(sorted[k] ? { level: sorted[k]!.label } : {}), n: i / perPart + 1, steps: steps.slice(i, i + perPart) });
  }
  return parts;
}
