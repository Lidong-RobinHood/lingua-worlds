// PROMPTS §0.1: an LLM/STT call happens only if the learner enabled the provider (Settings → AI), confirmed the
// one-time consent sheet for it, and pressed an action that needs it. This module decides which providers may be
// called; the UI shows the consent sheet when `consent-needed` comes back.
// Chains come from the `providerConfigs` table (DATA_MODEL §3.1); default = every chain empty → "set up a provider".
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
 * Providers of the configured chain that exist (adapter constructed, i.e. key present), in order. Every one of
 * them must have consent before any call, so a fallback never reaches a provider the learner has not confirmed.
 */
export function resolveChain<T extends { meta: ProviderMeta }>(available: readonly T[], row: ProviderConfigRow | undefined, consent: ConsentRecord): ChainResolution<T> {
  if (!row || !row.enabled) return { kind: 'none' };
  const chain = row.chain.flatMap((id) => available.filter((a) => a.meta.id === id));
  if (chain.length === 0) return { kind: 'none' };
  const missing = chain.filter((p) => !consent[p.meta.id]);
  return missing.length ? { kind: 'consent-needed', providers: missing } : { kind: 'ready', chain };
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
