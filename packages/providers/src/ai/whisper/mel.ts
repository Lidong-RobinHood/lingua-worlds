// Whisper's input features (ADR-0055): 30 s of 16 kHz mono audio → 80 log-mel bands × 3000 frames, computed the
// way the reference feature extractor does (Hann window 400, hop 160, reflect padding, Slaney mel filters,
// log10 clamped to 8 below the peak, scaled to about −1…1). Pure maths: no browser API, runs in the worker.

export const SAMPLE_RATE = 16_000;
export const N_FFT = 400;
export const HOP = 160;
export const N_MELS = 80;
export const N_FRAMES = 3000;
export const N_SAMPLES = SAMPLE_RATE * 30;
const N_BINS = N_FFT / 2 + 1;

const F_SP = 200 / 3;
const MIN_LOG_HZ = 1000;
const MIN_LOG_MEL = MIN_LOG_HZ / F_SP;
const LOG_STEP = Math.log(6.4) / 27;
const hzToMel = (f: number): number => (f >= MIN_LOG_HZ ? MIN_LOG_MEL + Math.log(f / MIN_LOG_HZ) / LOG_STEP : f / F_SP);
const melToHz = (m: number): number => (m >= MIN_LOG_MEL ? MIN_LOG_HZ * Math.exp(LOG_STEP * (m - MIN_LOG_MEL)) : F_SP * m);

/** Slaney-scale, Slaney-normalised triangular filters (librosa defaults), `nMels × nBins`, row-major. */
export function melFilters(nMels = N_MELS, nFft = N_FFT, sampleRate = SAMPLE_RATE): Float32Array {
  const nBins = nFft / 2 + 1;
  const lo = hzToMel(0);
  const hi = hzToMel(sampleRate / 2);
  const pts = Array.from({ length: nMels + 2 }, (_, i) => melToHz(lo + ((hi - lo) * i) / (nMels + 1)));
  const out = new Float32Array(nMels * nBins);
  for (let m = 0; m < nMels; m++) {
    const [a, b, c] = [pts[m]!, pts[m + 1]!, pts[m + 2]!];
    const norm = 2 / (c - a);
    for (let k = 0; k < nBins; k++) {
      const f = (k * sampleRate) / nFft;
      const w = Math.min((f - a) / (b - a), (c - f) / (c - b));
      if (w > 0) out[m * nBins + k] = w * norm;
    }
  }
  return out;
}

let tables: { cos: Float32Array; sin: Float32Array; window: Float32Array; filters: Float32Array } | undefined;
function getTables() {
  if (tables) return tables;
  const cos = new Float32Array(N_FFT);
  const sin = new Float32Array(N_FFT);
  const window = new Float32Array(N_FFT);
  for (let n = 0; n < N_FFT; n++) {
    cos[n] = Math.cos((2 * Math.PI * n) / N_FFT);
    sin[n] = Math.sin((2 * Math.PI * n) / N_FFT);
    window[n] = 0.5 - 0.5 * Math.cos((2 * Math.PI * n) / N_FFT); // periodic Hann
  }
  return (tables = { cos, sin, window, filters: melFilters() });
}

/**
 * Log-mel features `[80 × 3000]` (mel-major) for up to 30 s of audio; shorter audio is padded with silence and
 * longer audio is cut. Frames that are entirely silent padding are not transformed (they sit at the floor).
 */
export function logMel(pcm: Float32Array): Float32Array {
  const { cos, sin, window, filters } = getTables();
  const half = N_FFT / 2;
  const used = Math.min(pcm.length, N_SAMPLES);
  // reflect-pad by n_fft/2 on both sides of the 30 s buffer
  const sample = (i: number): number => {
    let j = i - half;
    if (j < 0) j = -j;
    else if (j >= N_SAMPLES) j = 2 * (N_SAMPLES - 1) - j;
    return j < used ? pcm[j]! : 0;
  };
  const out = new Float32Array(N_MELS * N_FRAMES);
  const frame = new Float32Array(N_FFT);
  const power = new Float32Array(N_BINS);
  const active = new Uint8Array(N_FRAMES);
  const lastFrame = Math.min(N_FRAMES, Math.ceil((used + half) / HOP) + 1);
  let peak = -Infinity;
  for (let t = 0; t < lastFrame; t++) {
    let energy = 0;
    for (let n = 0; n < N_FFT; n++) {
      const v = sample(t * HOP + n) * window[n]!;
      frame[n] = v;
      energy += v * v;
    }
    if (energy === 0) continue;
    active[t] = 1;
    for (let k = 0; k < N_BINS; k++) {
      let re = 0;
      let im = 0;
      for (let n = 0, idx = 0; n < N_FFT; n++, idx += k) {
        if (idx >= N_FFT) idx -= N_FFT;
        re += frame[n]! * cos[idx]!;
        im -= frame[n]! * sin[idx]!;
      }
      power[k] = re * re + im * im;
    }
    for (let m = 0; m < N_MELS; m++) {
      let acc = 0;
      const row = m * N_BINS;
      for (let k = 0; k < N_BINS; k++) {
        const w = filters[row + k]!;
        if (w !== 0) acc += w * power[k]!;
      }
      const v = Math.log10(Math.max(acc, 1e-10));
      out[m * N_FRAMES + t] = v;
      if (v > peak) peak = v;
    }
  }
  if (peak === -Infinity) peak = -10;
  // silent frames were skipped: they sit at the floor
  const floor = Math.max(-10, peak - 8);
  for (let m = 0; m < N_MELS; m++) {
    for (let t = 0; t < N_FRAMES; t++) {
      const i = m * N_FRAMES + t;
      const v = active[t] ? out[i]! : -10;
      out[i] = (Math.max(v, floor) + 4) / 4;
    }
  }
  return out;
}
