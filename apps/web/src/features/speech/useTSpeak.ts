// The speaking control's own strings (ADR-0055): English ships with the control's chunk; the other UI languages
// load on top of it, once per language.
import { useEffect, useState } from 'react';
import { loadSpeechCatalog } from '../../i18n';
import { speechEn, type SpeechKey } from '../../i18n/speech';
import { useI18n } from '../../state/i18n';

export type { SpeechKey };
export type TSpeak = (key: SpeechKey, vars?: Record<string, string | number>) => string;
const fill = (s: string, vars?: Record<string, string | number>) => (vars ? s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : s);
const make = (cat: Partial<Record<SpeechKey, string>>): TSpeak => (k, vars) => fill(cat[k] ?? speechEn[k] ?? k, vars);
const cache = new Map<string, Promise<Record<SpeechKey, string>>>();

export function useTSpeak(): TSpeak {
  const { lang } = useI18n();
  const [t, setT] = useState<TSpeak>(() => make(speechEn));
  useEffect(() => {
    let live = true;
    let p = cache.get(lang);
    if (!p) {
      p = loadSpeechCatalog(lang).catch((e: unknown) => {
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
