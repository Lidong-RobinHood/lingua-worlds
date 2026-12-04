// ADR-0055: does this device have any way to speak (a recogniser or at least a microphone to record with)?
// A light hook for screens that only decide whether to show a microphone button; the control itself, its strings
// and the speech adapters stay in their own lazy chunks.
import { useEffect, useState } from 'react';
import { useProfile } from '../../state/profile';
import { useServices } from '../../state/services';

/** `undefined` while unknown; never throws (no speech set-up → false). */
export function useMicrophone(bcp47: string | undefined): boolean | undefined {
  const { ai } = useServices();
  const { profile } = useProfile();
  const [mic, setMic] = useState<boolean | undefined>();
  const profileId = profile?.id;
  useEffect(() => {
    if (!profileId || !bcp47) return;
    let live = true;
    ai.speechRoute(profileId, bcp47).then(
      (r) => live && setMic(r.kind !== 'none'),
      () => live && setMic(false),
    );
    return () => {
      live = false;
    };
  }, [ai, profileId, bcp47]);
  return mic;
}
