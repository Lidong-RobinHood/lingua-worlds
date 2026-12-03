// Composition-root output handed to the UI (ARCHITECTURE §5: features never construct adapters).
import { createContext, useContext } from 'react';
import type { BackupService, ClipPlayer, CommuteService, FunService, MockExamService, EpisodePlayer, FloorContent, Clock, FilePort, LanguagePack, PlacementService, Repos, Rng, SeedRunner, Sha256Hex, StoragePersistence } from '@lw/core';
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
  backup: BackupService;
  /** §18 plateau, §22 quests and collectibles, culture shelf (M6). */
  fun: FunService;
  /** UI_SPEC §3.15 practice mock: MC only here, 'mock' events (weight 0.3), never FSRS or mastery (M6). */
  mockExam: MockExamService;
  /** device region for the culture calendar (ADR-0010); the per-pack override wins. */
  deviceRegion(): string | undefined;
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
