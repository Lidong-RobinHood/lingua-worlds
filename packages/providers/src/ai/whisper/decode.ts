// Whisper greedy decoding over two ONNX sessions (ADR-0055): encoder once, then the merged decoder token by
// token with its key/value cache. Structural types only, so the loop is unit-tested with scripted sessions and
// runs unchanged on onnxruntime-web in the worker. No timestamps, no translation, no prompt: the expected
// answer is never given to the recogniser (it would hide learner errors, ADR-0034).
import { N_FRAMES, N_MELS, SAMPLE_RATE, logMel } from './mel';

export interface TensorLike {
  data: ArrayLike<number> | ArrayLike<bigint>;
  dims: readonly number[];
}
export interface SessionLike {
  run(feeds: Record<string, TensorLike>): Promise<Record<string, TensorLike>>;
}
export type TensorCtor = new (type: 'float32' | 'int64' | 'bool', data: Float32Array | BigInt64Array | Uint8Array, dims: number[]) => TensorLike;

/** `model.json` next to the weights (written by `pnpm speech:fetch`). */
export interface WhisperManifest {
  id: string;
  revision: string;
  files: { name: string; bytes: number; sha256: string }[];
  layers: number;
  heads: number;
  dModel: number;
  sot: number;
  eot: number;
  transcribe: number;
  noSpeech: number;
  noTimestamps: number;
  /** Primary language subtag → language token id. */
  langToId: Record<string, number>;
  suppress: number[];
  beginSuppress: number[];
}

export interface WhisperRuntime {
  Tensor: TensorCtor;
  encoder: SessionLike;
  decoder: SessionLike;
  manifest: WhisperManifest;
  /** Token strings by id, in the byte-level BPE spelling of the vocabulary file. */
  tokens: readonly string[];
}

/** Below this peak level the recording is treated as silence (Whisper invents text for silence). */
export const SILENCE_PEAK = 0.01;
const NO_SPEECH_P = 0.6;

/** Primary subtag of a BCP-47 tag, as Whisper names its languages. */
export function whisperLanguage(tag: string): string {
  return (tag.split(/[-_]/)[0] ?? '').toLowerCase();
}

// GPT-2 byte-level BPE: every byte is spelled as one printable character.
let byteOf: Map<string, number> | undefined;
function byteTable(): Map<string, number> {
  if (byteOf) return byteOf;
  const printable = (b: number) => (b >= 33 && b <= 126) || (b >= 161 && b <= 172) || (b >= 174 && b <= 255);
  byteOf = new Map();
  let extra = 0;
  for (let b = 0; b < 256; b++) byteOf.set(String.fromCharCode(printable(b) ? b : 256 + extra++), b);
  return byteOf;
}

export function decodeTokens(ids: readonly number[], tokens: readonly string[], eot: number): string {
  const table = byteTable();
  const bytes: number[] = [];
  for (const id of ids) {
    if (id >= eot) continue; // special tokens
    for (const ch of tokens[id] ?? '') {
      const b = table.get(ch);
      if (b !== undefined) bytes.push(b);
    }
  }
  return new TextDecoder('utf-8').decode(new Uint8Array(bytes)).replace(/�/g, '').trim();
}

/** True when the tail of `ids` repeats itself (a decoding loop on unclear audio). */
export function looping(ids: readonly number[]): boolean {
  const n = ids.length;
  if (n >= 4 && ids.slice(n - 4).every((x) => x === ids[n - 1])) return true;
  for (const span of [2, 3, 4, 6, 8]) {
    if (n < span * 3) continue;
    let same = true;
    for (let i = 0; i < span * 2 && same; i++) same = ids[n - 1 - i] === ids[n - 1 - i - span];
    if (same) return true;
  }
  return false;
}

function argmax(row: ArrayLike<number>, start: number, limit: number, banned: ReadonlySet<number>): number {
  let best = -1;
  let bestV = -Infinity;
  for (let i = 0; i < limit; i++) {
    const v = row[start + i] as number;
    if (v > bestV && !banned.has(i)) {
      bestV = v;
      best = i;
    }
  }
  return best;
}

function probability(row: ArrayLike<number>, start: number, size: number, id: number): number {
  let max = -Infinity;
  for (let i = 0; i < size; i++) max = Math.max(max, row[start + i] as number);
  let sum = 0;
  for (let i = 0; i < size; i++) sum += Math.exp((row[start + i] as number) - max);
  return Math.exp((row[start + id] as number) - max) / sum;
}

export function peakLevel(pcm: Float32Array): number {
  let peak = 0;
  for (let i = 0; i < pcm.length; i++) peak = Math.max(peak, Math.abs(pcm[i]!));
  return peak;
}

/** Transcribes up to 30 s of 16 kHz mono audio in the language `lang` (BCP-47). Empty string = nothing heard. */
export async function transcribePcm(rt: WhisperRuntime, pcm: Float32Array, lang: string): Promise<string> {
  const m = rt.manifest;
  const langId = m.langToId[whisperLanguage(lang)];
  if (langId === undefined) throw new Error('unsupported-language');
  if (pcm.length === 0 || peakLevel(pcm) < SILENCE_PEAK) return '';
  const T = rt.Tensor;
  const enc = await rt.encoder.run({ input_features: new T('float32', logMel(pcm), [1, N_MELS, N_FRAMES]) });
  const hidden = enc['last_hidden_state']!;

  const headDim = m.dModel / m.heads;
  const empty = () => new T('float32', new Float32Array(0), [1, m.heads, 0, headDim]);
  const past: Record<string, TensorLike> = {};
  for (let i = 0; i < m.layers; i++) for (const part of ['decoder', 'encoder']) for (const kv of ['key', 'value']) past[`past_key_values.${i}.${part}.${kv}`] = empty();

  const seconds = Math.min(30, pcm.length / SAMPLE_RATE);
  const maxNew = Math.min(200, 12 + Math.ceil(seconds * 12));
  const always = new Set(m.suppress);
  const first = new Set([...m.suppress, ...m.beginSuppress]);
  const out: number[] = [];
  let input = [m.sot, langId, m.transcribe, m.noTimestamps];
  for (let step = 0; step < maxNew; step++) {
    const res = await rt.decoder.run({
      input_ids: new T('int64', BigInt64Array.from(input.map((x) => BigInt(x))), [1, input.length]),
      encoder_hidden_states: hidden,
      use_cache_branch: new T('bool', Uint8Array.from([step === 0 ? 0 : 1]), [1]),
      ...past,
    });
    const logits = res['logits']!;
    const vocab = logits.dims[2]!;
    const row = logits.data as ArrayLike<number>;
    // after <|startoftranscript|> the model says how likely the audio holds no speech at all
    if (step === 0 && probability(row, 0, vocab, m.noSpeech) > NO_SPEECH_P) return '';
    // only text tokens and end-of-text may follow (no timestamps, no task tokens)
    const next = argmax(row, (logits.dims[1]! - 1) * vocab, m.eot + 1, step === 0 ? first : always);
    for (let i = 0; i < m.layers; i++) {
      for (const kv of ['key', 'value']) {
        past[`past_key_values.${i}.decoder.${kv}`] = res[`present.${i}.decoder.${kv}`]!;
        // the cross-attention cache is produced by the first pass only
        if (step === 0) past[`past_key_values.${i}.encoder.${kv}`] = res[`present.${i}.encoder.${kv}`]!;
      }
    }
    if (next < 0 || next === m.eot) break;
    out.push(next);
    if (looping(out)) break;
    input = [next];
  }
  return decodeTokens(out, rt.tokens, m.eot);
}
