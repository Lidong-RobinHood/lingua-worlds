// ARCHITECTURE §3.2/§3.3, PROMPTS §8, PRIVACY §3.3/§3.5, ADR-0031, ADR-0034: provider ids, endpoints, model ids
// and data-use metadata. `endpoints` feed the CSP `connect-src` list at build (PRIVACY §3.2).
//
// OWNER CHECK REQUIRED (ROADMAP M5 "Terms re-check"): `termsCheckedOn` is empty until the owner has re-read the
// current API terms; `trainsOnInput` stays 'unknown' until then. `termsUrl` and the default model ids are
// starting points to verify; they are config, not code, and can change without touching the adapters.
import type { Capabilities, ProviderMeta } from '../ports/providers';

/** Per-model hints (PROMPTS §8). */
export interface ModelHints {
  jsonReliability: 'high' | 'medium' | 'low';
  maxOutputTokens: number;
  supportsJsonSchema: boolean;
}

export interface ProviderConfig {
  meta: ProviderMeta;
  caps: Capabilities;
  /** KeyVault entry the adapter reads at call time (Groq LLM and Groq Whisper share one key). */
  keyId: string;
  /** Default model id; the learner may override it in Settings → AI. `undefined` = the learner must choose. */
  defaultModel?: string;
  hints: ModelHints;
}

export const PROVIDER_IDS = {
  mistral: 'mistral',
  groq: 'groq',
  openrouter: 'openrouter',
  gemini: 'gemini',
  groqWhisper: 'groq-whisper',
  webSpeech: 'web-speech',
  whisperLocal: 'whisper-local',
} as const;

/** Suggested chain when the learner adds keys (PROMPTS §0.1, ADR-0031). Gemini is never suggested. */
export const DEFAULT_LLM_CHAIN: readonly string[] = [PROVIDER_IDS.mistral, PROVIDER_IDS.groq];

const NOT_CHECKED = '';

export const MISTRAL: ProviderConfig = {
  meta: {
    id: PROVIDER_IDS.mistral,
    label: 'Mistral',
    kind: 'free',
    needsKey: true,
    offline: false,
    privacy: 'third-party',
    trainsOnInput: 'unknown',
    termsUrl: 'https://mistral.ai/terms',
    termsCheckedOn: NOT_CHECKED,
    corsOk: true, // M0 spike item 17
    endpoints: ['https://api.mistral.ai'],
  },
  caps: { streaming: false, structuredOutput: true },
  keyId: PROVIDER_IDS.mistral,
  defaultModel: 'mistral-small-latest',
  hints: { jsonReliability: 'high', maxOutputTokens: 2048, supportsJsonSchema: false },
};

export const GROQ: ProviderConfig = {
  meta: {
    id: PROVIDER_IDS.groq,
    label: 'Groq',
    kind: 'free',
    needsKey: true,
    offline: false,
    privacy: 'third-party',
    trainsOnInput: 'unknown',
    termsUrl: 'https://groq.com/terms-of-use',
    termsCheckedOn: NOT_CHECKED,
    corsOk: true, // M0 spike item 17
    endpoints: ['https://api.groq.com'],
  },
  caps: { streaming: false, structuredOutput: true },
  keyId: PROVIDER_IDS.groq,
  defaultModel: 'llama-3.3-70b-versatile',
  hints: { jsonReliability: 'medium', maxOutputTokens: 2048, supportsJsonSchema: false },
};

export const OPENROUTER: ProviderConfig = {
  meta: {
    id: PROVIDER_IDS.openrouter,
    label: 'OpenRouter',
    kind: 'free',
    needsKey: true,
    offline: false,
    privacy: 'third-party',
    trainsOnInput: 'unknown',
    termsUrl: 'https://openrouter.ai/terms',
    termsCheckedOn: NOT_CHECKED,
    endpoints: ['https://openrouter.ai'],
  },
  caps: { streaming: false, structuredOutput: true },
  keyId: PROVIDER_IDS.openrouter,
  defaultModel: undefined, // the learner picks a model (free models change often)
  hints: { jsonReliability: 'low', maxOutputTokens: 2048, supportsJsonSchema: false },
};

