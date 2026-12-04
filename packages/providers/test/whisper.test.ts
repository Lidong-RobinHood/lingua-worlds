// ADR-0055 on-device recogniser: the pure parts (features, token decoding, greedy loop) with scripted sessions.
// The real model is compared with the reference implementation by `pnpm speech:eval` (not in CI: 77 MB).
import { describe, expect, it } from 'vitest';
import { N_FRAMES, N_MELS, logMel, melFilters } from '../src/ai/whisper/mel';
import { decodeTokens, looping, transcribePcm, whisperLanguage } from '../src/ai/whisper/decode';
import type { SessionLike, TensorLike, WhisperManifest, WhisperRuntime } from '../src/ai/whisper/decode';

describe('log-mel features', () => {
  it('builds 80 triangular filters over 201 bins, each with positive area', () => {
    const f = melFilters();
    expect(f.length).toBe(80 * 201);
    for (let m = 0; m < 80; m++) {
      const row = f.subarray(m * 201, (m + 1) * 201);
      expect(row.reduce((a, b) => a + b, 0)).toBeGreaterThan(0);
      expect(Math.min(...row)).toBeGreaterThanOrEqual(0);
    }
    // 1 kHz (bin 25, mel 15 of 45.2) falls in band 26 of 80
    const at25 = Array.from({ length: 80 }, (_, m) => f[m * 201 + 25]!);
    expect(at25.indexOf(Math.max(...at25))).toBe(26);
  });

  it('silence is flat at the floor', () => {
    const mel = logMel(new Float32Array(16_000));
    expect(mel.length).toBe(N_MELS * N_FRAMES);
    expect(new Set(mel).size).toBe(1);
    expect(mel[0]).toBeCloseTo(-1.5, 6);
  });

  it('a 1 kHz tone lights up the band around 1 kHz for as long as it sounds, and nothing after', () => {
    const pcm = Float32Array.from({ length: 16_000 }, (_, i) => 0.5 * Math.sin((2 * Math.PI * 1000 * i) / 16_000));
    const mel = logMel(pcm);
    const column = (t: number) => Array.from({ length: N_MELS }, (_, m) => mel[m * N_FRAMES + t]!);
    const mid = column(50);
    expect(mid.indexOf(Math.max(...mid))).toBe(26);
    const peak = mel.reduce((a, b) => Math.max(a, b), -Infinity);
    const floor = mel.reduce((a, b) => Math.min(a, b), Infinity);
    expect(peak - floor).toBeCloseTo(2, 5); // 8 in log10 units, scaled by 1/4
    expect(new Set(column(200)).size).toBe(1); // 2 s in: silence
    expect(column(200)[0]).toBe(floor);
  });

  it('audio longer than 30 s is cut, not an error', () => {
    expect(logMel(new Float32Array(16_000 * 31).fill(0.1)).length).toBe(N_MELS * N_FRAMES);
  });
});

describe('token decoding', () => {
  it('joins byte-level pieces into UTF-8 text and drops special tokens', () => {
    const tokens = ['Ġho', 'la', 'Ġni', 'Ã±', 'o', 'æĹ¥'];
    expect(decodeTokens([0, 1, 9, 2, 3, 4], tokens, 9)).toBe('hola niño');
    expect(decodeTokens([5], tokens, 9)).toBe('日');
    expect(decodeTokens([], tokens, 9)).toBe('');
  });
  it('detects a repeating tail', () => {
    expect(looping([1, 2, 3, 4, 5])).toBe(false);
    expect(looping([7, 7, 7, 7])).toBe(true);
    expect(looping([1, 2, 3, 2, 3, 2, 3])).toBe(true);
    expect(looping([1, 2, 3, 1, 2, 4])).toBe(false);
  });
  it('maps a BCP-47 tag to its primary language', () => {
    expect(whisperLanguage('pt-BR')).toBe('pt');
    expect(whisperLanguage('yue')).toBe('yue');
  });
});

