// Owner decision 22 Dec 2026 (ADR-0094, replaces "level + visits" of ADR-0062 §5): a place of the trip opens after a fixed
// count. This hook hands the journey screens the learner's `PlaceOpening` — the level they STARTED at and the course
// words and patterns met since (derived by the runner from the review log; a level estimate that moves later plays no
// part) — and the wording of what is still to meet ("18 more words & patterns"). It loads nothing for a pack whose
// places carry no `opensAt`: then `opening` stays undefined and every place is open, as before.
import { useEffect, useState } from 'react';
import { countGated } from '@lw/core';
import type { GateUnit, PackJourney, PlaceOpening } from '@lw/core';
import { useProfile } from '../../state/profile';
import { useServices } from '../../state/services';
import type { Services } from '../../state/services';
import { useJourney } from './context';

export interface PlaceLevel {
  /** False while a gated pack's opening is on its way (screens wait, so nothing opens and closes again). */
  ready: boolean;
  /** What opens places; undefined = no gate (every place open). */
  opening?: PlaceOpening;
  /** "18 more words & patterns" for a count of units still to meet. */
  leftLabel(n: number): string;
}

/** True when a place after the first opens by a count (otherwise nothing needs the opening). */
export const levelGated = (journey: Pick<PackJourney, 'places'> | undefined): boolean => !!journey && countGated(journey.places);

/** The learner's level estimate: the displayed reading position of the §6.5 rulers (the Reader and the Corner use it to
 *  pick texts near the learner; it opens no place any more). */
export async function placeLevelOf(s: Services, profileId: string, lang: string, /** ADR-0091: as it stood before this session */ beforeSession?: string): Promise<number | undefined> {
  const entry = s.packs.find((p) => p.pack.manifest.lang === lang);
  if (!entry) return undefined;
  return (await s.runner.levels({ profileId, lang, manifest: entry.pack.manifest, ...(beforeSession !== undefined ? { beforeSession } : {}) })).reading.position;
}

/** ADR-0094: what opens places, optionally as it stood before one session (the stamp moment's drive starts there). */
export async function placeOpeningOf(s: Services, profileId: string, lang: string, beforeSession?: string): Promise<PlaceOpening | undefined> {
  const entry = s.packs.find((p) => p.pack.manifest.lang === lang);
  if (!entry) return undefined;
  return s.runner.cityOpening({ profileId, lang, manifest: entry.pack.manifest, ...(beforeSession !== undefined ? { beforeSession } : {}) });
}

export function usePlaceLevel(lang: string | undefined, /** ADR-0091: the opening before this session (stamp moment) */ beforeSession?: string): PlaceLevel {
  const s = useServices();
  const { journey, lang: journeyLang, tj } = useJourney();
  const { profile } = useProfile();
  const data = journey && journeyLang === lang ? journey : undefined;
  const gated = levelGated(data);
  const [got, setGot] = useState<{ key: string; opening?: PlaceOpening } | undefined>();
  const key = `${profile?.id ?? ''}|${lang ?? ''}|${beforeSession ?? ''}`;

  useEffect(() => {
    if (!gated || !profile || !lang) return;
    let live = true;
    void placeOpeningOf(s, profile.id, lang, beforeSession).then(
      (opening) => live && setGot({ key, ...(opening ? { opening } : {}) }),
      // the opening could not be read: nothing is held back (every place open), never an error screen
      () => live && setGot({ key }),
    );
    return () => {
      live = false;
    };
  }, [s, gated, profile, lang, key]);

  const mine = got?.key === key ? got : undefined;
  const unit: GateUnit = mine?.opening?.unit ?? 'mixed';
  const leftLabel = (n: number) => tj(`journey.left.${unit}`, { n });
  if (!gated) return { ready: true, leftLabel };
  return { ready: !!mine, ...(mine?.opening ? { opening: mine.opening } : {}), leftLabel };
}
