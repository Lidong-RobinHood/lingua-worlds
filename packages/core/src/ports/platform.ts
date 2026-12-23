// ARCHITECTURE §7 platform ports. Implemented in packages/providers.
import type { AbortSignalLike, BlobLike, FileLike } from './binary';

export interface Clock {
  now(): Date;
  /** "YYYY-MM-DD" of the local day, with the day starting at DAY_START_HOUR. */
  localDayKey(d: Date): string;
  /** Local wall-clock hour 0–23 (§26.5); adapters provide it, core falls back to UTC hours. */
  localHour?(d: Date): number;
}

/** Seeded, deterministic in tests. */
export interface Rng {
  next(): number; // [0, 1)
  fork(label: string): Rng;
}

export interface HttpRequest {
  url: string;
  method: 'GET' | 'POST';
  headers?: Record<string, string>;
  body?: string | BlobLike;
  signal?: AbortSignalLike;
  /** Why the request is made; shown in Settings → Privacy → Network log. */
  purpose: string;
  providerId?: string;
}
export interface HttpResponse {
  status: number;
  ok: boolean;
  headers: Record<string, string>;
  text(): Promise<string>;
  json<T = unknown>(): Promise<T>;
  blob(): Promise<BlobLike>;
}
/** The ONLY network path. Every call appends to the local request log. */
export interface Http {
  request(req: HttpRequest): Promise<HttpResponse>;
}

export interface KeyVault {
  get(providerId: string): Promise<string | undefined>;
  set(providerId: string, key: string): Promise<void>;
  remove(providerId: string): Promise<void>;
  lock(): Promise<void>;
  unlock(passphrase?: string): Promise<boolean>;
  isPassphraseProtected(): Promise<boolean>;
}

/** ADR-0058: opens an external page in the system browser, only from a learner's tap (no prefetch, no embed). The
 * adapter refuses anything but an https link; nothing is fetched by the app itself. */
export interface ExternalLinks {
  open(url: string): boolean;
}

export interface StoragePersistence {
  persist(): Promise<boolean>;
  persisted(): Promise<boolean>;
  estimate(): Promise<{ usage: number; quota: number }>;
}

export interface FilePort {
  saveFile(name: string, data: BlobLike): Promise<'saved' | 'shared' | 'cancelled'>;
  pickFile(accept: string[]): Promise<FileLike | null>;
  share?(data: { text?: string; files?: FileLike[] }): Promise<boolean>;
}

export interface LocaleRegion {
  uiLanguages(): string[];
  region(): string | undefined;
  timeZone(): string;
  hemisphere(): 'N' | 'S';
}

/** Why the microphone could not start: the learner (or the system) refused, there is none, or it is busy. */
export type RecorderErrorCode = 'denied' | 'no-device' | 'busy' | 'unsupported' | 'unknown';
export class RecorderError extends Error {
  constructor(
    public readonly code: RecorderErrorCode,
    msg?: string,
  ) {
    super(msg ?? code);
  }
}

export interface Recorder {
  /** `onLevel` reports the input level (0–1) a few times a second while recording (live meter). Throws RecorderError. */
  start(opts?: { maxMs?: number; onLevel?(level: number): void }): Promise<void>;
  stop(): Promise<BlobLike>;
  isAvailable(): Promise<boolean>;
}

/** UI_SPEC §8, ADR-0048, ADR-0080: short reward sounds. On by default since ADR-0080 (a setting turns them off); never
 * on a miss, never in car mode, audio-only contexts or audio episodes. `combo` = the "N in a row" moment. */
/** ADR-0083: `chest` = a surprise chest opens (the train's drive along the rail is `drive()`, ADR-0083 addendum). */
export type SfxCue = 'correct' | 'combo' | 'notQuite' | 'complete' | 'tap' | 'chest';
export interface Sfx {
  /** Plays the cue if sounds are on and the platform can; never throws, never blocks the caller. A cue asked for
   * while the target-language voice is playing waits until the voice has finished (ADR-0080), so it never overlaps it. */
  play(cue: SfxCue): void;
  /** Drops any cue still waiting for the voice (call when the session moves to a new card), so a chime never plays
   * late over a later card or a miss. A newer play() drops older waiting cues as well. */
  cancel(): void;
  /** ADR-0082: the short sting of a new lesson card — `step` (0-based) of `total` planned cards; the pitch rises with
   * progress. Never over the target-language voice (skipped while it plays, never delayed), never in focus mode; it
   * also drops a cue still waiting, like cancel(). The caller decides where it is allowed (screen lessons, sound on). */
  card(step: number, total: number): void;
  /** ADR-0083 addendum (owner 17 Dec 2026): the night train drives along the rail for `seconds` — a soft rhythmic
   * clack-clack that follows the drive's speed and fades out, then a gentle arrival chime. Like the card sting it is
   * skipped (never delayed) while the target-language voice plays and in focus mode; cancel() stops it at once (the
   * learner left the screen). The caller decides where it is allowed (it really moves, reward sounds, full motion). */
  drive(seconds: number): void;
  setEnabled(on: boolean): void;
}

