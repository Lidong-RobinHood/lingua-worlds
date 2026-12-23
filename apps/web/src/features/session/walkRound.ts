// The extra mini-round after a lesson ("Take a short walk" on the stamp moment, "One more mini-round?" on the plain
// finish): its address and its plan come from here, so it is offered only when it would have something in it.
import { useEffect, useState } from 'react';
import { planSession, type PlanInput } from './planSession';

export const WALK_MINUTES = 2;

export interface Walk {
  lang: string;
  context: string;
  place?: string;
}

export function walkHref(w: Walk): string {
  return `/session/new?lang=${encodeURIComponent(w.lang)}&minutes=${WALK_MINUTES}&context=${w.context}${w.place ? `&place=${encodeURIComponent(w.place)}` : ''}`;
}

/** Plans the round as its lesson would (no session is started); false too when its sentences cannot be had (offline). */
export async function walkHasItems(i: Walk & Pick<PlanInput, 's' | 'entry' | 'profile' | 'langs'>): Promise<boolean> {
  try {
    const { list } = await planSession({ s: i.s, entry: i.entry, profile: i.profile, langs: i.langs, lang: i.lang, minutes: WALK_MINUTES, context: i.context, soundOff: false, ...(i.place ? { place: i.place } : {}) });
    return list.length > 0;
  } catch {
    return false;
  }
}

/** undefined until known. `ready`: the lesson has ended, so its answers are stored. */
export function useWalkOffered(ready: boolean, i: Walk & { s: PlanInput['s']; entry: PlanInput['entry'] | undefined; profile: PlanInput['profile'] | undefined; langs: PlanInput['langs'] }): boolean | undefined {
  const [offered, setOffered] = useState<boolean | undefined>();
  const { s, entry, profile, langs, lang, context, place } = i;
  useEffect(() => {
    if (!ready || !entry || !profile) return;
    let live = true;
    void walkHasItems({ s, entry, profile, langs, lang, context, ...(place ? { place } : {}) }).then((x) => live && setOffered(x));
    return () => {
      live = false;
    };
  }, [ready, entry, profile?.id, lang, context, place]);
  return offered;
}
