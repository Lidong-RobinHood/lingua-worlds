// ARCHITECTURE §7 provider ports. v1 adapters arrive in M5 (LLM, STT) and later; M1 defines the shapes.
import type { AbortSignalLike, BlobLike } from './binary';

export type LangTag = string; // BCP-47

export interface ProviderMeta {
  id: string;
  label: string;
  kind: 'free' | 'paid';
  needsKey: boolean;
  offline: boolean;
  privacy: 'local' | 'third-party';
  trainsOnInput: 'no' | 'yes' | 'unknown';
  limits?: string;
  termsUrl: string;
  termsCheckedOn: string; // YYYY-MM-DD (ADR-0031)
  regionNotes?: string;
  corsOk?: boolean; // M0: allowed for Mistral and Groq
  endpoints: string[];
}

export interface Capabilities {
  streaming?: boolean;
  wordTimings?: boolean;
  phonemeScores?: boolean;
  pitchScores?: boolean;
  lowLatency?: boolean;
  structuredOutput?: boolean;
  contextTokens?: number;
}

export type ProviderErrorCode = 'rate_limit' | 'auth' | 'offline' | 'unsupported_lang' | 'invalid_output' | 'aborted' | 'unknown';
export class ProviderError extends Error {
  constructor(
    public readonly code: ProviderErrorCode,
    public readonly providerId: string,
    msg?: string,
  ) {
    super(msg);
  }
}

export interface SttResult {
  text: string;
  confidence?: number;
  autoCorrected?: boolean;
  words?: { text: string; start: number; end: number; confidence?: number }[];
}
export interface SttSession {
  stop(): Promise<void>;
  abort(): void;
}
export interface STT {
  meta: ProviderMeta;
  caps: Capabilities;
  isAvailable(lang: LangTag): Promise<boolean>;
  start(
    opts: { lang: LangTag; interim?: boolean; hints?: string[]; signal?: AbortSignalLike },
    on: { partial?(t: string): void; final(r: SttResult): void; error(e: ProviderError): void },
  ): Promise<SttSession>;
  transcribe?(audio: BlobLike, opts: { lang: LangTag; prompt?: string }): Promise<SttResult>;
}

export interface Voice {
  id: string;
  label: string;
  lang: LangTag;
}
export interface SpeakHandle {
  done: Promise<void>;
  stop(): void;
}
export interface PitchContour {
  morae: string[];
  levels: number[];
}
export interface TtsOpts {
  lang: LangTag;
  voiceId?: string;
  rate?: number;
  reading?: string;
  signal?: AbortSignalLike;
}
export interface TTS {
  meta: ProviderMeta;
  caps: Capabilities;
  listVoices(lang: LangTag): Promise<Voice[]>;
  speak(text: string, opts: TtsOpts): Promise<SpeakHandle>;
  render?(text: string, opts: TtsOpts): Promise<BlobLike>;
  audioFor?(clipId: string): Promise<BlobLike | null>;
  getReferencePitch?(clipId: string): Promise<PitchContour | null>;
}

export interface ChatMsg {
  role: 'user' | 'assistant';
  content: string;
}
export interface LLM {
  meta: ProviderMeta;
  caps: Capabilities;
  chat(req: {
    system: string;
    messages: ChatMsg[];
    maxTokens?: number;
    temperature?: number;
    signal?: AbortSignalLike;
    jsonSchema?: object;
  }): AsyncIterable<{ delta: string }>;
  complete<T>(req: {
    system: string;
    user: string;
    jsonSchema: object;
    parse: (x: unknown) => T;
    maxTokens?: number;
    temperature?: number;
    signal?: AbortSignalLike;
  }): Promise<T>;
}

export interface PronScore {
  overall?: number;
  words?: { text: string; score: number; issues?: string[] }[];
  pitch?: { expected: number[]; actual: number[]; moraErrors: number[] };
  notes?: string[];
}
export interface PronunciationScorer {
  meta: ProviderMeta;
  caps: Capabilities;
  score(input: { audio: BlobLike; lang: LangTag; referenceText: string; referencePitch?: PitchContour }): Promise<PronScore>;
}

export interface HandwritingRecognizer {
  meta: ProviderMeta;
  recognize(strokes: { x: number; y: number; t: number }[][], opts: { lang: LangTag; maxCandidates?: number }): Promise<string[]>;
}
