// The small AI facade the UI uses (ROADMAP M5, PROMPTS §0.1, PRIVACY §3–§4). It only decides and wires; the
// adapters live in providers and the orchestration in core. Nothing here calls a provider by itself: every
// call starts from a learner action in a screen, after `resolveLlm`/`resolveStt` returned `ready`.
import { AI_CONSENT_SETTINGS_KEY, PROVIDERS, PROVIDER_IDS, configFor, resolveChain, suggestedProviderConfigs, withConsent } from '@lw/core';
import type { requestWritingFeedback } from '@lw/core';
import type { SpeechFacade } from './speechFacade';
import type { AiTask, CallThrottle, ChainResolution, Clock, ConsentRecord, ConversationSession, CoreRepo, KeyVault, LLM, LocalSpeechModel, ProviderConfig, ProviderConfigRow, ProviderErrorCode, STT, WritingRequest } from '@lw/core';

export type TestResult = { ok: true } | { ok: false; code: ProviderErrorCode; detail: string };
export type TestableLlm = LLM & { testConnection?(): Promise<TestResult> };

/** `locked`: the chain is ready but the passphrase vault must be unlocked first (a learner prompt). */
export type AiResolution<T> = ChainResolution<T> | { kind: 'locked'; chain: T[] };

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

  return {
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
      const row = configFor(await configs(profileId), 'llm', task);
      const available: LLM[] = [];
      for (const id of row?.enabled ? row.chain : []) {
        const cfg = cfgOf(id);
        if (!cfg || !(await keyed(profileId, cfg))) continue;
        const model = row?.modelOverrides?.[id] || cfg.defaultModel;
        if (!model) continue; // OpenRouter needs a chosen model
        const llm = d.makeLlm(cfg, model);
        if (llm) available.push(llm);
      }
      return gate(profileId, row, available);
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
}
