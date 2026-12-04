// Recording helpers shared by the speech adapters (ADR-0055). A browser recording arrives in whatever container
// the platform writes (Chromium: WebM/Opus; iPhone: fragmented MP4/AAC; Firefox: Ogg/Opus). Recognisers want
// plain samples, so one utterance is decoded once to 16 kHz mono and, for an upload, wrapped as a small WAV file
// that every transcription service reads. The pure functions have no browser API; `decodeToPcm16k` does.
import type { BlobLike } from '@lw/core';

export const PCM_RATE = 16_000;

/** MediaRecorder types in order of preference; the first one the platform supports is used. */
export const RECORDING_TYPES = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/ogg'] as const;

export function pickRecordingMime(isSupported: (type: string) => boolean): string | undefined {
  return RECORDING_TYPES.find((t) => {
    try {
      return isSupported(t);
    } catch {
      return false;
    }
  });
}

const EXT: Record<string, string> = {
  'audio/webm': 'webm',
  'audio/ogg': 'ogg',
  'audio/mp4': 'm4a',
  'audio/x-m4a': 'm4a',
  'audio/aac': 'm4a',
  'audio/mpeg': 'mp3',
  'audio/wav': 'wav',
  'audio/x-wav': 'wav',
  'audio/wave': 'wav',
  'audio/flac': 'flac',
};

/** File name for an upload: the extension tells the service which container it gets (`audio/mp4;codecs=…` → m4a). */
export function recordingFileName(mime: string, base = 'utterance'): string {
  const type = (mime.split(';')[0] ?? '').trim().toLowerCase();
  return `${base}.${EXT[type] ?? 'webm'}`;
}

export function mixToMono(channels: readonly Float32Array[]): Float32Array {
  if (channels.length === 0) return new Float32Array(0);
  if (channels.length === 1) return channels[0]!;
  const out = new Float32Array(channels[0]!.length);
  for (const c of channels) for (let i = 0; i < out.length; i++) out[i]! += c[i]! / channels.length;
  return out;
}

/** Resamples by averaging (downsampling) or linear interpolation (upsampling). Speech-grade, not hi-fi. */
export function resample(pcm: Float32Array, from: number, to: number): Float32Array {
  if (from === to || pcm.length === 0) return pcm;
  const ratio = from / to;
  const out = new Float32Array(Math.round(pcm.length / ratio));
  for (let i = 0; i < out.length; i++) {
    if (ratio > 1) {
      const a = Math.floor(i * ratio);
      const b = Math.min(pcm.length, Math.max(a + 1, Math.floor((i + 1) * ratio)));
      let sum = 0;
      for (let j = a; j < b; j++) sum += pcm[j]!;
      out[i] = sum / (b - a);
    } else {
      const x = i * ratio;
      const a = Math.floor(x);
      const b = Math.min(pcm.length - 1, a + 1);
      out[i] = pcm[a]! + (pcm[b]! - pcm[a]!) * (x - a);
    }
  }
  return out;
}

/** 16-bit mono PCM WAV (RIFF) bytes. */
export function encodeWav(pcm: Float32Array, sampleRate = PCM_RATE): Uint8Array {
  const bytes = new Uint8Array(44 + pcm.length * 2);
  const v = new DataView(bytes.buffer);
  const ascii = (at: number, s: string) => {
    for (let i = 0; i < s.length; i++) bytes[at + i] = s.charCodeAt(i);
  };
  ascii(0, 'RIFF');
  v.setUint32(4, 36 + pcm.length * 2, true);
  ascii(8, 'WAVEfmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); // PCM
  v.setUint16(22, 1, true); // mono
  v.setUint32(24, sampleRate, true);
  v.setUint32(28, sampleRate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  ascii(36, 'data');
  v.setUint32(40, pcm.length * 2, true);
  for (let i = 0; i < pcm.length; i++) {
    const s = Math.max(-1, Math.min(1, pcm[i]!));
    v.setInt16(44 + i * 2, Math.round(s < 0 ? s * 0x8000 : s * 0x7fff), true);
  }
  return bytes;
}

/** Root-mean-square level of a block of samples, scaled so normal speech sits around 0.3–0.8 (meter only). */
export function meterLevel(samples: ArrayLike<number>): number {
  let sum = 0;
  for (let i = 0; i < samples.length; i++) sum += samples[i]! * samples[i]!;
  const rms = samples.length ? Math.sqrt(sum / samples.length) : 0;
  return Math.min(1, rms * 5);
}

interface DecodedAudio {
  sampleRate: number;
  numberOfChannels: number;
  getChannelData(i: number): Float32Array;
}
interface DecodingContext {
  decodeAudioData(data: ArrayBuffer): Promise<DecodedAudio>;
  close?(): Promise<void>;
}

function decodingContext(): DecodingContext {
  const w = window as unknown as { OfflineAudioContext?: new (channels: number, length: number, rate: number) => DecodingContext; webkitOfflineAudioContext?: new (channels: number, length: number, rate: number) => DecodingContext; AudioContext?: new () => DecodingContext; webkitAudioContext?: new () => DecodingContext };
  const Offline = w.OfflineAudioContext ?? w.webkitOfflineAudioContext;
  try {
    // decodes straight to 16 kHz where the platform accepts that rate (no output device, no gesture needed)
    if (Offline) return new Offline(1, 1, PCM_RATE);
  } catch {
    // older WebKit: only the hardware rate; resampled below
  }
  const Ctx = w.AudioContext ?? w.webkitAudioContext;
  if (!Ctx) throw new Error('no-audio-context');
  return new Ctx();
}

/** One recording → 16 kHz mono samples. Throws when the platform cannot decode its own recording. */
export async function decodeToPcm16k(blob: BlobLike, makeContext: () => DecodingContext = decodingContext): Promise<Float32Array> {
  const ctx = makeContext();
  try {
    const buf = await ctx.decodeAudioData(await blob.arrayBuffer());
    const mono = mixToMono(Array.from({ length: buf.numberOfChannels }, (_, i) => buf.getChannelData(i)));
    return resample(mono, buf.sampleRate, PCM_RATE);
  } finally {
    void ctx.close?.().catch(() => undefined);
  }
}

/** One recording → a 16 kHz mono WAV blob (about 32 KB per second). */
export async function toWav16k(blob: BlobLike, makeContext?: () => DecodingContext): Promise<BlobLike> {
  const pcm = await decodeToPcm16k(blob, makeContext);
  return new Blob([encodeWav(pcm) as unknown as BlobPart], { type: 'audio/wav' });
}
