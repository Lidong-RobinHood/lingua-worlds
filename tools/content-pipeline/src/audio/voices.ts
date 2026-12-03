// Build-time voices per pack (CONTENT_PIPELINE §7; licences in licence-ledger.csv and assets/LICENSES/).
import { createHash } from 'node:crypto';

export interface VoiceDef {
  engine: 'voicevox' | 'kokoro';
  /** Stable id stored in the manifest, e.g. "voicevox:2". */
  voiceId: string;
  /** Engine-specific voice: VOICEVOX style id or Kokoro voice name. */
  voice: string;
  /** Kokoro language code (espeak) when engine = kokoro. */
  lang?: string;
  engineVersion: string;
  credit: string;
}

export const VOICES: Record<string, VoiceDef> = {
  ja: { engine: 'voicevox', voiceId: 'voicevox:2', voice: '2', engineVersion: 'voicevox-engine-0.26.2', credit: 'VOICEVOX:四国めたん' },
  fr: { engine: 'kokoro', voiceId: 'kokoro:ff_siwis', voice: 'ff_siwis', lang: 'fr-fr', engineVersion: 'kokoro-v1.0-onnx', credit: 'Kokoro-82M (hexgrad, Apache-2.0), voice ff_siwis trained on SIWIS (CC BY 4.0)' },
  es: { engine: 'kokoro', voiceId: 'kokoro:ef_dora', voice: 'ef_dora', lang: 'es', engineVersion: 'kokoro-v1.0-onnx', credit: 'Spanish audio synthesised with Kokoro-82M by hexgrad (Apache-2.0), voice ef_dora' },
};

export const AUDIO_RATE = 1.0;

/** CONTENT_PIPELINE §7: file name = sha256(voiceId|text|rate|engineVersion) (first 32 hex digits). */
export function clipHash(v: VoiceDef, text: string, rate = AUDIO_RATE): string {
  return createHash('sha256').update(`${v.voiceId}|${text}|${rate}|${v.engineVersion}`).digest('hex').slice(0, 32);
}

export interface AudioManifestRow {
  durMs: number;
  voiceId: string;
  loudness: number;
  pitch?: { morae: string[]; levels: number[] };
}
