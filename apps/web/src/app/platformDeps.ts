// What the platform hands to the composition root (compose.ts) and, from there, to the AI composition (aiCompose.ts).
import type { ClipPlayer, EpisodePlayer, Clock, Http, FilePort, Recorder, Rng, Sha256Hex, StoragePersistence, AppearancePort, PagePort, Sfx, TTS, ExternalLinks, ContentRemote } from '@lw/core';
import type { DexieRepos } from '@lw/providers';
import type { Services } from '../state/services';

export interface PlatformDeps {
  repos: DexieRepos;
  clock: Clock;
  rng: Rng;
  sha: Sha256Hex;
  files: FilePort;
  clips: ClipPlayer;
  episodePlayer: EpisodePlayer;
  persistence: StoragePersistence;
  deviceUiLangs: string[];
  deviceRegion(): string | undefined;
  deleteAll(): Promise<void>;
  reload(): void;
  savePref(key: string, value: string): void;
  updateReady: Services['updateReady'];
  /** The only network path (FetchHttp with the request log, PRIVACY P7). */
  http: Http;
  /** Push-to-talk microphone (MediaRecorder); absent where the platform has none. */
  recorder?: Recorder;
  /** Root theming attributes and world transitions (UI_SPEC §4). */
  appearance: AppearancePort;
  /** Reward sounds (ADR-0048; WebAudio, off by default). */
  sfx: Sfx;
  /** Device voice for words without a pack clip (ARCHITECTURE §3.3 BrowserTTS; local voices only). */
  tts?: Pick<TTS, 'listVoices' | 'speak'>;
  /** ADR-0104: page visibility and device preferences (call screen). */
  page?: PagePort;
  /** Connectivity for the offline badge. */
  online?: Services['online'];
  /** ADR-0097: where the hosted course sentences are read from (the app's own static files). */
  content?: ContentRemote;
  /** ADR-0058: external links of the Library corner (default: the browser adapter). */
  links?: ExternalLinks;
}
