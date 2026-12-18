// Owner decision 9 Dec 2026 ("level + visits", ADR-0062 §5): a place of the trip opens at a level. This hook hands the
// journey screens the learner's level estimate — the SAME estimate the app already shows as "your level": the
// displayed reading position of the §6.5 rulers (θ_reading − offset; self-rated seed, then placement and evidence),
// read through the runner — and the pack's Library level bands for the label ("Opens at A2"). It loads nothing for a
// pack whose places carry no `opensAt`: then `level` stays undefined and every place is open, as before.
import { useEffect, useState } from 'react';
import { libraryLevelOf, opensAtOf } from '@lw/core';
import type { LibraryLevelBand, PackJourney } from '@lw/core';
import { useProfile } from '../../state/profile';
import { useServices } from '../../state/services';
import type { Services } from '../../state/services';
import { useJourney } from './context';

export interface PlaceLevel {
  /** False while a gated pack's level is on its way (screens wait, so nothing opens and closes again). */
  ready: boolean;
  /** The learner's level estimate (0–100); undefined = no gate (every place open). */
  level?: number;
  /** "Opens at <label>" for an `opensAt` value. */
  label(d: number): string;
}

/** True when a place after the first opens at a level (otherwise nothing needs the estimate). */
export const levelGated = (journey: Pick<PackJourney, 'places'> | undefined): boolean => !!journey && journey.places.some((p, i) => i > 0 && opensAtOf(p) > 0);

/** The learner's level estimate for opening places: the displayed reading position of the §6.5 rulers. */
export async function placeLevelOf(s: Services, profileId: string, lang: string, /** ADR-0091: as it stood before this session */ beforeSession?: string): Promise<number | undefined> {
  const entry = s.packs.find((p) => p.pack.manifest.lang === lang);
  if (!entry) return undefined;
  return (await s.runner.levels({ profileId, lang, manifest: entry.pack.manifest, ...(beforeSession !== undefined ? { beforeSession } : {}) })).reading.position;
}

export function usePlaceLevel(lang: string | undefined, /** ADR-0091: the estimate before this session (stamp moment) */ beforeSession?: string): PlaceLevel {
  const s = useServices();
  const { journey, lang: journeyLang } = useJourney();
  const { profile } = useProfile();
  const data = journey && journeyLang === lang ? journey : undefined;
  const gated = levelGated(data);
  const [got, setGot] = useState<{ key: string; level?: number; levels?: LibraryLevelBand[] } | undefined>();
  const key = `${profile?.id ?? ''}|${lang ?? ''}|${beforeSession ?? ''}`;

  useEffect(() => {
    if (!gated || !profile || !lang) return;
    const entry = s.packs.find((p) => p.pack.manifest.lang === lang);
    if (!entry) return;
    let live = true;
    const lib = entry.pack.library;
    const bands = lib ? (lib.levels ? lib.levels() : lib.load().then((x) => x.levels)) : Promise.resolve(undefined);
    void Promise.all([placeLevelOf(s, profile.id, lang, beforeSession), bands.catch(() => undefined)]).then(
      ([level, levels]) => live && setGot({ key, level, ...(levels ? { levels } : {}) }),
      // the estimate could not be read: nothing is held back (every place open), never an error screen
      () => live && setGot({ key }),
    );
    return () => {
      live = false;
    };
  }, [s, gated, profile, lang, key]);

  const mine = got?.key === key ? got : undefined;
  const label = (d: number) => (mine?.levels && libraryLevelOf(d, mine.levels)) || String(Math.round(d));
  if (!gated) return { ready: true, label };
  return { ready: !!mine, ...(mine?.level !== undefined ? { level: mine.level } : {}), label };
}
