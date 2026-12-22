// The Practice and Library tab strings (ADR-0101): English ships with the tab's chunk; the other UI languages load on top of it,
// once per language (the same pattern as the speaking control's strings).
import { useEffect, useState } from 'react';
import { loadShelfCatalog } from '../../i18n';
import { shelfEn, type ShelfKey } from '../../i18n/shelf';
import { fillMessage } from '../../i18n/format';
import { useI18n } from '../../state/i18n';

export type TShelf = (key: ShelfKey, vars?: Record<string, string | number>) => string;
const make =
  (cat: Partial<Record<ShelfKey, string>>): TShelf =>
  (k, vars) =>
    fillMessage(cat[k] ?? shelfEn[k] ?? k, vars);
const cache = new Map<string, Promise<Record<ShelfKey, string>>>();

export function useTShelf(): TShelf {
  const { lang } = useI18n();
  const [t, setT] = useState<TShelf>(() => make(shelfEn));
  useEffect(() => {
    let live = true;
    let p = cache.get(lang);
    if (!p) {
      p = loadShelfCatalog(lang).catch((e: unknown) => {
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
