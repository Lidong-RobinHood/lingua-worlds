// GroqLLM (ARCHITECTURE §3.3; default chain position 2, ADR-0031). OpenAI-compatible chat completions.
import type { LLM } from '@lw/core';
import { GROQ } from '@lw/core';
import type { AdapterDeps } from './common';
import { OpenAiCompatLLM } from './OpenAiCompatLLM';

export const GROQ_CHAT_URL = `${GROQ.meta.endpoints[0]}/openai/v1/chat/completions`;

export class GroqLLM extends OpenAiCompatLLM {
  constructor(deps: AdapterDeps, purpose?: string) {
    super(GROQ, GROQ_CHAT_URL, deps, purpose);
  }
  override withPurpose(purpose: string): LLM {
    return new GroqLLM(this.deps, purpose);
  }
}
