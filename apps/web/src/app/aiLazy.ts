// The stand-in for the AI facade that start-up holds (ADR-0103, UI_SPEC §10). Adapters, vault, prompts and the facade's
// logic are one chunk (`aiCompose`), loaded on the first call that needs them. Only what screens read without
// waiting is here: the static provider lists, the throttle, and "is the vault unlocked" (false until it exists).
import { PROVIDERS, PROVIDER_IDS } from '@lw/core';
import type { CallThrottle, ProviderConfig } from '@lw/core';
import type { AiFacade } from './aiFacade';

/** A proxy whose members are async stand-ins for `get()`'s object; `own` holds the ones answered without loading. */
function standIn<T extends object>(get: () => Promise<T>, own: Partial<Record<keyof T, unknown>> = {}): T {
  return new Proxy({} as T, {
    get(_, key) {
      if (key === 'then') return undefined;
      if (key in own) return own[key as keyof T];
      return (...args: unknown[]) => get().then((s) => (s as Record<PropertyKey, (...a: unknown[]) => unknown>)[key]!(...args));
    },
  });
}

const pick = (ids: string[]) => ids.flatMap((id) => PROVIDERS.filter((p) => p.meta.id === id));

export function lazyAiFacade(load: () => Promise<AiFacade>, throttle: CallThrottle): AiFacade {
  let p: Promise<AiFacade> | undefined;
  let real: AiFacade | undefined;
  // a failed chunk load (offline before it was cached) is not remembered: the next call tries again
  const get = () => (p ??= load().then(
    (f) => (real = f),
    (e: unknown) => {
      p = undefined;
      throw e;
    },
  ));
  const providers: readonly ProviderConfig[] = PROVIDERS;
  return standIn(get, {
    providers,
    llmProviders: pick([PROVIDER_IDS.mistral, PROVIDER_IDS.groq, PROVIDER_IDS.openrouter, PROVIDER_IDS.gemini]),
    sttProviders: pick([PROVIDER_IDS.groqWhisper, PROVIDER_IDS.webSpeech, PROVIDER_IDS.whisperLocal]),
    throttle,
    vault: standIn(() => get().then((f) => f.vault), {
      isUnlocked: () => real?.vault.isUnlocked() ?? false,
      // the page-hide lock must not load anything: no vault yet means nothing is unlocked
      lock: () => (real ? real.vault.lock() : Promise.resolve()),
    }),
    localModels: standIn(() => get().then((f) => f.localModels)),
    localSpeech: standIn(() => get().then((f) => f.localSpeech)),
  });
}
