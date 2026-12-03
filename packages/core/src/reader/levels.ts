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
