// A mocked LLM that replays recorded outputs (TEST_PLAN §5). No network.
import type { ChatMsg, LLM, ProviderMeta } from '../../src';
import { ProviderError } from '../../src';

export type Recorded = unknown | ProviderError | { text: string };

export function meta(id: string): ProviderMeta {
  return { id, label: id, kind: 'free', needsKey: true, offline: false, privacy: 'third-party', trainsOnInput: 'unknown', termsUrl: 'https://example.test/terms', termsCheckedOn: '2026-12-01', endpoints: ['https://example.test'] };
}

export interface MockCall {
  kind: 'complete' | 'chat';
  purpose: string;
  system: string;
  user?: string;
  messages?: ChatMsg[];
  temperature?: number;
}

export class MockLLM implements LLM {
  readonly meta: ProviderMeta;
  readonly caps = { streaming: false, structuredOutput: true };
  readonly calls: MockCall[];
  private readonly queue: Recorded[];

  constructor(id: string, outputs: Recorded[], private readonly purpose = 'unbound', shared?: { calls: MockCall[]; queue: Recorded[] }) {
    this.meta = meta(id);
    this.calls = shared?.calls ?? [];
    this.queue = shared?.queue ?? [...outputs];
  }

  withPurpose(purpose: string): LLM {
    return new MockLLM(this.meta.id, [], purpose, { calls: this.calls, queue: this.queue });
  }

  private next(): Recorded {
    if (this.queue.length === 0) throw new ProviderError('unknown', this.meta.id, 'mock queue empty');
    const o = this.queue.shift();
    if (o instanceof ProviderError) throw o;
    return o;
  }

  async *chat(req: Parameters<LLM['chat']>[0]): AsyncIterable<{ delta: string }> {
    this.calls.push({ kind: 'chat', purpose: this.purpose, system: req.system, messages: req.messages, ...(req.temperature !== undefined ? { temperature: req.temperature } : {}) });
    const o = this.next() as { text: string };
    yield { delta: o.text };
  }

  async complete<T>(req: { system: string; user: string; jsonSchema: object; parse: (x: unknown) => T; temperature?: number }): Promise<T> {
    this.calls.push({ kind: 'complete', purpose: this.purpose, system: req.system, user: req.user, ...(req.temperature !== undefined ? { temperature: req.temperature } : {}) });
    return req.parse(this.next());
  }
}

export const NAMES = { targetLangName: 'Spanish', supportLangName: 'English' };
export const CTX = {
  targetLang: 'es',
  variety: 'es-ES',
  levelLabel: '≈ A2',
  supportLang: 'en',
  knownLanguages: [
    { lang: 'de', level: 'native' },
    { lang: 'fr', level: 'B1' },
  ],
  focusTags: ['SER-ESTAR', 'ACC'],
  registerDefault: 'Castilian forms, vosotros, tú with peers',
  forbiddenProduction: [],
  tutorNotes: 'French speakers: watch false friends.',
};
