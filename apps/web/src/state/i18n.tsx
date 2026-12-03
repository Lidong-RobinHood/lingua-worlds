// t(key, vars) over the active UI catalog; {name} placeholders.
import { createContext, useContext } from 'react';
import type { MessageKey } from '../i18n';

export type T = (key: MessageKey, vars?: Record<string, string | number>) => string;

export function makeT(catalog: Record<MessageKey, string>, fallback: Record<MessageKey, string>): T {
  return (key, vars) => {
    const s = catalog[key] ?? fallback[key] ?? key;
    return vars ? s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : s;
  };
}

export interface I18n {
  lang: string;
  t: T;
  setLang(lang: string): void;
}
export const I18nContext = createContext<I18n | null>(null);
export function useI18n(): I18n {
  const i = useContext(I18nContext);
  if (!i) throw new Error('I18nContext missing');
  return i;
}

/** Native name of a language code, in the UI language (Intl, no data files). */
export function languageName(code: string, uiLang: string): string {
  try {
    return new Intl.DisplayNames([uiLang], { type: 'language' }).of(code) ?? code;
  } catch {
    return code;
  }
}
