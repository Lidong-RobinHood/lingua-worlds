// The small AI facade the UI uses (ROADMAP M5, PROMPTS §0.1, PRIVACY §3–§4). It only decides and wires; the
// adapters live in providers and the orchestration in core. Nothing here calls a provider by itself: every
// call starts from a learner action in a screen, after `resolveLlm`/`resolveStt` returned `ready`.
import { AI_CLOUD_ONLY_TASKS, AI_CLOUD_SETTINGS_KEY, AI_CONSENT_SETTINGS_KEY, AI_LOCAL_MODEL_SETTINGS_KEY, AI_ON_DEVICE_SETTINGS_KEY, FREE_KEY_GUIDE, LOCAL_MODELS, PROVIDERS, PROVIDER_IDS, aiSwitches, assessModel, configFor, gateChain, localModelById, localModelTakes, orderForTask, resolveChain, rowState, suggestedProviderConfigs, withConsent } from '@lw/core';
import type { requestWritingFeedback } from '@lw/core';
import type { SpeechFacade } from './speechFacade';
import type { AiSwitches, AiTask, Assessment, CallThrottle, DeviceProfile, LocalModelBuild, LocalModelEntry, LocalModelHost, LocalModelProgress, ModelRowState, ChainResolution, Clock, ConsentRecord, ConversationSession, CoreRepo, KeyVault, LLM, LocalSpeechModel, OnDeviceModel, OnDeviceModelState, ProviderConfig, ProviderConfigRow, ProviderErrorCode, STT, WritingRequest } from '@lw/core';

export type TestResult = { ok: true } | { ok: false; code: ProviderErrorCode; detail: string };
export type TestableLlm = LLM & { testConnection?(): Promise<TestResult> };

/**
 * `locked`: the chain is ready but the passphrase vault must be unlocked first (a learner prompt).
 * `download-needed` (ADR-0066): only the on-device model could do it, and the browser must fetch it first (a tap).
 */
export type AiResolution<T> = ChainResolution<T> | { kind: 'locked'; chain: T[] } | { kind: 'download-needed' };

/** The vault operations the UI needs (WebCryptoKeyVault implements them). */
export interface VaultOps extends KeyVault {
  has(keyId: string): Promise<boolean>;
  isUnlocked(): boolean;
  setupPassphrase(passphrase: string): Promise<void>;
  resetVault(): Promise<void>;
}

export interface AiDeps {
  core: CoreRepo;
  clock: Clock;
  vault: VaultOps;
  /** The vault reads the active profile through this holder (one passphrase covers every profile). */
  setVaultProfile(profileId: string): void;
  makeLlm(cfg: ProviderConfig, model: string | undefined): TestableLlm | undefined;
  makeStt(cfg: ProviderConfig, model: string | undefined): STT | undefined;
  throttle: CallThrottle;
  /** ADR-0055: the on-device speech model (absent where the platform cannot run it). */
  localSpeech?: LocalSpeechModel;
  /** The Recorder port works here (microphone + recording). */
  recorderAvailable?(): Promise<boolean>;
  /** ADR-0066: the browser's built-in model (status/download) and its LLM adapter, loaded on first use. */
  onDevice?: { model: OnDeviceModel; llm(): Promise<LLM> };
  /** ADR-0095: downloadable open language models (lazy chunk). */
  localModels?: { host: LocalModelHost; llm(entry: LocalModelEntry, build: LocalModelBuild): Promise<LLM> };
}

/** One row of Settings → AI "Download a language model". */
export interface LocalModelRow {
  entry: LocalModelEntry;
  assessment: Assessment;
  state: ModelRowState;
  /** Download size in bytes for the build this device would use (the smallest build when it cannot run any). */
  bytes: number;
}
export interface LocalModelsFacade {
  /** Reads the device and the cache only; never the network. */
  list(profileId: string, progress?: Record<string, number>): Promise<{ rows: LocalModelRow[]; device: DeviceProfile }>;
  /** Only on the learner's tap, after the sheet. Resumes per file; selects the model when none is in use. */
  download(profileId: string, id: string, onProgress: (p: LocalModelProgress) => void, signal?: AbortSignal): Promise<void>;
  remove(profileId: string, id: string): Promise<void>;
  /** One model in use at a time (`undefined` = none). */
  select(profileId: string, id: string | undefined): Promise<void>;
  selectedId(profileId: string): Promise<string | undefined>;
}

