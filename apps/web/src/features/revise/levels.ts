// ADR-0108 (UI_SPEC §3.19a): the levels a pack declares (its Library's own labels, never from code) and the level the
// learner last chose per language (setting `reviseLevel:<lang>`; null = all levels).
import { useEffect, useState } from 'react';
import type { LibraryLevelBand } from '@lw/core';
import type { PackEntry, Services } from '../../state/services';

/** `undefined` while loading, `null` when the pack has no levels (no pill, no level round). */
export function usePackLevels(entry: PackEntry | undefined): LibraryLevelBand[] | null | undefined {
  const [state, setState] = useState<{ entry: PackEntry; levels: LibraryLevelBand[] | null }>();
  useEffect(() => {
    if (!entry) return;
    let live = true;
    const library = entry.pack.library;
    void Promise.resolve(library ? (library.levels?.() ?? library.load().then((l) => l.levels)) : null).then(
      (levels) => live && setState({ entry, levels: levels?.length ? [...levels].sort((a, b) => a.upTo - b.upTo) : null }),
      () => live && setState({ entry, levels: null }),
    );
    return () => {
      live = false;
    };
  }, [entry]);
  return state && state.entry === entry ? state.levels : undefined;
}

const key = (lang: string) => `reviseLevel:${lang}`;

/** The remembered choice: `undefined` while it is read (nothing is drawn for the wrong level first). */
export function useReviseLevel(s: Services, profileId: string | undefined, lang: string | undefined): [string | null | undefined, (level: string | null) => void] {
  const [state, setState] = useState<{ lang: string; level: string | null }>();
  useEffect(() => {
    if (!profileId || !lang) return;
    let live = true;
    void s.repos.core.getSetting<string | null>(profileId, key(lang)).then(
      (v) => live && setState({ lang, level: typeof v === 'string' ? v : null }),
      () => live && setState({ lang, level: null }),
    );
    return () => {
      live = false;
    };
  }, [s, profileId, lang]);
  const set = (level: string | null) => {
    if (!profileId || !lang) return;
    setState({ lang, level });
    void s.repos.core.putSetting({ profileId, key: key(lang), value: level, updatedAt: s.clock.now().getTime() });
  };
  return [state && state.lang === lang ? state.level : undefined, set];
}