export interface WakeLock {
  acquire(): Promise<void>;
  release(): Promise<void>;
}

/** Minimal pack manifest view used by PackStore (full shape: LANGUAGE_PACK_SPEC §2). */
export interface PackIndex {
  id: string;
  lang: string;
  version: string;
  contentHash: string;
  shards: { id: string; path: string; bytes: number }[];
}

export interface PackStore {
  manifest(lang: string): Promise<PackIndex | null>;
  installShard(lang: string, shardId: string, onProgress?: (p: number) => void): Promise<void>;
  isInstalled(lang: string, shardId: string): Promise<boolean>;
  getJson<T>(lang: string, path: string): Promise<T>;
  getAudio(lang: string, clipHash: string): Promise<BlobLike | null>;
}

/** Plays one pre-rendered pack clip at a time (a single media element: iOS plays only after a tap). */
/** M3 listening/shadowing (UI_SPEC §3.6): speed 0.75–1.25× (pitch kept where the platform can) and an end callback. */
export interface PlayOpts {
  rate?: number;
  onEnded?(): void;
}
export interface ClipPlayer {
  /** Loads the pack's clip list (once); `has` answers for that pack only after it resolved. */
  prepare?(lang: string): Promise<void>;
  has(lang: string, clipHash: string): boolean;
  /** Resolves false when the clip is missing or the platform refused to play. */
  play(lang: string, clipHash: string, opts?: PlayOpts): Promise<boolean>;
  /** Plays a local recording (shadowing self-compare); absent where the platform cannot. Nothing is stored. */
  playBlob?(blob: BlobLike, opts?: PlayOpts): Promise<boolean>;
  /** Plays stored audio bytes (the journal's voice note, ADR-0056); absent where the platform cannot. */
  playBytes?(data: ArrayBuffer, mime: string, opts?: PlayOpts): Promise<boolean>;
  stop(): void;
  /** Playable URL of a bundled clip (the episode playlist uses it). */
  url(lang: string, clipHash: string): string | undefined;
  /** ADR-0104 (call screen): the loudness of a clip over time, 0..1 per 1/`CALL.envelopeFps` second, read from the recording itself (no audio graph
   *  is attached to the one shared element, so playback, the lock screen and the iPhone behave as before). Null when it cannot be read
   *  (offline without the clip, a codec the browser cannot decode): the caller then uses a plausible rhythm. */
  envelope?(lang: string, clipHash: string): Promise<readonly number[] | null>;
  /** Seconds played of the current clip; undefined when nothing plays. */
  position?(): number | undefined;
}

/** ADR-0104: what a screen may ask of the page without touching it (providers answer; core and features stay free of browser globals). */
export interface PagePort {
  /** The page is in the background (tab hidden, screen locked). */
  hidden(): boolean;
  subscribe(cb: (hidden: boolean) => void): () => void;
  /** A small device preference written by `Services.savePref` (undefined when never written or storage is blocked). */
  readPref(key: string): string | undefined;
  /** URL of a file the app hosts next to itself (`portraits/<lang>/<file>`), for the app's base path (golden rule 14). */
  assetUrl(path: string): string;
}

export interface EpisodeChapterAction {
  action: 'next' | 'previous';
  chapterIndex: number;
  atSec: number;
}
export interface RenderedEpisode {
  id: string;
  entries: { url: string; durSec: number; chapter: number }[];
  chapters: { title: string; subtitle?: string }[];
}
export interface EpisodePlayer {
  load(ep: RenderedEpisode): Promise<void>;
  play(): Promise<void>;
  pause(): void;
  seek(sec: number): void;
  onChapterAction(cb: (a: EpisodeChapterAction) => void): void;
  onPosition(cb: (sec: number) => void): void;
  onEnded(cb: () => void): void;
  strategy: 'playlist' | 'single-file'; // ADR-0016: playlist
  /** On-screen buttons take the same path as the headset (fires onChapterAction). */
  chapterAction(action: 'next' | 'previous'): void;
  seekChapter(chapterIndex: number): void;
  currentChapter(): number;
  position(): number;
  duration(): number;
  stop(): void;
}