describe('greedy decoding with scripted sessions', () => {
  const manifest: WhisperManifest = {
    id: 't',
    revision: 'r',
    files: [],
    layers: 2,
    heads: 2,
    dModel: 8,
    sot: 12,
    eot: 10,
    transcribe: 14,
    noSpeech: 15,
    noTimestamps: 16,
    langToId: { xx: 13 },
    suppress: [3],
    beginSuppress: [0, 10],
  };
  const VOCAB = 20;
  class T implements TensorLike {
    constructor(
      public type: string,
      public data: Float32Array | BigInt64Array | Uint8Array,
      public dims: number[],
    ) {}
  }
  const tokens = ['Ġ', 'Ġuno', 'Ġdos', 'X', 'Ġtres'];
  const speech = Float32Array.from({ length: 16_000 }, (_, i) => 0.3 * Math.sin(i / 5));

  /** `script[step]` = scores by token id for that step; the first step may also set P(no speech). */
  function runtime(script: Record<number, number>[], noSpeech = -30): { rt: WhisperRuntime; calls: Record<string, TensorLike>[]; encoded: number } {
    const calls: Record<string, TensorLike>[] = [];
    const state = { encoded: 0 };
    const encoder: SessionLike = {
      run: async (feeds) => {
        state.encoded++;
        expect(feeds['input_features']!.dims).toEqual([1, 80, 3000]);
        return { last_hidden_state: new T('float32', new Float32Array(4), [1, 1, 4]) };
      },
    };
    const decoder: SessionLike = {
      run: async (feeds) => {
        const step = calls.length;
        calls.push(feeds);
        const n = feeds['input_ids']!.dims[1]!;
        const logits = new Float32Array(n * VOCAB).fill(-10);
        if (step === 0) logits[manifest.noSpeech] = noSpeech;
        for (const [id, v] of Object.entries(script[step] ?? { [manifest.eot]: 5 })) logits[(n - 1) * VOCAB + Number(id)] = v;
        const out: Record<string, TensorLike> = { logits: new T('float32', logits, [1, n, VOCAB]) };
        for (let i = 0; i < manifest.layers; i++)
          for (const kv of ['key', 'value']) {
            out[`present.${i}.decoder.${kv}`] = new T('float32', new Float32Array([step]), [1, 2, step + 1, 4]);
            out[`present.${i}.encoder.${kv}`] = new T('float32', new Float32Array([step]), [1, 2, step === 0 ? 1 : 0, 4]);
          }
        return out;
      },
    };
    return { rt: { Tensor: T, encoder, decoder, manifest, tokens }, calls, get encoded() {
      return state.encoded;
    } };
  }

  it('prompts with start, language, transcribe, no-timestamps; then feeds one token at a time with the cache', async () => {
    const r = runtime([{ 1: 5 }, { 2: 5 }, { 10: 5 }]);
    expect(await transcribePcm(r.rt, speech, 'xx-YY')).toBe('uno dos');
    expect(r.calls).toHaveLength(3);
    expect(Array.from(r.calls[0]!['input_ids']!.data as ArrayLike<bigint>).map(Number)).toEqual([12, 13, 14, 16]);
    expect(Array.from(r.calls[0]!['use_cache_branch']!.data as ArrayLike<number>)).toEqual([0]);
    expect(r.calls[0]!['past_key_values.1.decoder.key']!.dims).toEqual([1, 2, 0, 4]);
    expect(Array.from(r.calls[1]!['input_ids']!.data as ArrayLike<bigint>).map(Number)).toEqual([1]);
    expect(Array.from(r.calls[1]!['use_cache_branch']!.data as ArrayLike<number>)).toEqual([1]);
    // decoder cache follows every step; the cross-attention cache stays the one from the first pass
    expect(r.calls[2]!['past_key_values.0.decoder.key']!.dims).toEqual([1, 2, 2, 4]);
    expect(r.calls[2]!['past_key_values.0.encoder.value']!.dims).toEqual([1, 2, 1, 4]);
  });

  it('never starts with a blank or the end token, never emits suppressed, task or timestamp tokens', async () => {
    const r = runtime([{ 0: 9, 10: 8, 4: 1 }, { 3: 9, 17: 9, 14: 9, 2: 1 }, { 10: 5 }]);
    expect(await transcribePcm(r.rt, speech, 'xx')).toBe('tres dos');
  });

  it('stops a repeating loop', async () => {
    const r = runtime(Array.from({ length: 30 }, () => ({ 1: 5 })));
    expect(await transcribePcm(r.rt, speech, 'xx')).toBe('uno uno uno uno');
  });

  it('silence and "no speech" give an empty transcript', async () => {
    const quiet = runtime([{ 1: 5 }]);
    expect(await transcribePcm(quiet.rt, new Float32Array(16_000), 'xx')).toBe('');
    expect(quiet.encoded).toBe(0);
    const none = runtime([{ 1: 5 }], 20);
    expect(await transcribePcm(none.rt, speech, 'xx')).toBe('');
  });

  it('rejects a language the model does not know', async () => {
    await expect(transcribePcm(runtime([]).rt, speech, 'qq')).rejects.toThrow('unsupported-language');
  });
});
