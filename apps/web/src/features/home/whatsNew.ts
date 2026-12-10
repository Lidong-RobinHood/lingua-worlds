// Owner decision 10 Dec 2026 (ADR-0075): after an update, a short "What's new" card on the start screen lists the
// changes in plain words. Add one release per deploy that changes something learners notice, newest first; its lines
// are UI strings (`whatsNew.<id>.<n>` in every catalog).
export interface Release {
  id: string;
  /** Number of lines (keys `whatsNew.<id>.1` … `.n`). */
  lines: number;
}
export const RELEASES: readonly Release[] = [{ id: 'r20261210', lines: 5 }];

/** The release to show: the newest one when the learner has seen an older one; none on a first install (nothing changed for them). */
export function releaseToShow(seen: string | undefined, releases: readonly Release[] = RELEASES): Release | undefined {
  const latest = releases[0];
  if (!latest || seen === undefined || seen === latest.id) return undefined;
  return latest;
}
