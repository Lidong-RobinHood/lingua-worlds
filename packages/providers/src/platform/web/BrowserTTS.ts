// ARCHITECTURE §3.3 `BrowserTTS` (TTS port): the device's own speech synthesis, used for single words that have no
// pack clip (word sheet, ADR-0052). Privacy (golden rule 9): only voices the platform reports as local
// (`localService`) are offered — some browsers also list network voices that would send the text to a third party;
// those are never used. No voice for the language → `listVoices` is empty and the UI offers no button.
// iOS note (CLAUDE.md known traps): speech stops when the phone locks; it is started by a tap only.
import type { SpeakHandle, TTS, TtsOpts, Voice } from '@lw/core';

interface SynthVoice {
  voiceURI: string;
  name: string;
  lang: string;
  localService: boolean;
}
interface Utterance {
  lang: string;
  rate: number;
  voice: SynthVoice | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
}
export interface SynthLike {
  getVoices(): SynthVoice[];
  speak(u: Utterance): void;
  cancel(): void;
  addEventListener?(type: 'voiceschanged', cb: () => void): void;
}

const sameLang = (voice: string, want: string) => voice.replace('_', '-').toLowerCase().split('-')[0] === want.toLowerCase().split('-')[0];

export class BrowserTTS implements TTS {
  readonly meta = { id: 'browser-tts', label: 'Device voice', kind: 'free' as const, needsKey: false, offline: true, privacy: 'local' as const, trainsOnInput: 'no' as const, termsUrl: '', termsCheckedOn: '2026-12-04', endpoints: [] };
  readonly caps = {};

  /** `synth` and `makeUtterance` are injected so tests need no browser; both are absent where the platform has no speech. */
  constructor(
    private readonly synth: SynthLike | undefined,
    private readonly makeUtterance: (text: string) => Utterance,
  ) {}

  async listVoices(lang: string): Promise<Voice[]> {
    if (!this.synth) return [];
    let voices = this.synth.getVoices();
    if (!voices.length && this.synth.addEventListener) {
      // some platforms fill the list a moment after the first call
      await new Promise<void>((done) => {
        const t = setTimeout(done, 400);
        this.synth!.addEventListener!('voiceschanged', () => {
          clearTimeout(t);
          done();
        });
      });
      voices = this.synth.getVoices();
    }
    return voices.filter((v) => v.localService && sameLang(v.lang, lang)).map((v) => ({ id: v.voiceURI, label: v.name, lang: v.lang }));
  }

  async speak(text: string, opts: TtsOpts): Promise<SpeakHandle> {
    const synth = this.synth;
    const voices = synth ? synth.getVoices().filter((v) => v.localService && sameLang(v.lang, opts.lang)) : [];
    const tag = (v: SynthVoice) => v.lang.replace('_', '-').toLowerCase();
    const exact = (l: string) => voices.find((v) => tag(v) === l.toLowerCase());
    const voice = voices.find((v) => v.voiceURI === opts.voiceId) ?? [opts.lang, ...(opts.langFallbacks ?? [])].map(exact).find(Boolean) ?? voices[0];
    if (!synth || !voice) return { done: Promise.resolve(), stop: () => undefined };
    synth.cancel();
    const u = this.makeUtterance(text);
    u.lang = voice.lang;
    u.voice = voice;
    u.rate = opts.rate ?? 1;
    const done = new Promise<void>((resolve) => {
      u.onend = resolve;
      u.onerror = resolve;
    });
    synth.speak(u);
    return { done, stop: () => synth.cancel() };
  }
}

/** The platform's speech synthesis, or an adapter that offers no voice. */
export function browserTts(): BrowserTTS {
  const g = globalThis as unknown as { speechSynthesis?: SynthLike; SpeechSynthesisUtterance?: new (text: string) => Utterance };
  const Ctor = g.SpeechSynthesisUtterance;
  return new BrowserTTS(g.speechSynthesis && Ctor ? g.speechSynthesis : undefined, (text) => new Ctor!(text));
}
