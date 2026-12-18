// The reward strings (ADR-0081): English ships with the reward chunk; the other UI languages load on top of it,
// once per language (the same pattern as the speaking control's strings).
import { useEffect, useState } from 'react';
import { loadRewardsCatalog } from '../../i18n';
import { rewardsEn, type RewardsKey } from '../../i18n/rewards';
import { useI18n } from '../../state/i18n';

export type TRewards = (key: RewardsKey, vars?: Record<string, string | number>) => string;
const fill = (s: string, vars?: Record<string, string | number>) => (vars ? s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : s);
const make =
  (cat: Partial<Record<RewardsKey, string>>): TRewards =>
  (k, vars) =>
    fill(cat[k] ?? rewardsEn[k] ?? k, vars);
const cache = new Map<string, Promise<Record<RewardsKey, string>>>();

export function useTRewards(): TRewards {
  const { lang } = useI18n();
  const [t, setT] = useState<TRewards>(() => make(rewardsEn));
  useEffect(() => {
    let live = true;
    let p = cache.get(lang);
    if (!p) {
      p = loadRewardsCatalog(lang).catch((e: unknown) => {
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
