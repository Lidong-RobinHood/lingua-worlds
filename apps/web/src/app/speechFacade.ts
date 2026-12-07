// ADR-0055: the speech part of the AI facade — which speaking route this device takes, switching a recogniser on,
// and the on-device model. Loaded with the first screen that has a microphone, not at start-up (UI_SPEC §10).
// Like the rest of the facade it only decides and wires; nothing here calls a provider or the network by itself.
import { AI_CONSENT_SETTINGS_KEY, PROVIDER_IDS, chooseSpeechRoute, suggestedProviderConfigs, withConsent } from '@lw/core';
import type { Clock, ConsentRecord, CoreRepo, LocalSpeechModel, LocalSpeechModelStatus, ProviderConfig, ProviderConfigRow, STT, SpeechRoute } from '@lw/core';

export interface SpeechFacade {
  /** ADR-0055: the speaking route for this device and these settings, chosen automatically. Reads no network. */
  speechRoute(profileId: string, lang: string): Promise<SpeechRoute>;
  /** Switches a speech recogniser on (chain in the listed order). An on-device one needs no consent sheet: nothing leaves the device. */
  enableStt(profileId: string, providerId: string): Promise<void>;
  /** ADR-0055: the on-device model. `download` runs only on the learner's tap and switches the recogniser on. */
  localSpeech: {
    status(): Promise<LocalSpeechModelStatus>;
    download(profileId: string, onProgress?: (done: number, total: number) => void): Promise<void>;
    remove(profileId: string): Promise<void>;
  };
}

/** What the speech part needs from the composition root (a subset of the AI facade's dependencies). */
export interface SpeechDeps {
  core: CoreRepo;
  clock: Clock;
  makeStt(cfg: ProviderConfig, model: string | undefined): STT | undefined;
  localSpeech?: LocalSpeechModel;
  recorderAvailable?(): Promise<boolean>;
}

export interface SpeechFacadeCtx {
  d: SpeechDeps;
  providers: readonly ProviderConfig[];
  sttProviders: readonly ProviderConfig[];
  configs(profileId: string): Promise<ProviderConfigRow[]>;
  consent(profileId: string): Promise<ConsentRecord>;
  /** Recognisers of the saved chain that are set up and available now, in order. */
  usableStt(profileId: string, lang: string): Promise<{ row: ProviderConfigRow | undefined; available: STT[] }>;
  now(): number;
}

export function createSpeechFacade(c: SpeechFacadeCtx): SpeechFacade {
  const { d } = c;
  const cfgOf = (id: string) => c.providers.find((p) => p.meta.id === id);
  const localStatus = async (): Promise<LocalSpeechModelStatus> => (d.localSpeech ? d.localSpeech.status() : { state: 'unsupported', bytes: 0 });

  // on-device: nothing is sent anywhere, so there is nothing to consent to; the date is kept for the record
  async function grantLocal(profileId: string, providerId: string): Promise<void> {
    const next = withConsent(await c.consent(profileId), providerId, d.clock.localDayKey(d.clock.now()));
    await d.core.putSetting({ profileId, key: AI_CONSENT_SETTINGS_KEY, value: next, updatedAt: c.now() });
  }

  /** Saves the STT chain with `providerId` switched on or off; the first save stores every suggested row. */
  async function setStt(profileId: string, providerId: string, on: boolean): Promise<void> {
    const saved = await c.configs(profileId);
    // nothing saved yet: start from the suggested text chain and an empty speech chain
    const rows = saved.length ? saved : suggestedProviderConfigs(profileId, c.now()).map((r) => (r.kind === 'stt' ? { ...r, chain: [], enabled: false } : r));
    for (const r of rows) {
      if (r.kind !== 'stt' || r.task !== 'default') {
        if (!saved.length) await d.core.putProviderConfig(r);
        continue;
      }
      const chain = c.sttProviders.map((p) => p.meta.id).filter((id) => (id === providerId ? on : r.chain.includes(id)));
      await d.core.putProviderConfig({ ...r, chain, enabled: chain.length > 0, updatedAt: c.now() });
    }
  }

  return {
    async speechRoute(profileId, lang) {
      const { available } = await c.usableStt(profileId, lang);
      const webSpeech = cfgOf(PROVIDER_IDS.webSpeech);
      const browser = webSpeech ? d.makeStt(webSpeech, undefined) : undefined;
      return chooseSpeechRoute({
        recorder: d.recorderAvailable ? await d.recorderAvailable() : false,
        usable: available.map((a) => ({ id: a.meta.id, privacy: a.meta.privacy, needsKey: a.meta.needsKey })),
        localModel: (await localStatus()).state,
        browserRecogniser: browser ? await browser.isAvailable(lang) : false,
      });
    },
    async enableStt(profileId, providerId) {
      await setStt(profileId, providerId, true);
      if (cfgOf(providerId)?.meta.privacy === 'local') await grantLocal(profileId, providerId);
    },
    localSpeech: {
      status: localStatus,
      download: async (profileId, onProgress) => {
        if (!d.localSpeech) throw new Error('unsupported');
        await d.localSpeech.download(onProgress);
        await setStt(profileId, PROVIDER_IDS.whisperLocal, true);
        await grantLocal(profileId, PROVIDER_IDS.whisperLocal);
      },
      remove: async (profileId) => {
        await d.localSpeech?.remove();
        if ((await c.configs(profileId)).length) await setStt(profileId, PROVIDER_IDS.whisperLocal, false);
      },
    },
  };
}
