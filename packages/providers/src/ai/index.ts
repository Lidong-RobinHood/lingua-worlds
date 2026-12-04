// ROADMAP M5 AI adapters (ARCHITECTURE §3.3): LLM Mistral → Groq (default chain), OpenRouter, Gemini (optional);
// STT Groq Whisper, Web Speech (where available).
export * from './common';
export * from './OpenAiCompatLLM';
export * from './MistralLLM';
export * from './GroqLLM';
export * from './OpenRouterLLM';
export * from './GeminiLLM';
// The speech-recognition adapters (ADR-0055) are a separate entry, `@lw/providers/speech`, loaded on first use.
