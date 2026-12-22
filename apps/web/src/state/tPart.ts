// A screen group's own strings (ADR-0103): English ships with the group's chunk, the other UI languages load on top, and
// a key the part does not hold is answered by the main catalog. Keeps the start-up catalog small (UI_SPEC §10).
import { useEffect, useState } from 'react';
import type { MessageKey } from '../i18n';
import { fillMessage } from '../i18n/format';
import { useI18n } from './i18n';

export type TPart<K extends string> = (key: K | MessageKey, vars?: Record<string, string | number>) => string;

export function makeUsePart<K extends string>(en: Record<K, string>, load: (lang: string) => Promise<Record<K, string>>): () => TPart<K> {
  const cache = new Map<string, Promise<Record<K, string>>>();
  return function usePart() {
    const { lang, t } = useI18n();
    const [cat, setCat] = useState<Partial<Record<K, string>>>(en);
    useEffect(() => {
      let live = true;
      let p = cache.get(lang);
      if (!p) {
        p = load(lang).catch((e: unknown) => {
          cache.delete(lang);
          throw e;
        });
        cache.set(lang, p);
      }
      void p.then(
        (c) => live && setCat(c),
        () => undefined,
      );
      return () => {
        live = false;
      };
    }, [lang]);
    return (key, vars) => (key in en ? fillMessage(cat[key as K] ?? en[key as K], vars, lang) : t(key as MessageKey, vars));
  };
}
