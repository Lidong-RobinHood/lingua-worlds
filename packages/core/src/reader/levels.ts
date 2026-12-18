// Level labels of graded texts ("A1–A2", "B1") read against the pack's own level list (LANGUAGE_PACK_SPEC §2 `levels`).
// Generic: labels are opaque strings from the pack; ranges use an en dash, hyphen or slash between two labels.

/** Index range [lo, hi] of the pack levels a label names; undefined when no part is a pack level. */
export function levelSpan(label: string | undefined, levels: readonly { label: string }[]): [number, number] | undefined {
  if (!label) return undefined;
  const idx = label
    .split(/[–—\-/]/)
    .map((p) => levels.findIndex((l) => l.label === p.trim()))
    .filter((i) => i >= 0);
  return idx.length ? [Math.min(...idx), Math.max(...idx)] : undefined;
}

/** Index of the learner's level label in the pack levels, or undefined. */
export function levelIndex(label: string | undefined, levels: readonly { label: string }[]): number | undefined {
  const i = label === undefined ? -1 : levels.findIndex((l) => l.label === label);
  return i >= 0 ? i : undefined;
}

/** True when the text's level range lies within `reach` levels of the learner's; texts without a readable level pass. */
export function nearLevel(label: string | undefined, learner: number, levels: readonly { label: string }[], reach = 1): boolean {
  const span = levelSpan(label, levels);
  if (!span) return true;
  return span[0] <= learner + reach && span[1] >= learner - reach;
}

/**
 * Which of the pack's levels its installed content covers (learner verification, finding 9): from the level holding the
 * 10th-percentile unit difficulty (a few stray easy items do not count as "beginner content") to the level holding the
 * hardest unit. A level holds d when it is the last level with d0 ≤ d. Undefined without content.
 */
export function contentLevels(levels: readonly { d0: number }[], difficulties: readonly number[]): { from: number; to: number } | undefined {
  if (!difficulties.length || !levels.length) return undefined;
  const d = [...difficulties].sort((a, b) => a - b);
  const at = (x: number) => levels.reduce((k, l, i) => (l.d0 <= x ? i : k), 0);
  return { from: at(d[Math.floor(0.1 * (d.length - 1))]!), to: at(d[d.length - 1]!) };
}

/** True when the learner's chosen start level (index; beginners = 0) lies below what the content covers. */
export function startsAbove(content: { from: number } | undefined, chosen: number | undefined): boolean {
  return content !== undefined && chosen !== undefined && chosen < content.from;
}

/**
 * ADR-0088: the learner's level index for level-graded tips (media corner, theme media tip): the self-rated level, else
 * 0 (a beginner); a reading position that already holds a higher level (the last level with d0 ≤ position) wins.
 */
export function learnerLevelOf(levels: readonly { label: string; d0: number }[], selfRated: string | undefined, position?: number): number {
  const rated = levelIndex(selfRated, levels) ?? 0;
  if (position === undefined) return rated;
  const held = levels.reduce((k, l, i) => (l.d0 <= position ? i : k), -1);
  return Math.max(rated, held);
}

/** ADR-0088: a tip fits when its level range starts at most one level above the learner's (unreadable labels pass). */
export function tipFits(label: string | undefined, learner: number, levels: readonly { label: string }[]): boolean {
  const span = levelSpan(label, levels);
  return !span || span[0] <= learner + 1;
}

/** ADR-0088: the tips that fit (pack order kept); may be empty — then no tip is shown. */
export function tipsWithinReach<T extends { level?: string }>(items: readonly T[], learner: number, levels: readonly { label: string }[]): T[] {
  return items.filter((x) => tipFits(x.level, learner, levels));
}
