// The partner screens' own strings (ADR-0093): English ships with the chunk, the other UI languages load on top, once each.
import { useEffect, useState } from 'react';
import { loadTutorCatalog } from '../../i18n';
import { fillMessage } from '../../i18n/format';
import { tutorEn, type TutorKey } from '../../i18n/tutor';
import { useI18n } from '../../state/i18n';

export type { TutorKey };
export type TPartner = (key: TutorKey, vars?: Record<string, string | number>) => string;
const make = (cat: Partial<Record<TutorKey, string>>): TPartner => (k, vars) => fillMessage(cat[k] ?? tutorEn[k] ?? k, vars);
const cache = new Map<string, Promise<Record<TutorKey, string>>>();

export function useTPartner(): TPartner {
  const { lang } = useI18n();
  const [t, setT] = useState<TPartner>(() => make(tutorEn));
  useEffect(() => {
    let live = true;
    let p = cache.get(lang);
    if (!p) {
      p = loadTutorCatalog(lang).catch((e: unknown) => {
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
