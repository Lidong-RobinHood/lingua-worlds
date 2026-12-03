// Finish-screen counters (UI_SPEC §3.3 session end). ADR-0047: an answer built from word pieces is an easier step,
// so it is never counted as a retrieval; it is counted apart.
export interface SessionStats {
  retrievals: number;
  fresh: number;
  pieces: number;
}

export const emptyStats = (): SessionStats => ({ retrievals: 0, fresh: 0, pieces: 0 });

export function countAnswer(s: SessionStats, a: { format: 'typed' | 'pieces'; isNew: boolean }): SessionStats {
  if (a.format === 'pieces') return { ...s, pieces: s.pieces + 1, fresh: s.fresh + (a.isNew ? 1 : 0) };
  return { ...s, retrievals: s.retrievals + 1, fresh: s.fresh + (a.isNew ? 1 : 0) };
}
