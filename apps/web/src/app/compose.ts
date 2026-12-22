// Composition root (ARCHITECTURE §5): the only place that knows the concrete packs and providers.
import { MAX_INTERVAL_DAYS, ENABLE_FUZZ, ENABLE_SHORT_TERM, RateLimiter, withAccepted } from '@lw/core';
import type { ContentContextRow, ExternalLinks, PackAccept } from '@lw/core';
import type { ClipPlayer, EpisodePlayer, Clock, FloorContent, Http, LanguagePack, FilePort, Recorder, Rng, Sha256Hex, StoragePersistence, AppearancePort, Sfx, TTS } from '@lw/core';
import { WebExternalLinks } from '@lw/providers';
import type { DexieRepos } from '@lw/providers';
import { lazyAiFacade } from './aiLazy';
import { lazyService } from './lazyService';
import * as es from '@lw/pack-es';
import * as fr from '@lw/pack-fr';
import * as ja from '@lw/pack-ja';
import type { MessageKey } from '../i18n';
import { FALLBACK_CATALOG, FALLBACK_UI_LANG, UI_LANGS, loadCatalog } from '../i18n';
import type { PackEntry, Services } from '../state/services';

interface PackModule {
  pack: LanguagePack;
  contentVersion: string;
  seedFiles: Record<string, () => Promise<unknown>>;
}
const PACK_MODULES: PackModule[] = [ja, fr, es];

function packEntry(mod: PackModule, clips: ClipPlayer): PackEntry {
  const get = async (path: string) => {
    const m = (await mod.seedFiles[path]!()) as { default?: unknown[] } | unknown[];
    return (Array.isArray(m) ? m : (m.default ?? [])) as unknown[];
  };
  /** ADR-0063: the pack's accepted answers (gap readings and forms, context meanings), when it ships them */
  const accepted = async (): Promise<PackAccept | undefined> => {
    const load = mod.seedFiles['seed/accept.json'];
    if (!load) return undefined;
    const m = (await load()) as { default?: PackAccept } & PackAccept;
    return m.default ?? m;
  };
  return {
    pack: mod.pack,
    contentVersion: mod.contentVersion,
    async loadContent() {
      const [units, contexts, accept] = await Promise.all([get('seed/units.json'), get('seed/contexts.json'), accepted()]);
      return { units, contexts: withAccepted(contexts as ContentContextRow[], accept) };
    },
    loadUnits: () => get('seed/units.json'),
    async loadFloor() {
      const lang = mod.pack.manifest.lang;
      await clips.prepare?.(lang);
      const keep = <T extends { audio?: { clipHash: string } }>(xs: T[]): T[] => xs.map(({ audio, ...rest }) => (audio && clips.has(lang, audio.clipHash) ? { ...rest, audio } : rest) as T);
      const [scenes, natural, culture] = await Promise.all([get('floor/scenes.json'), get('floor/natural.json'), get('floor/culture.json')]);
      return { scenes: keep(scenes as FloorContent['scenes']), natural: keep(natural as FloorContent['natural']), culture: keep(culture as FloorContent['culture']) };
    },
  };
}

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
  /** Connectivity for the offline badge. */
  online?: Services['online'];
  /** ADR-0058: external links of the Library corner (default: the browser adapter). */
  links?: ExternalLinks;
}

export function compose(p: PlatformDeps): Services {
  // UI_SPEC §10: the engine (scheduler, session runner, services) is one chunk, requested here at once so it loads in
  // parallel with the first render; screens call it through async stand-ins.
  const loadEngine = () =>
    import('@lw/core/lazy').then((m) => {
      const sched = new m.SchedulerService({ maxIntervalDays: MAX_INTERVAL_DAYS, fuzz: ENABLE_FUZZ, shortTerm: ENABLE_SHORT_TERM });
      return { m, sched, runner: new m.SeedRunner(p.repos, sched, p.clock, p.rng) };
    });
  // started at once; a failed load (offline before the chunk was cached) is retried on the next use
  let enginePromise = loadEngine();
  enginePromise.catch(() => undefined);
  const engineNow = () =>
    enginePromise.catch(() => {
      enginePromise = loadEngine();
      return enginePromise;
    });
  const runner = lazyService(async () => (await engineNow()).runner);
  const throttle = new RateLimiter(p.clock);
  const catalogs: Record<string, Record<MessageKey, string>> = { [FALLBACK_UI_LANG]: FALLBACK_CATALOG };
  return {
    appVersion: __APP_VERSION__,
    repos: p.repos,
    clock: p.clock,
    rng: p.rng,
    sha: p.sha,
    files: p.files,
    clips: p.clips,
    persistence: p.persistence,
    runner,
    placement: lazyService(async () => { const e = await engineNow(); return new e.m.PlacementService(p.repos, e.runner, p.clock, p.rng); }),
    commute: lazyService(async () => { const e = await engineNow(); return new e.m.CommuteService(p.repos, e.sched, p.clock, p.rng); }),
    episodePlayer: p.episodePlayer,
    reader: lazyService(async () => { const e = await engineNow(); return new e.m.ReaderService(p.repos, e.sched, p.clock, p.rng, () => e.runner.deviceId()); }),
    backup: lazyService(async () => { const e = await engineNow(); return new e.m.BackupService(p.repos, e.sched, p.sha, p.clock, __APP_VERSION__); }),
    fun: lazyService(async () => new (await engineNow()).m.FunService(p.repos, p.clock, p.rng)),
    mockExam: lazyService(async () => { const e = await engineNow(); return new e.m.MockExamService(p.repos, p.clock, p.rng, () => e.runner.deviceId()); }),
    quiz: lazyService(async () => { const e = await engineNow(); return new e.m.QuizService(p.repos, e.sched, p.clock, p.rng, () => e.runner.deviceId()); }),
    drill: lazyService(async () => { const e = await engineNow(); return new e.m.DrillService(p.repos, e.runner, e.sched, p.clock, p.rng); }),
    journey: lazyService(async () => new (await engineNow()).m.JourneyService(p.repos, p.clock)),
    corner: lazyService(async () => new (await engineNow()).m.CornerService(p.repos, p.clock, p.rng)),
    links: p.links ?? new WebExternalLinks(),
    deviceRegion: p.deviceRegion,
    packs: PACK_MODULES.map((m) => packEntry(m, p.clips)),
    catalogs,
    async loadCatalog(lang: string) {
      catalogs[lang] ??= await loadCatalog(lang);
    },
    uiLangs: UI_LANGS,
    deviceUiLangs: p.deviceUiLangs,
    deleteAll: p.deleteAll,
    reload: p.reload,
    savePref: p.savePref,
    updateReady: p.updateReady,
    ai: lazyAiFacade(async () => (await import('./aiCompose')).composeAi(p, throttle), throttle),
    appearance: p.appearance,
    sfx: p.sfx,
    ...(p.recorder ? { recorder: p.recorder } : {}),
    ...(p.tts ? { tts: p.tts } : {}),
    ...(p.online ? { online: p.online } : {}),
  };
}
