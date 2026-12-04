// WhisperLocalSTT (ADR-0055; un-parks ARCHITECTURE §3.3 `WhisperWasmSTT` with a smaller model): speech
// recognition that runs on the device, for the places where the browser has none (iPhone Home Screen apps)
// and for learners who want no audio to leave the device. Push-to-talk through the Recorder port; the
// recording is decoded to 16 kHz samples and handed to the engine. No Http call, no key, no request-log row:
// nothing leaves the device.
// Transcripts are marked `autoCorrected` like every recogniser's: they never judge pronunciation (ADR-0034).
import type { AbortSignalLike, BlobLike, Capabilities, LangTag, ProviderMeta, Recorder, STT, SttResult, SttSession } from '@lw/core';
import { ProviderError, WHISPER_LOCAL } from '@lw/core';
import type { WhisperEngine } from './WhisperEngine';

export class WhisperLocalSTT implements STT {
  readonly meta: ProviderMeta = WHISPER_LOCAL.meta;
  readonly caps: Capabilities = WHISPER_LOCAL.caps;

  constructor(private readonly deps: { engine: WhisperEngine; recorder?: Recorder; decode: (audio: BlobLike) => Promise<Float32Array> }) {}

  /** True once the model is on the device (the language is checked when transcribing). */
  async isAvailable(_lang: LangTag): Promise<boolean> {
    return (await this.deps.engine.status()).state === 'ready';
  }

  async transcribe(audio: BlobLike, opts: { lang: LangTag; prompt?: string }): Promise<SttResult> {
    if (audio.size === 0) return { text: '', autoCorrected: true };
    let pcm: Float32Array;
    try {
      pcm = await this.deps.decode(audio);
    } catch {
      throw new ProviderError('invalid_output', this.meta.id, 'cannot-decode-recording');
    }
    try {
      // `prompt` is deliberately ignored: the expected answer must never bias the recogniser
      return { text: await this.deps.engine.transcribe(pcm, opts.lang), autoCorrected: true };
    } catch (e) {
      const code = e instanceof Error ? e.message : 'error';
      throw new ProviderError(code === 'unsupported-language' ? 'unsupported_lang' : code === 'aborted' ? 'aborted' : 'unknown', this.meta.id, code);
    }
  }

  async start(opts: { lang: LangTag; interim?: boolean; hints?: string[]; signal?: AbortSignalLike }, on: { partial?(t: string): void; final(r: SttResult): void; error(e: ProviderError): void; level?(v: number): void }): Promise<SttSession> {
    const rec = this.deps.recorder;
    if (!rec || !(await rec.isAvailable())) throw new ProviderError('unknown', this.meta.id, 'no-recorder');
    await rec.start(on.level ? { onLevel: (v) => on.level!(v) } : {});
    let aborted = false;
    return {
      stop: async () => {
        const blob = await rec.stop();
        if (aborted) return;
        try {
          on.final(await this.transcribe(blob, { lang: opts.lang }));
        } catch (e) {
          on.error(e instanceof ProviderError ? e : new ProviderError('unknown', this.meta.id, 'error'));
        }
      },
      abort: () => {
        aborted = true;
        void rec.stop().catch(() => undefined);
      },
    };
  }
}