export interface AiFacade extends SpeechFacade {
  providers: readonly ProviderConfig[];
  /** Text providers in the order they are offered (suggested chain first). */
  llmProviders: readonly ProviderConfig[];
  /** Speech-recognition providers. */
  sttProviders: readonly ProviderConfig[];
  /** Runtime availability (Web Speech exists only in some browsers; never assumed on iPhone). */
  sttAvailable(providerId: string, lang: string): Promise<boolean>;
  throttle: CallThrottle;
  vault: {
    isPassphraseProtected(): Promise<boolean>;
    isUnlocked(): boolean;
    setupPassphrase(passphrase: string): Promise<void>;
    unlock(passphrase: string): Promise<boolean>;
    lock(): Promise<void>;
    /** "Forgot passphrase": deletes the vault and every saved key. */
    resetVault(): Promise<void>;
  };
  hasKey(profileId: string, keyId: string): Promise<boolean>;
  /** Saves a key (vault must exist and be unlocked). The first key also stores the suggested chains (ADR-0031). */
  setKey(profileId: string, keyId: string, key: string): Promise<void>;
  removeKey(profileId: string, keyId: string): Promise<void>;
  /** ADR-0066 "On-device AI" / "Cloud AI" switches (both on unless switched off). */
  switches(profileId: string): Promise<AiSwitches>;
  setSwitch(profileId: string, which: keyof AiSwitches, on: boolean): Promise<void>;
  localModels: LocalModelsFacade;
  /** The browser's built-in model; never starts a download. */
  onDeviceStatus(): Promise<OnDeviceModelState>;
  /** Download size of the on-device model in MB when known (ADR-0098: stated before the chat offers the download). */
  onDeviceSizeMb(): number | undefined;
  /** Only on the learner's tap ("Get on-device AI"). */
  downloadOnDevice(onProgress?: (progress: number) => void): Promise<void>;
  /**
   * The guided "Get a free AI key" step: saves the key (vault unlocked), records the consent the step's disclosure
   * gave, and turns Cloud AI on. Sends nothing.
   */
  saveGuidedKey(profileId: string, key: string): Promise<void>;
  configs(profileId: string): Promise<ProviderConfigRow[]>;
  /** Saved rows, or the suggested rows (not stored) while nothing is saved yet. */
  configsOrSuggested(profileId: string): Promise<{ rows: ProviderConfigRow[]; suggested: boolean }>;
  saveConfig(row: ProviderConfigRow): Promise<void>;
  consent(profileId: string): Promise<ConsentRecord>;
  grantConsent(profileId: string, providerId: string): Promise<ConsentRecord>;
  resolveLlm(profileId: string, task?: AiTask): Promise<AiResolution<LLM>>;
  resolveStt(profileId: string, lang: string): Promise<AiResolution<STT>>;
  /** Settings → AI "Test connection" (a learner action on a consented provider). */
  testConnection(profileId: string, providerId: string): Promise<TestResult>;
  runWriting(chain: readonly LLM[], req: WritingRequest): ReturnType<typeof requestWritingFeedback>;
  runTurn(session: ConversationSession, chain: readonly LLM[], text: string, opts?: { dictated?: boolean }): ReturnType<ConversationSession['send']>;
  runReport(session: ConversationSession, chain: readonly LLM[]): ReturnType<ConversationSession['finish']>;
  runNativeSay(session: ConversationSession, chain: readonly LLM[], line: string): ReturnType<ConversationSession['nativeSay']>;
}

