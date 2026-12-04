// WebSpeechSTT (ARCHITECTURE §3.3, ADR-0034 route 3): only where `isAvailable()` is true at runtime (Android
// Chrome, desktop); never assumed in iPhone Home Screen apps. Audio goes to the browser vendor (Google/Apple),
// which the consent sheet discloses. The browser makes that network call itself, so the adapter appends a
// request-log row per recognition session (PRIVACY P7) through the injected `log` function.
import type { Capabilities, LangTag, ProviderMeta, RequestLogRow, STT, SttResult, SttSession } from '@lw/core';
import { ProviderError, WEB_SPEECH } from '@lw/core';

/** The subset of the Web Speech API the adapter uses (structural, for tests). */
export interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((ev: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string; confidence: number }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
export type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

export const WEB_SPEECH_LOG_ORIGIN = 'browser-speech-service';

/**
 * iPhone/iPad Home Screen web apps: the constructor may exist, but recognition never starts there
 * ("service-not-allowed"). The route is treated as absent (CLAUDE.md known traps, ADR-0034).
 */
function iosStandalone(): boolean {
  return typeof navigator !== 'undefined' && (navigator as unknown as { standalone?: boolean }).standalone === true;
}

function defaultCtor(): SpeechRecognitionCtor | undefined {
  const w = (typeof window !== 'undefined' ? window : undefined) as unknown as { SpeechRecognition?: SpeechRecognitionCtor; webkitSpeechRecognition?: SpeechRecognitionCtor } | undefined;
  return w?.SpeechRecognition ?? w?.webkitSpeechRecognition;
}

const ERRORS: Record<string, ProviderError['code']> = {
  'not-allowed': 'auth',
  'service-not-allowed': 'auth',
  network: 'offline',
  aborted: 'aborted',
  'language-not-supported': 'unsupported_lang',
  'audio-capture': 'auth',
};

export class WebSpeechSTT implements STT {
  readonly meta: ProviderMeta = WEB_SPEECH.meta;
  readonly caps: Capabilities = WEB_SPEECH.caps;

  constructor(
    private readonly deps: { log: (row: RequestLogRow) => Promise<void>; now: () => number; ctor?: () => SpeechRecognitionCtor | undefined; standalone?: () => boolean },
    private readonly purpose = 'speech to text',
  ) {}

  private ctor(): SpeechRecognitionCtor | undefined {
    return (this.deps.ctor ?? defaultCtor)();
  }

  async isAvailable(_lang: LangTag): Promise<boolean> {
    return this.ctor() !== undefined && !(this.deps.standalone ?? iosStandalone)();
  }

  async start(opts: { lang: LangTag; interim?: boolean }, on: { partial?(t: string): void; final(r: SttResult): void; error(e: ProviderError): void; level?(v: number): void }): Promise<SttSession> {
    const Ctor = this.ctor();
    if (!Ctor) throw new ProviderError('unknown', this.meta.id, 'unavailable');
    const rec = new Ctor();
    rec.lang = opts.lang;
    rec.interimResults = !!opts.interim;
    rec.continuous = false;
    rec.maxAlternatives = 1;
    let done = false;
    let heard = '';
    rec.onresult = (ev) => {
      let text = '';
      let isFinal = false;
      let confidence: number | undefined;
      for (let i = 0; i < ev.results.length; i++) {
        const r = ev.results[i]!;
        const alt = r[0];
        if (!alt) continue;
        text += alt.transcript;
        if (r.isFinal) {
          isFinal = true;
          confidence = alt.confidence;
        }
      }
      if (isFinal && !done) {
        done = true;
        on.final({ text: text.trim(), autoCorrected: true, ...(confidence !== undefined ? { confidence } : {}) });
      } else if (!isFinal) {
        heard = text;
        on.partial?.(text);
      }
    };
    rec.onerror = (ev) => {
      if (done) return;
      done = true;
      // "no-speech" is not a failure: nothing was heard
      if (ev.error === 'no-speech') on.final({ text: '', autoCorrected: true });
      else on.error(new ProviderError(ERRORS[ev.error] ?? 'unknown', this.meta.id, ev.error));
    };
    // The recogniser can end without a result and without an error (silence, or Stop before anything was
    // recognised). Without this the screen would wait forever: report what was heard so far, or nothing.
    rec.onend = () => {
      if (done) return;
      done = true;
      on.final({ text: heard.trim(), autoCorrected: true });
    };
    // start() runs in the same task as the tap (Safari needs the user action); the log row follows
    try {
      rec.start();
    } catch (e) {
      done = true;
      throw new ProviderError('unknown', this.meta.id, (e as { name?: string } | undefined)?.name ?? 'start-failed');
    }
    await this.deps.log({ ts: this.deps.now(), providerId: this.meta.id, purpose: this.purpose, origin: WEB_SPEECH_LOG_ORIGIN, method: 'POST', bytesOut: 0, status: 0 });
    return {
      stop: async () => rec.stop(),
      abort: () => {
        done = true;
        rec.abort();
      },
    };
  }
}
