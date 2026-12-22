// The AI screens' own strings (ADR-0097): English ships with the AI chunk, the other UI languages load on top; the main
// catalog answers the few keys it keeps (onboarding, the Settings entry row). Not part of the start-up catalog.
import { useEffect, useState } from 'react';
import { loadAiCatalog } from '../../i18n';
import type { MessageKey } from '../../i18n';
import { aiEn, type AiKey } from '../../i18n/ai';
import { fillMessage } from '../../i18n/format';
import { useI18n } from '../../state/i18n';

export type { AiKey };
export type TAi = (key: AiKey | MessageKey, vars?: Record<string, string | number>) => string;
const cache = new Map<string, Promise<Record<AiKey, string>>>();

export function useTAi(): TAi {
  const { lang, t } = useI18n();
  const [cat, setCat] = useState<Partial<Record<AiKey, string>>>(aiEn);
  useEffect(() => {
    let live = true;
    let p = cache.get(lang);
    if (!p) {
      p = loadAiCatalog(lang).catch((e: unknown) => {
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
  return (key, vars) => (key in aiEn ? fillMessage(cat[key as AiKey] ?? aiEn[key as AiKey], vars, lang) : t(key as MessageKey, vars));
}
