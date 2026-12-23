// UI_SPEC §3.17a Library data: the pack's lazy reference (cached per language for the app's lifetime), the learner's
// unit statuses (read-only, re-read on every open) and the Library's own UI strings (loaded with the screen).
import { createContext, useContext, useEffect, useState } from 'react';
import type { ContentContextRow, PackLibrary, UnitMasteryState } from '@lw/core';
import { loadLibraryCatalog } from '../../i18n';
import { libraryEn, type LibraryKey } from '../../i18n/library';
import { fillMessage } from '../../i18n/format';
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
const fill = (s: string, vars?: Record<string, string | number>) => fillMessage(s, vars);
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
export async function practiceContexts(s: Services, lang: string, unitId: string, max = 3, fetch = true): Promise<ContentContextRow[]> {
  // ADR-0097: a list (fetch = false) only shows what the device holds; one opened entry fetches its sentences (none offline)
  const rows = await (await s.repos.lang(lang)).contextsForUnit(unitId, { fetch }).catch(() => [] as ContentContextRow[]);
  return rows.filter((c) => !c.heldOut && !(c.heldOutFor && c.heldOutFor.length > 0)).slice(0, max);
}

/** The first gloss in the learner's language order; `lang` goes on the node. */
export function pickGloss(map: Record<string, string> | undefined, order: readonly string[]): { lang: string; text: string } | undefined {
  if (!map) return undefined;
  const l = order.find((x) => map[x]) ?? Object.keys(map).find((x) => map[x]);
  return l ? { lang: l, text: map[l]! } : undefined;
}

/**
 * Learner check S2-3: what a grammar entry is called in the app language (order[0]). A target-language pattern (ja)
 * stays the title with its meaning under it; an English curriculum name (fr/es, `lib.formLang`) gives way to the
 * meaning in the app language. Without a translation the English name stays, and `onlyIn` says so (no silent English).
 */
export function grammarTitle(g: { form: string; formGloss?: Record<string, string>; gloss?: Record<string, string> }, lib: { formLang?: string }, order: readonly string[]): { title: { text: string; lang?: string }; sub?: { text: string; lang: string }; onlyIn?: string } {
  const ui = order[0];
  const gl = pickGloss(g.gloss, order);
  const fg = ui ? g.formGloss?.[ui] : undefined;
  if (fg) return { title: { text: fg, lang: ui! }, ...(gl && !lib.formLang ? { sub: { text: gl.text, lang: gl.lang } } : {}) };
  if (!lib.formLang) return { title: { text: g.form }, ...(gl ? { sub: { text: gl.text, lang: gl.lang } } : {}) };
  if (lib.formLang === ui) return { title: { text: g.form, lang: lib.formLang }, ...(gl && gl.text !== g.form ? { sub: { text: gl.text, lang: gl.lang } } : {}) };
  if (gl && gl.lang === ui) return { title: { text: gl.text, lang: gl.lang } };
  return { title: { text: g.form, lang: lib.formLang }, onlyIn: lib.formLang };
}

/** A section name in the app language; else its source name, with the language it is in (`onlyIn`). */
export function clusterTitle(c: { name: string; nameGloss?: Record<string, string> } | undefined, notesLang: string, order: readonly string[], fallback: string): { text: string; lang: string; onlyIn?: string } {
  if (!c) return { text: fallback, lang: notesLang };
  const gl = c.nameGloss && order[0] && c.nameGloss[order[0]] ? { text: c.nameGloss[order[0]]!, lang: order[0]! } : undefined;
  if (gl) return gl;
  return { text: c.name, lang: notesLang, ...(notesLang !== order[0] ? { onlyIn: notesLang } : {}) };
}

/** "?tab=…&level=…" from a record (empty values dropped). */
export function queryString(q: Record<string, string | undefined>): string {
  const parts = Object.entries(q)
    .filter(([, v]) => v)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v!)}`);
  return parts.length ? `?${parts.join('&')}` : '';
}
