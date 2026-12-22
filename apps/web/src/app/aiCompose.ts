// Composition of the AI facade (M5, PROMPTS §0.1): provider adapters, key vault, speech and model hosts. Loaded as one chunk
// on first use of an AI feature (UI_SPEC §10, ADR-0103); `aiLazy.ts` is the stand-in the app holds until then.
import { LocalModelError, PROVIDER_IDS } from '@lw/core';
import type { CallThrottle, LocalModelBuild, LocalModelEntry, LocalModelHost, LocalSpeechModel, OnDeviceModel, ProviderConfig, STT } from '@lw/core';
import { GeminiLLM, GroqLLM, MistralLLM, OpenRouterLLM, WebCryptoKeyVault } from '@lw/providers/cloud';
import type { AdapterDeps } from '@lw/providers/cloud';
import { createAiFacade } from './aiFacade';
import type { AiFacade, TestableLlm } from './aiFacade';
import type { PlatformDeps } from './platformDeps';

/** M5: provider adapters, key vault and the AI facade (PROMPTS §0.1). Adapters are built per call from config. */
export function composeAi(p: PlatformDeps, throttle: CallThrottle): AiFacade {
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
  return createAiFacade({ core: p.repos.core, clock: p.clock, vault, setVaultProfile: (id) => (vaultProfile = id), makeLlm, makeStt, throttle, localSpeech, recorderAvailable: async () => (p.recorder ? p.recorder.isAvailable() : false), onDevice, localModels });
}

