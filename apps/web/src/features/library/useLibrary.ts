// UI_SPEC §3.17a Library data: the pack's lazy reference (cached per language for the app's lifetime), the learner's
// unit statuses (read-only, re-read on every open) and the Library's own UI strings (loaded with the screen).
import { createContext, useContext, useEffect, useState } from 'react';
import type { ContentContextRow, PackLibrary, UnitMasteryState } from '@lw/core';
import { loadLibraryCatalog } from '../../i18n';
import { libraryEn, type LibraryKey } from '../../i18n/library';
import type { PackEntry, Services } from '../../state/services';

const libCache = new Map<string, Promise<PackLibrary>>();
const catCache = new Map<string, Promise<Record<LibraryKey, string>>>();

function cached<T>(m: Map<string, Promise<T>>, key: string, load: () => Promise<T>): Promise<T> {
  let p = m.get(key);
  if (!p) {
    // a failed load (offline chunk, new deploy) is not remembered: "Try again" loads afresh
    p = load().catch((e: unknown) => {
      m.delete(key);
      throw e;
    });
    m.set(key, p);
  }
  return p;
}

export type TLib = (key: LibraryKey, vars?: Record<string, string | number>) => string;
const fill = (s: string, vars?: Record<string, string | number>) => (vars ? s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : s);
/** English (the reference) ships with the Library chunk; other UI languages load on top of it. */
export const makeTLib = (cat: Partial<Record<LibraryKey, string>>): TLib => (k, vars) => fill(cat[k] ?? libraryEn[k] ?? k, vars);
export const LibI18nContext = createContext<TLib>(makeTLib(libraryEn));
export const useTLib = () => useContext(LibI18nContext);

export interface LibraryState {
  status: 'loading' | 'ready' | 'failed' | 'none';
  lib?: PackLibrary;
  statuses: Map<string, UnitMasteryState>;
  tLib: TLib;
  retry(): void;
}

export function useLibrary(s: Services, entry: PackEntry | undefined, profileId: string | undefined, uiLang: string): LibraryState {
  const [tick, setTick] = useState(0);
  const [state, setState] = useState<Omit<LibraryState, 'retry' | 'tLib'>>({ status: 'loading', statuses: new Map() });
  const [tLib, setTLib] = useState<TLib>(() => makeTLib(libraryEn));
  useEffect(() => {
    let live = true;
    void cached(catCache, uiLang, () => loadLibraryCatalog(uiLang)).then(
      (cat) => live && setTLib(() => makeTLib(cat)),
      () => undefined, // English stays
    );
    return () => {
      live = false;
    };
  }, [uiLang, tick]);
  const lang = entry?.pack.manifest.lang;
  useEffect(() => {
    const library = entry?.pack.library;
    if (!lang || !profileId) return;
    if (!library) {
      setState({ status: 'none', statuses: new Map() });
      return;
    }
    let live = true;
    setState((st) => ({ ...st, status: st.lib ? st.status : 'loading' }));
    void Promise.all([
      cached(libCache, lang, () => library.load()),
      s.runner.unitStatuses({ profileId, lang }),
      s.clips.prepare?.(lang),
    ]).then(
      ([lib, st]) => {
        if (live) setState({ status: 'ready', lib, statuses: new Map(Object.entries(st)) });
      },
      () => live && setState({ status: 'failed', statuses: new Map() }),
    );
    return () => {
      live = false;
    };
  }, [s, entry, lang, profileId, tick]);
  return { ...state, tLib, retry: () => setTick((n) => n + 1) };
}

/** Practice contexts of a course unit: never the held-out ones (those are reserved for audits and transfer, §5). */
export async function practiceContexts(s: Services, lang: string, unitId: string, max = 3): Promise<ContentContextRow[]> {
  const rows = await (await s.repos.lang(lang)).contextsForUnit(unitId);
  return rows.filter((c) => !c.heldOut && !(c.heldOutFor && c.heldOutFor.length > 0)).slice(0, max);
}

/** The first gloss in the learner's language order; `lang` goes on the node. */
export function pickGloss(map: Record<string, string> | undefined, order: readonly string[]): { lang: string; text: string } | undefined {
  if (!map) return undefined;
  const l = order.find((x) => map[x]) ?? Object.keys(map).find((x) => map[x]);
  return l ? { lang: l, text: map[l]! } : undefined;
}

/** "?tab=…&level=…" from a record (empty values dropped). */
export function queryString(q: Record<string, string | undefined>): string {
  const parts = Object.entries(q)
    .filter(([, v]) => v)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v!)}`);
  return parts.length ? `?${parts.join('&')}` : '';
}
