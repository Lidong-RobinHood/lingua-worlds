// True when a speech-recognition provider is set up for this profile (the speech check needs one). The microphone
// control itself is features/speech/SpeakBox (ADR-0055).
import { useEffect, useState } from 'react';
import { useProfile } from '../../state/profile';
import { useServices } from '../../state/services';

export function useSttUsable(lang: string): boolean {
  const { ai } = useServices();
  const { profile } = useProfile();
  const [usable, setUsable] = useState(false);
  useEffect(() => {
    if (!profile) return;
    let live = true;
    void ai.resolveStt(profile.id, lang).then((r) => live && setUsable(r.kind !== 'none'));
    return () => {
      live = false;
    };
  }, [ai, profile, lang]);
  return usable;
}
