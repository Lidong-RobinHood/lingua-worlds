// ADR-0091 (owner 18 Dec 2026, "progress bar to the next city"): when the story's next city opens at a level, the rail
// and the ticket show how far the learner is on the way there — the course words and patterns of that level band
// learned so far (`runner.gateCount`, the Library's own state), never an invented number. `beforeSession` gives the
// count as it stood before one lesson (the stamp moment's drive starts there).
import { useEffect, useState } from 'react';
import type { GateUnit, RailTowardCount } from '@lw/core';
import { useProfile } from '../../state/profile';
import { useServices } from '../../state/services';

export type GateCount = RailTowardCount & { unit: GateUnit };

/** `ready` false while a gate's count is on its way (the rail waits, so the train never jumps after load). */
export function useGateCount(lang: string | undefined, gate: { placeId: string; from: number; to: number } | undefined, beforeSession?: string): { ready: boolean; count?: GateCount } {
  const s = useServices();
  const { profile } = useProfile();
  const key = gate && profile && lang ? `${profile.id}|${lang}|${gate.placeId}|${gate.from}|${gate.to}|${beforeSession ?? ''}` : '';
  const [got, setGot] = useState<{ key: string; count?: GateCount } | undefined>();
  useEffect(() => {
    if (!key || !gate || !profile || !lang) return;
    let live = true;
    void s.runner.gateCount({ profileId: profile.id, lang, from: gate.from, to: gate.to, ...(beforeSession !== undefined ? { beforeSession } : {}) }).then(
      (c) => live && setGot({ key, count: { placeId: gate.placeId, ...c } }),
      // the count could not be read: the rail simply shows no progress toward it (never an error)
      () => live && setGot({ key }),
    );
    return () => {
      live = false;
    };
  }, [s, key]);
  if (!key) return { ready: true };
  const mine = got?.key === key ? got : undefined;
  return { ready: !!mine, ...(mine?.count ? { count: mine.count } : {}) };
}
