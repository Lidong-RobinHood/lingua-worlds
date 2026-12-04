// ROADMAP M5 AI adapters (ARCHITECTURE §3.3): LLM Mistral → Groq (default chain), OpenRouter, Gemini (optional);
// STT Groq Whisper, Web Speech (where available).
export * from './common';
export * from './OpenAiCompatLLM';
export * from './MistralLLM';
export * from './GroqLLM';
export * from './OpenRouterLLM';
export * from './GeminiLLM';
export * from './GroqWhisperSTT';
export * from './WebSpeechSTT';
// ADR-0055: on-device recogniser (Whisper via WebAssembly) and its model store
export * from './whisper/SpeechModelStore';
export * from './whisper/WhisperEngine';
export * from './whisper/WhisperLocalSTT';
export type { WhisperManifest } from './whisper/decode';
