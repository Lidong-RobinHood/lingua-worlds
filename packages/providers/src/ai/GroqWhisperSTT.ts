// GroqWhisperSTT (ARCHITECTURE §3.3, ADR-0034 route 2): the documented STT once the learner enables speech and
// adds a Groq key. Audio of one utterance is sent to Groq's OpenAI-compatible transcription endpoint through the
// Http port (request log). Transcripts are marked `autoCorrected`: Whisper normalises learner errors, so a
// transcript is never a pronunciation judgement and only grades transcript-sensitive items (core SpeechGrading).
import type { AbortSignalLike, BlobLike, Capabilities, LangTag, ProviderMeta, Recorder, STT, SttResult, SttSession } from '@lw/core';
import { GROQ_WHISPER, ProviderError, STT_TIMEOUT_MS } from '@lw/core';
import type { AdapterDeps } from './common';
import { readKey, sendWithTimeout } from './common';
import { recordingFileName } from '../platform/web/pcm';

export const GROQ_TRANSCRIBE_URL = `${GROQ_WHISPER.meta.endpoints[0]}/openai/v1/audio/transcriptions`;


/** ISO-639-1 primary subtag of a BCP-47 tag (Whisper's `language` field). */
export function primaryLanguage(tag: LangTag): string {
  return (tag.split(/[-_]/)[0] ?? '').toLowerCase();
}

/** multipart/form-data body as one Blob (the Http port takes string | Blob). */
export function multipartBody(fields: Record<string, string>, file: { name: string; field: string; blob: BlobLike }, boundary: string): Blob {
  const parts: BlobPart[] = [];
  for (const [k, v] of Object.entries(fields)) parts.push(`--${boundary}\r\nContent-Disposition: form-data; name="${k}"\r\n\r\n${v}\r\n`);
  parts.push(`--${boundary}\r\nContent-Disposition: form-data; name="${file.field}"; filename="${file.name}"\r\nContent-Type: ${file.blob.type || 'application/octet-stream'}\r\n\r\n`);
  parts.push(file.blob as unknown as Blob);
  parts.push(`\r\n--${boundary}--\r\n`);
  return new Blob(parts);
}

export class GroqWhisperSTT implements STT {
  readonly meta: ProviderMeta = GROQ_WHISPER.meta;
  readonly caps: Capabilities = GROQ_WHISPER.caps;

  constructor(
    private readonly deps: AdapterDeps & {
      recorder?: Recorder;
      randomHex?: () => string;
      /**
       * Re-packs the recording as 16 kHz mono WAV before the upload (ADR-0055). iPhone records fragmented MP4,
       * which transcription services may refuse; WAV is read everywhere and is small (32 KB per second). If the
       * conversion fails, the original recording is sent with the file extension of its real container.
       */
      toWav?: (audio: BlobLike) => Promise<BlobLike>;
    },
    private readonly purpose = 'speech to text',
  ) {}

  private boundary(): string {
    const hex = this.deps.randomHex ? this.deps.randomHex() : Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, '0')).join('');
    return `lw-${hex}`;
  }

  /** True when a Groq key is saved (a locked vault still counts: unlocking happens on the user action). */
  async isAvailable(_lang: LangTag): Promise<boolean> {
    try {
      return (await this.deps.vault.get(GROQ_WHISPER.keyId)) !== undefined;
    } catch {
      return true;
    }
  }

  /** `prompt` is passed to Whisper as context; callers must never put the expected answer in it. */
  async transcribe(audio: BlobLike, opts: { lang: LangTag; prompt?: string; signal?: AbortSignalLike }): Promise<SttResult> {
    if (audio.size === 0) throw new ProviderError('unknown', this.meta.id, 'no-audio');
    const key = await readKey(this.deps.vault, GROQ_WHISPER.keyId, this.meta.id);
    let file = audio;
    if (this.deps.toWav) {
      try {
        file = await this.deps.toWav(audio);
      } catch {
        file = audio;
      }
    }
    const boundary = this.boundary();
    const fields: Record<string, string> = { model: this.deps.model ?? GROQ_WHISPER.defaultModel!, language: primaryLanguage(opts.lang), response_format: 'json', temperature: '0' };
    if (opts.prompt) fields['prompt'] = opts.prompt;
    const body = multipartBody(fields, { field: 'file', name: recordingFileName(file.type), blob: file }, boundary);
    const res = await sendWithTimeout(
      this.deps.http,
      { url: GROQ_TRANSCRIBE_URL, method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': `multipart/form-data; boundary=${boundary}` }, body, purpose: this.purpose, providerId: this.meta.id },
      this.meta.id,
      this.deps.timeoutMs ?? STT_TIMEOUT_MS,
      opts.signal,
    );
    let data: { text?: unknown };
    try {
      data = await res.json<{ text?: unknown }>();
    } catch {
      throw new ProviderError('invalid_output', this.meta.id, 'Response was not JSON.');
    }
    if (typeof data.text !== 'string') throw new ProviderError('invalid_output', this.meta.id, 'No transcript.');
    return { text: data.text.trim(), autoCorrected: true };
  }

  /** Push-to-talk: records with the Recorder port; `stop()` sends the utterance and reports `final`. */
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
          // `hints` are deliberately NOT sent as a Whisper prompt: biasing the recogniser toward the expected
          // answer would hide learner errors and break transcript grading.
          on.final(await this.transcribe(blob, { lang: opts.lang, ...(opts.signal ? { signal: opts.signal } : {}) }));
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
