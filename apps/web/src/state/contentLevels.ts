// Learner verification, finding 9: which of its own levels a pack's installed content covers, derived from the unit
// difficulties against the manifest levels (generic; no language data here). Loads the pack's seed content once.
import { useEffect, useState } from 'react';
import { contentLevels } from '@lw/core';
import type { PackEntry } from './services';

const cache = new Map<string, Promise<{ from: number; to: number } | undefined>>();

export function useContentLevels(entry: PackEntry | undefined): { from: number; to: number } | undefined {
  const [span, setSpan] = useState<{ from: number; to: number } | undefined>();
  useEffect(() => {
    if (!entry) return;
    const key = `${entry.pack.manifest.lang}|${entry.contentVersion}`;
    let p = cache.get(key);
    if (!p) {
      p = (entry.loadUnits ? entry.loadUnits() : entry.loadContent().then((c) => c.units))
        .then((units) => contentLevels(entry.pack.manifest.levels, (units as { difficulty?: unknown }[]).flatMap((u) => (typeof u.difficulty === 'number' ? [u.difficulty] : []))))
        .catch(() => undefined);
      cache.set(key, p);
    }
    let live = true;
    void p.then((x) => live && setSpan(x));
    return () => {
      live = false;
    };
  }, [entry]);
  return span;
}
