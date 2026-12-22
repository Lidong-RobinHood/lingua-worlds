// The Revise strings (ADR-0096): English ships with the Revise chunk; the other UI languages load on top of it,
// once per language (the same pattern as the speaking control's strings).
import { useEffect, useState } from 'react';
import { loadReviseCatalog } from '../../i18n';
import { reviseEn, type ReviseKey } from '../../i18n/revise';
import { useI18n } from '../../state/i18n';

export type TRevise = (key: ReviseKey, vars?: Record<string, string | number>) => string;
const fill = (s: string, vars?: Record<string, string | number>) => (vars ? s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : s);
const make =
  (cat: Partial<Record<ReviseKey, string>>): TRevise =>
  (k, vars) =>
    fill(cat[k] ?? reviseEn[k] ?? k, vars);
const cache = new Map<string, Promise<Record<ReviseKey, string>>>();

export function useTRevise(): TRevise {
  const { lang } = useI18n();
  const [t, setT] = useState<TRevise>(() => make(reviseEn));
  useEffect(() => {
    let live = true;
    let p = cache.get(lang);
    if (!p) {
      p = loadReviseCatalog(lang).catch((e: unknown) => {
        cache.delete(lang); // offline chunk: English stays, the next mount tries again
        throw e;
      });
      cache.set(lang, p);
    }
    void p.then(
      (cat) => live && setT(() => make(cat)),
      () => undefined,
    );
    return () => {
      live = false;
    };
  }, [lang]);
  return t;
}
