// The active profile and its pack settings, loaded from the core DB.
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ProfileLangRow, ProfileRow } from '@lw/core';
import { useServices } from './services';

export interface ProfileState {
  loading: boolean;
  profile?: ProfileRow;
  langs: ProfileLangRow[];
  reload(): Promise<void>;
}

export const ProfileContext = createContext<ProfileState | null>(null);
export function useProfile(): ProfileState {
  const p = useContext(ProfileContext);
  if (!p) throw new Error('ProfileContext missing');
  return p;
}

export function useProfileLoader(): ProfileState {
  const { repos, packs } = useServices();
  const packOrder = packs.map((p) => p.pack.manifest.lang);
  const [state, setState] = useState<Omit<ProfileState, 'reload'>>({ loading: true, langs: [] });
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
    setState({ loading: false, ...(profile && !profile.deletedAt ? { profile } : {}), langs });
  }, [repos, packs]);
  useEffect(() => {
    void reload();
  }, [reload]);
  return { ...state, reload };
}
