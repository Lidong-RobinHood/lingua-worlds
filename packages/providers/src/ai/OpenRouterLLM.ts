// OpenRouterLLM (ARCHITECTURE §3.3; optional, never in the suggested chain). The learner chooses the model.
// No HTTP-Referer / X-Title attribution headers are sent (minimisation; FetchHttp also sets no-referrer).
import type { LLM } from '@lw/core';
import { OPENROUTER } from '@lw/core';
import type { AdapterDeps } from './common';
import { OpenAiCompatLLM } from './OpenAiCompatLLM';

export const OPENROUTER_CHAT_URL = `${OPENROUTER.meta.endpoints[0]}/api/v1/chat/completions`;

export class OpenRouterLLM extends OpenAiCompatLLM {
  constructor(deps: AdapterDeps, purpose?: string) {
    super(OPENROUTER, OPENROUTER_CHAT_URL, deps, purpose);
  }
  override withPurpose(purpose: string): LLM {
    return new OpenRouterLLM(this.deps, purpose);
  }
}
