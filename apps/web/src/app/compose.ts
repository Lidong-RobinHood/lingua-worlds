// Composition root (ARCHITECTURE §5): the only place that knows the concrete packs and providers.
import { MAX_INTERVAL_DAYS, ENABLE_FUZZ, ENABLE_SHORT_TERM, LocalModelError, PROVIDER_IDS, RateLimiter, withAccepted } from '@lw/core';
import type { ContentContextRow, ContentRemote, ExternalLinks, PackAccept } from '@lw/core';
import type { ClipPlayer, EpisodePlayer, Clock, LocalModelBuild, LocalModelEntry, LocalModelHost, FloorContent, Http, LanguagePack, FilePort, LocalSpeechModel, OnDeviceModel, ProviderConfig, Recorder, Rng, STT, Sha256Hex, StoragePersistence, AppearancePort, Sfx, TTS } from '@lw/core';
import { GeminiLLM, GroqLLM, MistralLLM, OpenRouterLLM, WebCryptoKeyVault, WebExternalLinks } from '@lw/providers';
import type { AdapterDeps, DexieRepos } from '@lw/providers';
import { createAiFacade } from './aiFacade';
import { lazyService } from './lazyService';
import type { TestableLlm } from './aiFacade';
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

function packEntry(mod: PackModule, clips: ClipPlayer, content?: ContentRemote): PackEntry {
  const hostedVer = typeof __HOSTED_CONTENT__ === 'undefined' ? undefined : __HOSTED_CONTENT__[mod.pack.manifest.lang];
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
    ...(hostedVer && content ? { hosted: { ver: hostedVer, index: () => content.index(mod.pack.manifest.lang, hostedVer) } } : {}),
    async loadContent() {
      // ADR-0097: a hosted pack installs its units only (the sentences come in pieces, when a lesson needs them)
      if (hostedVer && content) return { units: await get('seed/units.json'), contexts: [] };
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
  /** ADR-0097: where the hosted course sentences are read from (the app's own static files). */
  content?: ContentRemote;
}

/** M5: provider adapters, key vault and the AI facade (PROMPTS §0.1). Adapters are built per call from config. */
function composeAi(p: PlatformDeps) {
  let vaultProfile = '';
  const vault = new WebCryptoKeyVault(p.repos.core.db, () => vaultProfile, { requirePassphrase: true, now: () => p.clock.now().getTime() });
  const deps = (model: string | undefined): AdapterDeps => ({ http: p.http, vault, ...(model ? { model } : {}) });
  const makeLlm = (cfg: ProviderConfig, model: string | undefined): TestableLlm | undefined => {
    switch (cfg.meta.id) {
      case PROVIDER_IDS.mistral:
        return new MistralLLM(deps(model));
      case PROVIDER_IDS.groq:
        return new GroqLLM(deps(model));
      case PROVIDER_IDS.openrouter:
        return new OpenRouterLLM(deps(model));
      case PROVIDER_IDS.gemini:
        return new GeminiLLM(deps(model));
      default:
        return undefined;
    }
  };
  // ADR-0055: the speech adapters (browser, cloud, on-device) and the recording decoder are one chunk that loads
  // with the first screen that has a microphone, not at start-up (UI_SPEC §10). The wrapper is ready before any tap:
  // the route is resolved (and the chunk loaded) when the microphone button is shown.
  const speech = () => import('@lw/providers/speech');
  type SpeechModule = Awaited<ReturnType<typeof speech>>;
  const rec = p.recorder ? { recorder: p.recorder } : {};
  const lazyStt = (cfg: ProviderConfig, make: (m: SpeechModule) => STT): STT => {
    let real: Promise<STT> | undefined;
    const get = () => (real ??= speech().then(make));
    return { meta: cfg.meta, caps: cfg.caps, isAvailable: async (lang) => (await get()).isAvailable(lang), start: async (opts, on) => (await get()).start(opts, on) };
  };
  const localSpeech: LocalSpeechModel = {
    status: async () => (await speech()).sharedWhisperEngine().status(),
    download: async (onProgress) => (await speech()).sharedWhisperEngine().download(onProgress),
    remove: async () => (await speech()).sharedWhisperEngine().remove(),
  };
  const makeStt = (cfg: ProviderConfig, model: string | undefined) => {
    switch (cfg.meta.id) {
      case PROVIDER_IDS.groqWhisper:
        return lazyStt(cfg, (m) => new m.GroqWhisperSTT({ ...deps(model), ...rec, toWav: (audio) => m.toWav16k(audio) }));
      case PROVIDER_IDS.whisperLocal:
        return lazyStt(cfg, (m) => new m.WhisperLocalSTT({ engine: m.sharedWhisperEngine(), ...rec, decode: (audio) => m.decodeToPcm16k(audio) }));
      case PROVIDER_IDS.webSpeech:
        return lazyStt(cfg, (m) => new m.WebSpeechSTT({ log: (row) => p.repos.core.appendRequestLog(row), now: () => p.clock.now().getTime() }));
      default:
        return undefined;
    }
  };
  // ADR-0066: the browser's built-in model is a small chunk loaded with Settings → AI or the first AI request
  const ondevice = () => import('@lw/providers/ondevice');
  let onDeviceModel: Promise<OnDeviceModel> | undefined;
  const model = () => (onDeviceModel ??= ondevice().then((m) => new m.BrowserOnDeviceModel({ log: (row) => p.repos.core.appendRequestLog(row), now: () => p.clock.now().getTime() })));
  const onDevice = {
    model: { status: async () => (await model()).status(), download: async (onProgress?: (x: number) => void) => (await model()).download(onProgress) } satisfies OnDeviceModel,
    llm: async () => new (await ondevice()).OnDeviceLLM(),
  };
  // ADR-0095: downloadable open models: own lazy chunk (the runtime and its worker are further chunks, loaded when a model is used)
  const localllm = () => import('@lw/providers/localllm');
  let realHost: ReturnType<Awaited<ReturnType<typeof localllm>>['createBrowserLocalModelHost']> | Promise<undefined> | undefined;
  const hostOf = async () => (realHost ??= (await localllm()).createBrowserLocalModelHost({ persist: async () => void (await p.persistence.persist()), log: (row) => p.repos.core.appendRequestLog(row), now: () => p.clock.now().getTime() }));
  const none = { webgpu: { available: false, shaderF16: false, maxBufferMb: 0 }, wasm: false };
  const localHost: LocalModelHost = {
    device: async () => (await hostOf())?.device() ?? none,
    isDownloaded: async (e, b) => (await (await hostOf())?.isDownloaded(e, b)) ?? false,
    download: async (e, b, onProgress, signal) => {
      const h = await hostOf();
      if (!h) throw new LocalModelError('unsupported');
      await h.download(e, b, onProgress, signal);
    },
    remove: async (e) => {
      const h = await hostOf();
      await h?.remove(e);
    },
    removeRuntime: async () => (await hostOf())?.removeRuntime(),
    unload: async () => (await hostOf())?.unload(),
  };
  const localModels = {
    host: localHost,
    llm: async (e: LocalModelEntry, b: LocalModelBuild) => {
      const h = await hostOf();
      if (!h) throw new LocalModelError('unsupported');
      return h.llm(e, b);
    },
  };
  return createAiFacade({ core: p.repos.core, clock: p.clock, vault, setVaultProfile: (id) => (vaultProfile = id), makeLlm, makeStt, throttle: new RateLimiter(p.clock), localSpeech, recorderAvailable: async () => (p.recorder ? p.recorder.isAvailable() : false), onDevice, localModels });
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
    packs: PACK_MODULES.map((m) => packEntry(m, p.clips, p.content)),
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
    ai: composeAi(p),
    appearance: p.appearance,
    sfx: p.sfx,
    ...(p.recorder ? { recorder: p.recorder } : {}),
    ...(p.tts ? { tts: p.tts } : {}),
    ...(p.online ? { online: p.online } : {}),
  };
}
