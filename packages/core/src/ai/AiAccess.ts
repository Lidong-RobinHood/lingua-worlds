// PROMPTS §0.1: an LLM/STT call happens only if the learner enabled the provider (Settings → AI), confirmed the
// one-time consent sheet for it, and pressed an action that needs it. This module decides which providers may be
// called; the UI shows the consent sheet when `consent-needed` comes back.
// Chains come from the `providerConfigs` table (DATA_MODEL §3.1); default = every chain empty → "set up a provider".
import { AI_CLOUD_ONLY_TASKS, AI_HEAVY_TASKS } from '../config/defaults';
import { DEFAULT_LLM_CHAIN, PROVIDER_IDS } from '../config/providers.config';
import type { ProviderKind } from '../ports/providerKinds';
import type { ProviderMeta } from '../ports/providers';

/** DATA_MODEL §3.1 `providerConfigs` row. */
export interface ProviderConfigRow {
  profileId: string;
  kind: ProviderKind;
  /** 'default' | 'writing' | 'conversation' | 'why' | 'transfer' | 'hooks' | 'contexts' | 'corner' */
  task: string;
  chain: string[];
  modelOverrides?: Record<string, string>;
  enabled: boolean;
  updatedAt: number;
}

export type AiTask = 'default' | 'writing' | 'conversation' | 'why' | 'transfer' | 'hooks' | 'contexts' | 'corner';

/** Proposed settings key (not yet in DATA_MODEL): providerId → YYYY-MM-DD the consent sheet was confirmed. */
export const AI_CONSENT_SETTINGS_KEY = 'ai.consent';
export type ConsentRecord = Record<string, string>;

/** Suggested rows when the learner adds keys: LLM Mistral → Groq, STT Groq Whisper (ADR-0031, ADR-0034). */
export function suggestedProviderConfigs(profileId: string, now: number): ProviderConfigRow[] {
  return [
    { profileId, kind: 'llm', task: 'default', chain: [...DEFAULT_LLM_CHAIN], enabled: true, updatedAt: now },
    { profileId, kind: 'stt', task: 'default', chain: [PROVIDER_IDS.groqWhisper], enabled: true, updatedAt: now },
  ];
}

/** The row for (kind, task), falling back to (kind, 'default'). */
export function configFor(rows: readonly ProviderConfigRow[], kind: ProviderKind, task: AiTask = 'default'): ProviderConfigRow | undefined {
  return rows.find((r) => r.kind === kind && r.task === task) ?? rows.find((r) => r.kind === kind && r.task === 'default');
}

export type ChainResolution<T> = { kind: 'ready'; chain: T[] } | { kind: 'consent-needed'; providers: T[] } | { kind: 'none' };

/**
 * An ordered chain → ready / consent-needed / none. Every third-party provider in it must have consent before any
 * call, so a fallback never reaches a provider the learner has not confirmed. A `local` provider (on-device, nothing
 * leaves the device) needs none (ADR-0066).
 */
export function gateChain<T extends { meta: ProviderMeta }>(chain: readonly T[], consent: ConsentRecord): ChainResolution<T> {
  if (chain.length === 0) return { kind: 'none' };
  const missing = chain.filter((p) => p.meta.privacy !== 'local' && !consent[p.meta.id]);
  return missing.length ? { kind: 'consent-needed', providers: missing } : { kind: 'ready', chain: [...chain] };
}

/** Providers of the configured chain that exist (adapter constructed, i.e. key present), in order, then gated. */
export function resolveChain<T extends { meta: ProviderMeta }>(available: readonly T[], row: ProviderConfigRow | undefined, consent: ConsentRecord): ChainResolution<T> {
  if (!row || !row.enabled) return { kind: 'none' };
  return gateChain(
    row.chain.flatMap((id) => available.filter((a) => a.meta.id === id)),
    consent,
  );
}

/** ADR-0066 settings keys (DATA_MODEL §3.1 `settings`): absent = on. */
export const AI_ON_DEVICE_SETTINGS_KEY = 'ai.onDevice';
export const AI_CLOUD_SETTINGS_KEY = 'ai.cloud';
export interface AiSwitches {
  /** "On-device AI" (Settings → AI); on by default where the browser has a built-in model. */
  onDevice: boolean;
  /** "Cloud AI"; on by default, but it only matters once the learner saved a key. */
  cloud: boolean;
}
export function aiSwitches(onDevice: boolean | undefined, cloud: boolean | undefined): AiSwitches {
  return { onDevice: onDevice !== false, cloud: cloud !== false };
}

/**
 * ADR-0066 priority when both sides are on: heavy tasks (AI_HEAVY_TASKS) try the cloud chain first, every other
 * task tries the on-device model first; the other side is the fallback. Cloud-only tasks (AI_CLOUD_ONLY_TASKS,
 * owner 9 Dec 2026: Library articles) never fall back to the on-device model.
 */
export function orderForTask<T>(task: AiTask, local: readonly T[], cloud: readonly T[]): T[] {
  if (AI_CLOUD_ONLY_TASKS.includes(task)) return [...cloud];
  return AI_HEAVY_TASKS.includes(task) ? [...cloud, ...local] : [...local, ...cloud];
}

/** What the one-time consent sheet states (PROMPTS §0.1); the UI turns it into localised copy. */
export interface ConsentSheet {
  providerId: string;
  providerLabel: string;
  sends: 'text-and-exercise' | 'audio';
  trainsOnInput: ProviderMeta['trainsOnInput'];
  termsUrl: string;
  termsCheckedOn: string;
  regionNotes?: string;
}
export function consentSheet(meta: ProviderMeta, sends: ConsentSheet['sends']): ConsentSheet {
  return {
    providerId: meta.id,
    providerLabel: meta.label,
    sends,
    trainsOnInput: meta.trainsOnInput,
    termsUrl: meta.termsUrl,
    termsCheckedOn: meta.termsCheckedOn,
    ...(meta.regionNotes ? { regionNotes: meta.regionNotes } : {}),
  };
}

export function withConsent(consent: ConsentRecord, providerId: string, dayKey: string): ConsentRecord {
  return { ...consent, [providerId]: dayKey };
}
