// Composition-root output handed to the UI (ARCHITECTURE §5: features never construct adapters).
import { createContext, useContext } from 'react';
import type { CornerService, ExternalLinks, ShardIndex } from '@lw/core';
import type { BackupService, JourneyService, ClipPlayer, CommuteService, EpisodePlayer, FloorContent, Clock, FilePort, LanguagePack, PlacementService, ReaderService, Recorder, Repos, Rng, SeedRunner, Sha256Hex, StoragePersistence, FunService, MockExamService, QuizService, DrillService, AppearancePort, PagePort, Sfx, TTS } from '@lw/core';
import type { ThreadSource } from '@lw/core/tutor';
import type { AiFacade } from '../app/aiFacade';
import type { MessageKey } from '../i18n';

export interface PackEntry {
  pack: LanguagePack;
  /** Bundled content version (replaces c_* when it changes). */
  contentVersion: string;
  /** ADR-0097: a hosted pack returns its units only; the sentences are fetched in pieces (see `hosted`). */
  loadContent(): Promise<{ units: unknown[]; contexts: unknown[] }>;
  /** ADR-0097: the pack's sentences are hosted as small static pieces; `ver` names them, `index()` fetches the small index. */
  hosted?: { ver: string; index(): Promise<ShardIndex> };
  /** The units alone (no sentences): cheap to load before the pack is installed. */
  loadUnits?(): Promise<unknown[]>;
  /** Floor starter set (ALGORITHMS §9); audio is kept only for clips this build actually bundles. */
  loadFloor(): Promise<FloorContent>;
}

export interface Nav {
  path: string;
  go(path: string, opts?: { replace?: boolean }): void;
  /** A screen that must not be left silently (a running lesson) registers a guard: it gets the target path of a
   * browser back / hash change and returns false to stay (the route is restored and the screen asks). `undefined` clears. */
  guardLeave?(guard: ((to: string) => boolean) | undefined): void;
  /** Back to the top of the page without a route change (a screen that replaces another inside the same route, e.g. the
   * end of a lesson). The route change itself already does this. */
  toTop?(): void;
}

export interface Services {
  appVersion: string;
  repos: Repos;
  clock: Clock;
  rng: Rng;
  sha: Sha256Hex;
  files: FilePort;
  clips: ClipPlayer;
  /** ADR-0102: the hosted conversation threads (the app's own static files), loaded with the chat screen. */
  threads?: () => Promise<ThreadSource>;
  persistence: StoragePersistence;
  /** a lazy stand-in (compose.ts): only the async members are offered; `check` is synchronous, use `pack.check`. */
  runner: Omit<SeedRunner, 'check'>;
  /** §6.4 placement and §26.2 challenges (M4). */
  placement: PlacementService;
  /** §12 commute episodes (M2b). */
  commute: CommuteService;
  episodePlayer: EpisodePlayer;
  /** M3 reader, capture inbox, dictation evidence (UI_SPEC §3.5, §3.6, §3.10). */
  reader: ReaderService;
  backup: BackupService;
  /** §18 plateau, §22 quests and collectibles, culture shelf (M6). */
  fun: FunService;
  /** UI_SPEC §3.15 practice mock: MC only here, 'mock' events (weight 0.3), never FSRS or mastery (M6). */
  mockExam: MockExamService;
  /** ADR-0061 grammar quiz: 'quiz' events (Hard / Again at 0.5 on the unit's entry card), never mastery. */
  quiz: QuizService;
  /** ADR-0064 "Your mistakes", "Practise these" and the Library level rounds (normal reviews through the runner). */
  drill: DrillService;
  /** device region for the culture calendar (ADR-0010); the per-pack override wins. */
  deviceRegion(): string | undefined;
  packs: PackEntry[];
  /** Loaded UI catalogs (English always; others after `loadCatalog`). */
  catalogs: Record<string, Record<MessageKey, string>>;
  loadCatalog(lang: string): Promise<void>;
  uiLangs: string[];
  deviceUiLangs: string[];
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
  /** Device connectivity for the offline badge (shown only while offline); absent = always online. */
  online?: { get(): boolean; subscribe(cb: (online: boolean) => void): () => void };
  /** Reward sounds (ADR-0048): correct / not quite / complete / tap; silent unless Appearance → Sounds is on. */
  sfx: Sfx;
  /** ADR-0056 Journey shell: passport stamps, journal pages and the optional voice note (on-demand engine chunk). */
  journey: JourneyService;
  /** ADR-0058 Library corner: the learner's own AI-written articles (on-demand engine chunk). */
  corner: CornerService;
  /** ADR-0058: opens a corner card's link in the browser, only on a tap (adapter; https only, no prefetch). */
  links: ExternalLinks;
  /** ADR-0104: page visibility and a read of the small device preferences (the call screen pauses in the background and says its first-call line once). */
  page?: PagePort;
  /** Device voice for a word without a pack clip (word sheet, ADR-0052); local voices only, absent where there is none. */
  tts?: Pick<TTS, 'listVoices' | 'speak'>;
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
