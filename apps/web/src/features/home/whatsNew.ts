// Owner decision 10 Dec 2026 (ADR-0075): after an update, a short "What's new" card on the start screen lists the
// changes in plain words. Add one release per deploy that changes something learners notice, newest first; its lines
// are UI strings (`whatsNew.<id>.<n>` in every catalog).
export interface Release {
  id: string;
  /** Number of lines (keys `whatsNew.<id>.1` … `.n`). */
  lines: number;
}
export const RELEASES: readonly Release[] = [{ id: 'r20261210', lines: 5 }];

/**
 * The release to show: the newest one when the learner has seen an older one, or — with no "seen" mark yet — when the
 * profile was already used before (it has lessons from the old app; Fable check). None on a fresh install.
 */
export function releaseToShow(seen: string | undefined, usedBefore: boolean, releases: readonly Release[] = RELEASES): Release | undefined {
  const latest = releases[0];
  if (!latest || seen === latest.id) return undefined;
  if (seen === undefined && !usedBefore) return undefined;
  return latest;
}
