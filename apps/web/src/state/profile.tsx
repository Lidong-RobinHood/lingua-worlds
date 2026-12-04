// The active profile and its pack settings, loaded from the core DB.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ProfileLangRow, ProfileRow } from '@lw/core';
import { useServices } from './services';

export interface ProfileState {
  loading: boolean;
  profile?: ProfileRow;
  langs: ProfileLangRow[];
  /** Enabled study languages (trial packs stay apart, ADR-0029). */
  study: ProfileLangRow[];
  /** THE language in use (ADR-0048 addendum 2): one stored choice that every tab, list and the world follow. Always an
   * enabled study language (the first one when the stored choice is gone); undefined only without a study language. */
  currentLang?: string;
  /** Stores the choice (setting `currentLang`); the App adds the navigation to that language's last place. */
  setCurrentLang(lang: string): void;
  /** Last hub route per language (setting `langPlace`): switching back to a language returns to where it was left. */
  /** Switches the whole app to another study language and returns to that language's last place (set by the App). */
  switchLang?(lang: string): void;
  placeOf(lang: string): string | undefined;
  rememberPlace(lang: string, path: string): void;
  reload(): Promise<void>;
}

export const ProfileContext = createContext<ProfileState | null>(null);
export function useProfile(): ProfileState {
  const p = useContext(ProfileContext);
  if (!p) throw new Error('ProfileContext missing');
  return p;
}

export function useProfileLoader(): ProfileState {
  const { repos, packs, clock } = useServices();
  const packOrder = packs.map((p) => p.pack.manifest.lang);
  const [state, setState] = useState<Pick<ProfileState, 'loading' | 'profile' | 'langs'>>({ loading: true, langs: [] });
  const [chosen, setChosen] = useState<string | undefined>();
  const places = useRef<Record<string, string>>({});
  const reload = useCallback(async () => {
    let id = await repos.core.getMeta<string>('activeProfileId');
    if (!id) {
      // after a restore on a new device the device-specific meta is empty: take the first profile
      id = (await repos.core.listProfiles()).find((p) => !p.deletedAt)?.id;
      if (id) await repos.core.setMeta('activeProfileId', id);
    }
    const profile = id ? await repos.core.getProfile(id) : undefined;
    const order = (l: string) => {
      const i = packOrder.indexOf(l);
      return i < 0 ? packOrder.length : i;
    };
    const langs = profile ? (await repos.core.listProfileLangs(profile.id)).filter((l) => !l.deletedAt).sort((a, b) => order(a.lang) - order(b.lang)) : [];
    if (profile) {
      // the older Today-only choice (setting `home`) seeds the app-wide one
      const [cur, home, place] = await Promise.all([repos.core.getSetting<string>(profile.id, 'currentLang'), repos.core.getSetting<{ lang?: string }>(profile.id, 'home'), repos.core.getSetting<Record<string, string>>(profile.id, 'langPlace')]);
      setChosen((c) => c ?? cur ?? home?.lang);
      places.current = { ...place, ...places.current };
    }
    setState({ loading: false, ...(profile && !profile.deletedAt ? { profile } : {}), langs });
  }, [repos, packs]);
  useEffect(() => {
    void reload();
  }, [reload]);
  const profileId = state.profile?.id;
  const put = useCallback((key: string, value: unknown) => void (profileId && repos.core.putSetting({ profileId, key, value, updatedAt: clock.now().getTime() })), [repos, clock, profileId]);
  const setCurrentLang = useCallback(
    (lang: string) => {
      setChosen(lang);
      put('currentLang', lang);
    },
    [put],
  );
  const rememberPlace = useCallback(
    (lang: string, path: string) => {
      if (places.current[lang] === path) return;
      places.current = { ...places.current, [lang]: path };
      put('langPlace', places.current);
    },
    [put],
  );
  const placeOf = useCallback((lang: string) => places.current[lang], []);
  return useMemo(() => {
    const study = state.langs.filter((l) => l.enabled && l.role === 'study');
    const currentLang = study.find((l) => l.lang === chosen)?.lang ?? study[0]?.lang;
    return { ...state, study, ...(currentLang ? { currentLang } : {}), setCurrentLang, placeOf, rememberPlace, reload };
  }, [state, chosen, setCurrentLang, placeOf, rememberPlace, reload]);
}
