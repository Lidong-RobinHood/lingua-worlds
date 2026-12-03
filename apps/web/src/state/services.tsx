// Composition-root output handed to the UI (ARCHITECTURE §5: features never construct adapters).
import { createContext, useContext } from 'react';
import type { AppearancePort, BackupService, ClipPlayer, CommuteService, EpisodePlayer, FloorContent, Clock, FilePort, LanguagePack, PlacementService, ReaderService, Recorder, Repos, Rng, SeedRunner, Sha256Hex, StoragePersistence } from '@lw/core';
import type { AiFacade } from '../app/aiFacade';
import type { MessageKey } from '../i18n';

export interface PackEntry {
  pack: LanguagePack;
  /** Bundled content version (replaces c_* when it changes). */
  contentVersion: string;
  loadContent(): Promise<{ units: unknown[]; contexts: unknown[] }>;
  /** Floor starter set (ALGORITHMS §9); audio is kept only for clips this build actually bundles. */
  loadFloor(): Promise<FloorContent>;
}

export interface Nav {
  path: string;
  go(path: string, opts?: { replace?: boolean }): void;
}

export interface Services {
  appVersion: string;
  repos: Repos;
  clock: Clock;
  rng: Rng;
  sha: Sha256Hex;
  files: FilePort;
  clips: ClipPlayer;
  persistence: StoragePersistence;
  runner: SeedRunner;
  /** §6.4 placement and §26.2 challenges (M4). */
  placement: PlacementService;
  /** §12 commute episodes (M2b). */
  commute: CommuteService;
  episodePlayer: EpisodePlayer;
  /** M3 reader, capture inbox, dictation evidence (UI_SPEC §3.5, §3.6, §3.10). */
  reader: ReaderService;
  backup: BackupService;
  packs: PackEntry[];
  catalogs: Record<string, Record<MessageKey, string>>;
  uiLangs: string[];
  deviceUiLangs: string[];
  credits: string;
  deleteAll(): Promise<void>;
  reload(): void;
  savePref(key: string, value: string): void;
  /** Set when the service worker has a new version waiting (registerType 'prompt'). */
  updateReady: { subscribe(cb: (ready: boolean) => void): () => void; apply(): void };
  /** M5: optional AI providers (Settings → AI); nothing is sent without enable + consent + a learner action. */
  ai: AiFacade;
  /** Push-to-talk microphone, when the platform has one. */
  recorder?: Recorder;
  /** M3 worlds: root attributes and world transitions (UI_SPEC §4.1, §4.5). */
  appearance: AppearancePort;
}

export const ServicesContext = createContext<Services | null>(null);

export function useServices(): Services {
  const s = useContext(ServicesContext);
  if (!s) throw new Error('ServicesContext missing');
  return s;
}

export function usePack(lang: string): PackEntry | undefined {
  return useServices().packs.find((p) => p.pack.manifest.lang === lang);
}