export function createAiFacade(d: AiDeps, providers: readonly ProviderConfig[] = PROVIDERS): AiFacade {
  const cfgOf = (id: string) => providers.find((p) => p.meta.id === id);
  const as = (profileId: string) => d.setVaultProfile(profileId);
  const now = () => d.clock.now().getTime();

  async function configs(profileId: string): Promise<ProviderConfigRow[]> {
    return d.core.listProviderConfigs(profileId);
  }
  async function consent(profileId: string): Promise<ConsentRecord> {
    return (await d.core.getSetting<ConsentRecord>(profileId, AI_CONSENT_SETTINGS_KEY)) ?? {};
  }
  async function switches(profileId: string): Promise<AiSwitches> {
    const [onDevice, cloud] = await Promise.all([d.core.getSetting<boolean>(profileId, AI_ON_DEVICE_SETTINGS_KEY), d.core.getSetting<boolean>(profileId, AI_CLOUD_SETTINGS_KEY)]);
    return aiSwitches(onDevice, cloud);
  }
  async function keyed(profileId: string, cfg: ProviderConfig): Promise<boolean> {
    if (!cfg.meta.needsKey) return true;
    as(profileId);
    return d.vault.has(cfg.keyId);
  }
  async function locked(chain: readonly { meta: { needsKey: boolean } }[]): Promise<boolean> {
    return chain.some((p) => p.meta.needsKey) && (await d.vault.isPassphraseProtected()) && !d.vault.isUnlocked();
  }
  async function gate<T extends { meta: ProviderConfig['meta'] }>(profileId: string, row: ProviderConfigRow | undefined, available: T[]): Promise<AiResolution<T>> {
    const r = resolveChain(available, row, await consent(profileId));
    if (r.kind === 'ready') {
      as(profileId);
      if (await locked(r.chain)) return { kind: 'locked', chain: r.chain };
    }
    return r;
  }

  /** The selected, downloaded open model as a chat provider, when it may take this task and the device can still run it. */
  async function ownModel(profileId: string, task: AiTask, hasCloud: boolean): Promise<LLM[]> {
    const host = d.localModels;
    const entry = localModelById(await selectedLocal(profileId));
    if (!host || !localModelTakes(task, entry, hasCloud) || !entry) return [];
    for (const build of entry.builds) if (await host.host.isDownloaded(entry, build)) return [await host.llm(entry, build)];
    return [];
  }

  const pick = (ids: string[]) => ids.flatMap((id) => providers.filter((p) => p.meta.id === id));
  const sttProviders = pick([PROVIDER_IDS.groqWhisper, PROVIDER_IDS.webSpeech, PROVIDER_IDS.whisperLocal]);

  /** Recognisers of the saved chain that are set up and available now, in order. */
  async function usableStt(profileId: string, lang: string): Promise<{ row: ProviderConfigRow | undefined; available: STT[] }> {
    const row = configFor(await configs(profileId), 'stt');
    const available: STT[] = [];
    for (const id of row?.enabled ? row.chain : []) {
      const cfg = cfgOf(id);
      if (!cfg || !(await keyed(profileId, cfg))) continue;
      const stt = d.makeStt(cfg, row?.modelOverrides?.[id] || cfg.defaultModel);
      if (stt && (await stt.isAvailable(lang))) available.push(stt);
    }
    return { row, available };
  }


  // ADR-0055: route choice and the on-device model load with the first screen that has a microphone (UI_SPEC §10)
  const speech = () => import('./speechFacade').then((m) => m.createSpeechFacade({ d, providers, sttProviders, configs, consent, usableStt, now }));

  // ADR-0095: downloadable open models. Everything here reads the device and the cache; the network is only touched by `download`.
  const emptyDevice: DeviceProfile = { webgpu: { available: false, shaderF16: false, maxBufferMb: 0 }, wasm: false };
  const selectedLocal = async (profileId: string) => d.core.getSetting<string>(profileId, AI_LOCAL_MODEL_SETTINGS_KEY);
  const smallestBuild = (e: LocalModelEntry) => e.builds.reduce((a, b) => (b.files.reduce((t, f) => t + f.bytes, 0) < a.files.reduce((t, f) => t + f.bytes, 0) ? b : a));
  const sizeOf = (b: LocalModelBuild) => b.files.reduce((t, f) => t + f.bytes, 0);
  async function localRows(profileId: string, progress: Record<string, number> = {}) {
    const host = d.localModels?.host;
    const device = host ? await host.device() : emptyDevice;
    const sel = await selectedLocal(profileId);
    const rows: LocalModelRow[] = [];
    for (const entry of LOCAL_MODELS) {
      const assessment = assessModel(entry, device);
      // a model already on the device is judged by its own build, not by what is free now
      let downloaded = false;
      if (host) for (const b of entry.builds) downloaded ||= await host.isDownloaded(entry, b);
      const build = assessment.ok ? assessment.build : smallestBuild(entry);
      const percent = progress[entry.id];
      rows.push({ entry, assessment, bytes: sizeOf(build), state: rowState(assessment, { downloaded, selected: sel === entry.id, ...(percent !== undefined ? { percent } : {}) }) });
    }
    return { rows, device };
  }

  const api: AiFacade = {
    providers,
    llmProviders: pick([PROVIDER_IDS.mistral, PROVIDER_IDS.groq, PROVIDER_IDS.openrouter, PROVIDER_IDS.gemini]),
    sttProviders,
    async sttAvailable(providerId, lang) {
      const cfg = cfgOf(providerId);
      const stt = cfg ? d.makeStt(cfg, cfg.defaultModel) : undefined;
      return stt ? stt.isAvailable(lang) : false;
    },
    throttle: d.throttle,
    vault: {
      isPassphraseProtected: () => d.vault.isPassphraseProtected(),
      isUnlocked: () => d.vault.isUnlocked(),
      setupPassphrase: (p) => d.vault.setupPassphrase(p),
      unlock: (p) => d.vault.unlock(p),
      lock: () => d.vault.lock(),
      resetVault: () => d.vault.resetVault(),
    },
    async hasKey(profileId, keyId) {
      as(profileId);
      return d.vault.has(keyId);
    },
    async setKey(profileId, keyId, key) {
      as(profileId);
      await d.vault.set(keyId, key.trim());
      if ((await configs(profileId)).length === 0) for (const row of suggestedProviderConfigs(profileId, now())) await d.core.putProviderConfig(row);
    },
    async removeKey(profileId, keyId) {
      as(profileId);
      await d.vault.remove(keyId);
    },
    switches,
    setSwitch: (profileId, which, on) => d.core.putSetting({ profileId, key: which === 'onDevice' ? AI_ON_DEVICE_SETTINGS_KEY : AI_CLOUD_SETTINGS_KEY, value: on, updatedAt: now() }),
    localModels: {
      list: localRows,
      async download(profileId, id, onProgress, signal) {
        const entry = localModelById(id);
        const host = d.localModels?.host;
        if (!entry || !host) throw new Error('unavailable');
        const a = assessModel(entry, await host.device());
        if (!a.ok) throw new Error(`not-possible:${a.reason}`);
        await host.download(entry, a.build, onProgress, signal);
        if (!(await selectedLocal(profileId))) await api.localModels.select(profileId, id);
      },
      async remove(profileId, id) {
        const entry = localModelById(id);
        if (!entry || !d.localModels) return;
        await d.localModels.host.remove(entry);
        // nothing of a model or its runtime stays once the last model is removed
        let any = false;
        for (const e of LOCAL_MODELS) for (const b of e.builds) any ||= await d.localModels.host.isDownloaded(e, b);
        if (!any) await d.localModels.host.removeRuntime();
        if ((await selectedLocal(profileId)) === id) await api.localModels.select(profileId, undefined);
      },
      select: (profileId, id) => d.core.putSetting({ profileId, key: AI_LOCAL_MODEL_SETTINGS_KEY, value: id ?? null, updatedAt: now() }),
      selectedId: async (profileId) => (await selectedLocal(profileId)) ?? undefined,
    },
    onDeviceStatus: async () => (d.onDevice ? d.onDevice.model.status() : 'unavailable'),
    onDeviceSizeMb: () => d.onDevice?.model.sizeMb,
    async downloadOnDevice(onProgress) {
      if (!d.onDevice) throw new Error('unavailable');
      await d.onDevice.model.download(onProgress);
    },
    async saveGuidedKey(profileId, key) {
      const cfg = cfgOf(FREE_KEY_GUIDE.providerId);
      if (!cfg) throw new Error('unknown-provider');
      await api.setKey(profileId, cfg.keyId, key);
      await api.grantConsent(profileId, cfg.meta.id);
      await api.setSwitch(profileId, 'cloud', true);
    },
    configs,
    async configsOrSuggested(profileId) {
      const rows = await configs(profileId);
      return rows.length ? { rows, suggested: false } : { rows: suggestedProviderConfigs(profileId, now()), suggested: true };
    },
    saveConfig: (row) => d.core.putProviderConfig({ ...row, updatedAt: now() }),
    consent,
    async grantConsent(profileId, providerId) {
      const next = withConsent(await consent(profileId), providerId, d.clock.localDayKey(d.clock.now()));
      await d.core.putSetting({ profileId, key: AI_CONSENT_SETTINGS_KEY, value: next, updatedAt: now() });
      return next;
    },
    async resolveLlm(profileId, task = 'default') {
      const sw = await switches(profileId);
      const row = configFor(await configs(profileId), 'llm', task);
      const cloud: LLM[] = [];
      for (const id of sw.cloud && row?.enabled ? row.chain : []) {
        const cfg = cfgOf(id);
        if (!cfg || !(await keyed(profileId, cfg))) continue;
        const model = row?.modelOverrides?.[id] || cfg.defaultModel;
        if (!model) continue; // OpenRouter needs a chosen model
        const llm = d.makeLlm(cfg, model);
        if (llm) cloud.push(llm);
      }
      // ADR-0066: the on-device model joins when switched on and ready; it needs no key and no consent
      const state = sw.onDevice && d.onDevice ? await d.onDevice.model.status() : 'unavailable';
      const chrome = state === 'available' && d.onDevice ? [await d.onDevice.llm()] : [];
      // ADR-0095: a downloaded and selected open model comes first, but only for the tasks it may take (free chat)
      const own = await ownModel(profileId, task, cloud.length > 0);
      const local = [...own, ...chrome];
      let ordered = orderForTask(task, local, cloud);
      // cloud-only tasks (Library articles, owner 9 Dec 2026) never ask for the on-device download
      if (ordered.length === 0) return !AI_CLOUD_ONLY_TASKS.includes(task) && (state === 'downloadable' || state === 'downloading') ? { kind: 'download-needed' } : { kind: 'none' };
      // a task that starts on the device never interrupts: cloud fallbacks still needing consent or an unlock are skipped
      if (ordered[0]?.meta.privacy === 'local') {
        const c = await consent(profileId);
        as(profileId);
        const isLocked = await locked(cloud);
        ordered = ordered.filter((p) => p.meta.privacy === 'local' || (!!c[p.meta.id] && !isLocked));
      }
      const r = gateChain(ordered, await consent(profileId));
      if (r.kind === 'ready') {
        as(profileId);
        if (await locked(r.chain)) return { kind: 'locked', chain: r.chain };
      }
      return r;
    },
    async resolveStt(profileId, lang) {
      const { row, available } = await usableStt(profileId, lang);
      return gate(profileId, row, available);
    },
    speechRoute: async (profileId, lang) => (await speech()).speechRoute(profileId, lang),
    enableStt: async (profileId, providerId) => (await speech()).enableStt(profileId, providerId),
    localSpeech: {
      status: async () => (await speech()).localSpeech.status(),
      download: async (profileId, onProgress) => (await speech()).localSpeech.download(profileId, onProgress),
      remove: async (profileId) => (await speech()).localSpeech.remove(profileId),
    },
    async testConnection(profileId, providerId) {
      const cfg = cfgOf(providerId);
      if (!cfg) return { ok: false, code: 'unknown', detail: 'unknown-provider' };
      const row = configFor(await configs(profileId), 'llm');
      const llm = d.makeLlm(cfg, row?.modelOverrides?.[providerId] || cfg.defaultModel);
      if (!llm?.testConnection) return { ok: false, code: 'unknown', detail: 'no-test' };
      if (!(await consent(profileId))[providerId]) return { ok: false, code: 'auth', detail: 'no-consent' };
      as(profileId);
      return llm.testConnection();
    },
    // prompts (and their schema library) load with the first writing request (UI_SPEC §10)
    runWriting: async (chain, req) => (await import('./aiRuntime')).requestWritingFeedback(chain, req, { throttle: d.throttle }),
    runTurn: (session, chain, text, opts = {}) => session.send(chain, text, { ...opts, throttle: d.throttle }),
    runReport: (session, chain) => session.finish(chain, { throttle: d.throttle }),
    runNativeSay: (session, chain, line) => session.nativeSay(chain, line, { throttle: d.throttle }),
  };
  return api;
}
