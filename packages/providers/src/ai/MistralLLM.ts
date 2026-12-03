// MistralLLM (ARCHITECTURE §3.3; default chain position 1, ADR-0031). OpenAI-compatible chat completions.
import type { LLM } from '@lw/core';
import { MISTRAL } from '@lw/core';
import type { AdapterDeps } from './common';
import { OpenAiCompatLLM } from './OpenAiCompatLLM';

export const MISTRAL_CHAT_URL = `${MISTRAL.meta.endpoints[0]}/v1/chat/completions`;

export class MistralLLM extends OpenAiCompatLLM {
  constructor(deps: AdapterDeps, purpose?: string) {
    super(MISTRAL, MISTRAL_CHAT_URL, deps, purpose);
  }
  override withPurpose(purpose: string): LLM {
    return new MistralLLM(this.deps, purpose);
  }
}
