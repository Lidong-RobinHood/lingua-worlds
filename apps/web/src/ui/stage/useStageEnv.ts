// The app's look as the 3D kit needs it (ADR-0100): day or night (the learner's train choice or the phone's scheme,
// through the appearance port) and reduced motion — both asked of the existing port, not of the page. Re-reads when the
// learner switches or the phone does.
import { useEffect, useState } from 'react';
import { useServices } from '../../state/services';
import { useWorld } from '../../state/world';

export function useStageEnv(): { night: boolean; reduced: boolean } {
  const s = useServices();
  const { prefs } = useWorld();
  const [, tick] = useState(0);
  useEffect(() => s.appearance.subscribe(() => tick((n) => n + 1)), [s]);
  const r = s.appearance.resolve(prefs);
  return { night: r.mode === 'dark', reduced: r.motion === 'reduced' };
}
