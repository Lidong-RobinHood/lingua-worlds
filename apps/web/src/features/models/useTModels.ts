// The model list's own strings (ADR-0095): English ships with the list's chunk; the other UI languages load on top.
import { useEffect, useState } from 'react';
import { loadModelsCatalog } from '../../i18n';
import { modelsEn, type ModelsKey } from '../../i18n/models';
import { fillMessage } from '../../i18n/format';
import { useI18n } from '../../state/i18n';

export type { ModelsKey };
export type TModels = (key: ModelsKey, vars?: Record<string, string | number>) => string;
const make = (cat: Partial<Record<ModelsKey, string>>): TModels => (k, vars) => fillMessage(cat[k] ?? modelsEn[k] ?? k, vars);
const cache = new Map<string, Promise<Record<ModelsKey, string>>>();

export function useTModels(): TModels {
  const { lang } = useI18n();
  const [t, setT] = useState<TModels>(() => make(modelsEn));
  useEffect(() => {
    let live = true;
    let p = cache.get(lang);
    if (!p) {
      p = loadModelsCatalog(lang).catch((e: unknown) => {
        cache.delete(lang);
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
