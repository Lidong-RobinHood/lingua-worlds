// Build-time voices per pack (CONTENT_PIPELINE §7; licences in licence-ledger.csv and assets/LICENSES/).
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { generatedDir } from '../lib/paths.ts';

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

/**
 * ADR-0078: a variety-specific voice where the pack has one (each approved by the owner after a listening test).
 * Items of any other variety, and untagged text, keep the pack voice, so their clip hashes do not change.
 */
export const VARIETY_VOICES: Record<string, Record<string, VoiceDef>> = {
  es: { 'es-419': { engine: 'kokoro', voiceId: 'kokoro:ef_dora:es-419', voice: 'ef_dora', lang: 'es-419', engineVersion: 'kokoro-v1.0-onnx', credit: 'Spanish audio synthesised with Kokoro-82M by hexgrad (Apache-2.0), voice ef_dora with Latin American pronunciation' } },
};

/** The voice for a text of the given variety in a pack (pack voice when the variety has none of its own). */
export function voiceFor(pack: string, variety?: string): VoiceDef | undefined {
  return (variety ? VARIETY_VOICES[pack]?.[variety] : undefined) ?? VOICES[pack];
}

/**
 * ADR-0078: which lines a speaker of another variety says (generated/<pack>/voice-variety.json, `{ "<line id>": "<variety>" }`).
 * Per line, not per item: a Spain speaker talking about Latin American usage keeps the Spain voice.
 */
export function lineVarieties(pack: string): Map<string, string> {
  const f = resolve(generatedDir(pack), 'voice-variety.json');
  return new Map(existsSync(f) ? Object.entries(JSON.parse(readFileSync(f, 'utf8')) as Record<string, string>) : []);
}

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