export const GEMINI: ProviderConfig = {
  meta: {
    id: PROVIDER_IDS.gemini,
    label: 'Gemini',
    kind: 'free',
    needsKey: true,
    offline: false,
    privacy: 'third-party',
    trainsOnInput: 'unknown',
    termsUrl: 'https://ai.google.dev/gemini-api/terms',
    termsCheckedOn: NOT_CHECKED,
    regionNotes: 'API terms: only paid services may be used for apps offered to users in the EEA, Switzerland or the UK.',
    endpoints: ['https://generativelanguage.googleapis.com'],
  },
  caps: { streaming: false, structuredOutput: true },
  keyId: PROVIDER_IDS.gemini,
  defaultModel: 'gemini-2.5-flash',
  hints: { jsonReliability: 'medium', maxOutputTokens: 2048, supportsJsonSchema: false },
};

export const GROQ_WHISPER: ProviderConfig = {
  meta: {
    id: PROVIDER_IDS.groqWhisper,
    label: 'Groq Whisper (speech to text)',
    kind: 'free',
    needsKey: true,
    offline: false,
    privacy: 'third-party',
    trainsOnInput: 'unknown',
    termsUrl: GROQ.meta.termsUrl,
    termsCheckedOn: NOT_CHECKED,
    corsOk: true,
    endpoints: ['https://api.groq.com'],
  },
  caps: { streaming: false, lowLatency: true },
  keyId: PROVIDER_IDS.groq,
  defaultModel: 'whisper-large-v3-turbo',
  hints: { jsonReliability: 'high', maxOutputTokens: 0, supportsJsonSchema: false },
};

/** Browser speech recognition: audio goes to the browser vendor (Google/Apple); never assumed on iPhone (ADR-0034). */
export const WEB_SPEECH: ProviderConfig = {
  meta: {
    id: PROVIDER_IDS.webSpeech,
    label: 'Browser speech recognition',
    kind: 'free',
    needsKey: false,
    offline: false,
    privacy: 'third-party',
    trainsOnInput: 'unknown',
    termsUrl: '',
    termsCheckedOn: NOT_CHECKED,
    regionNotes: 'Your voice is sent to the browser vendor (Google or Apple) for transcription.',
    endpoints: [],
  },
  caps: { streaming: true },
  keyId: '',
  hints: { jsonReliability: 'high', maxOutputTokens: 0, supportsJsonSchema: false },
};

/**
 * On-device speech recognition (ADR-0055): OpenAI Whisper "base" (8-bit ONNX export) run with WebAssembly. The
 * model is downloaded from the app's own site on the learner's tap and kept on the device; no audio leaves it.
 */
export const WHISPER_LOCAL: ProviderConfig = {
  meta: {
    id: PROVIDER_IDS.whisperLocal,
    label: 'On-device speech recognition',
    kind: 'free',
    needsKey: false,
    offline: true,
    privacy: 'local',
    trainsOnInput: 'no',
    termsUrl: '',
    termsCheckedOn: NOT_CHECKED,
    endpoints: [],
  },
  caps: { streaming: false },
  keyId: '',
  defaultModel: 'whisper-base-q8',
  hints: { jsonReliability: 'high', maxOutputTokens: 0, supportsJsonSchema: false },
};

export const PROVIDERS: readonly ProviderConfig[] = [MISTRAL, GROQ, OPENROUTER, GEMINI, GROQ_WHISPER, WEB_SPEECH, WHISPER_LOCAL];

/** Every origin any provider may contact (CSP `connect-src`, PRIVACY §3.2). */
export function providerEndpoints(): string[] {
  return [...new Set(PROVIDERS.flatMap((p) => p.meta.endpoints))].sort();
}

/** True once the owner recorded a terms check (ADR-0031). */
export function termsChecked(meta: ProviderMeta): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(meta.termsCheckedOn);
}
