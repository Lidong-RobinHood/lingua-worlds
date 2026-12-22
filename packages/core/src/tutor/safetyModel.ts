// ADR-0105: a small statistical safety classifier that stands next to the danger rules (chatDanger.ts). Classic text classification:
// softmax regression over hashed character n-grams (2 to 5; single characters inside scripts written without spaces) and word
// unigrams / bigrams of the pack-normalised line (accents folded by the pack, typos survive through the n-grams). Three classes:
// danger, distress, other. The weights of "other" are fixed at zero, the other two are int8 vectors in base64 (one small JSON file per
// language, loaded lazily with the chat). Inference is deterministic and pure (no browser API, no language data here). The same
// feature code trains the model (tools/safety/train.ts), so training and use cannot drift apart. Nothing the learner writes is kept.

import type { SafetyModelData } from './chatTypes';

export type { SafetyModelData } from './chatTypes';
export type SafetyKind = 'danger' | 'distress' | 'check' | 'maybe' | 'other';

/** Float weights (the trainer's result, before quantising). */
export interface SafetyWeights {
  bits: number;
  danger: Float32Array;
  distress: Float32Array;
  biasDanger: number;
  biasDistress: number;
  tDanger: number;
  tAny: number;
  tMaybe: number;
  tCheck?: number;
  lex?: Record<string, string[]> | undefined;
}

const MAX_CHARS = 300;
const NO_SPACE = /[\u0e00-\u0eff\u1000-\u109f\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af\uf900-\ufaff]/u;
const NON_WORD = /[^\p{L}\p{N}\p{M}]+/gu;

function fnv(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  // final mix so that the low bits (the bucket) depend on every character
  h ^= h >>> 15;
  h = Math.imul(h, 0x2c1b3c6d);
  h ^= h >>> 12;
  return h >>> 0;
}

/** Hashed, signed, L2-normalised features of a line (already folded by the pack's normaliser; case is folded here). Indices ascending. */
export interface FeatureOptions {
  charMin: number;
  charMax: number;
  words: boolean;
  tagWeight: number;
}
/** The shipped settings; the trainer may try others, a shipped model always uses these (the number of features is part of its file). */
export const FEATURES: FeatureOptions = { charMin: 2, charMax: 5, words: true, tagWeight: 2.5 };

export function safetyFeatures(folded: string, bits: number, tags: readonly string[] = [], o: FeatureOptions = FEATURES): { idx: number[]; val: number[] } {
  const clean = folded.toLowerCase().replace(NON_WORD, ' ').trim().slice(0, MAX_CHARS);
  if (!clean) return { idx: [], val: [] };
  const mask = (1 << bits) - 1;
  const acc = new Map<number, number>();
  const add = (key: string, weight = 1): void => {
    const h = fnv(key);
    const i = h & mask;
    acc.set(i, (acc.get(i) ?? 0) + ((h >>> 31) & 1 ? -weight : weight));
  };
  const cps = Array.from(` ${clean} `);
  const nsp = NO_SPACE.test(clean);
  for (let n = nsp ? 1 : o.charMin; n <= o.charMax; n++) {
    for (let i = 0; i + n <= cps.length; i++) {
      const g = cps.slice(i, i + n).join('');
      // a single character is a feature only for the scripts where one character carries a meaning
      if (n === 1 && !NO_SPACE.test(g)) continue;
      add(`c${n}:${g}`);
    }
  }
  if (!nsp && o.words) {
    const words = clean.split(' ');
    for (let i = 0; i < words.length; i++) {
      const w = words[i]!;
      add(`w:${w}`);
      // the stem (first five letters) lets "quiero / quiere / quisiera" and "muero / murió" share a weight
      if (w.length >= 6) add(`p:${w.slice(0, 5)}`);
      if (i + 1 < words.length) add(`b:${w} ${words[i + 1]}`);
      // words with one or two words between them ("no quiero seguir viviendo", "me muero de risa")
      if (i + 2 < words.length) add(`s:${w} ${words[i + 2]}`);
      if (i + 3 < words.length) add(`t:${w} ${words[i + 3]}`);
    }
  }
  // the pack's word-group tags (chatDanger.ts `dangerTags`) count more than one n-gram each: they carry the meaning
  for (const t of tags) add(`k:${t}`, o.tagWeight);
  const idx = [...acc.keys()].filter((k) => acc.get(k) !== 0).sort((a, b) => a - b);
  const norm = Math.sqrt(idx.reduce((s, k) => s + acc.get(k)! ** 2, 0)) || 1;
  return { idx, val: idx.map((k) => acc.get(k)! / norm) };
}

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function b64encode(a: Int8Array): string {
  let out = '';
  for (let i = 0; i < a.length; i += 3) {
    const x = ((a[i]! & 255) << 16) | (((a[i + 1] ?? 0) & 255) << 8) | ((a[i + 2] ?? 0) & 255);
    out += B64[(x >> 18) & 63]! + B64[(x >> 12) & 63]! + B64[(x >> 6) & 63]! + B64[x & 63]!;
  }
  return out;
}
function b64decode(s: string, n: number): Int8Array {
  const rev = new Map<string, number>([...B64].map((c, i) => [c, i]));
  const out = new Int8Array(n);
  let k = 0;
  for (let i = 0; i + 3 < s.length + 3 && k < n; i += 4) {
    const x = (rev.get(s[i]!) ?? 0) << 18 | (rev.get(s[i + 1]!) ?? 0) << 12 | (rev.get(s[i + 2]!) ?? 0) << 6 | (rev.get(s[i + 3]!) ?? 0);
    out[k++] = (x >> 16) & 255;
    if (k < n) out[k++] = (x >> 8) & 255;
    if (k < n) out[k++] = x & 255;
  }
  return out;
}

/** Quantise float weights to the shipped form (int8 per vector, one scale each). */
export function encodeSafetyModel(w: SafetyWeights): SafetyModelData {
  const n = 1 << w.bits;
  const q = new Int8Array(2 * n);
  const scale: [number, number] = [0, 0];
  [w.danger, w.distress].forEach((v, c) => {
    let m = 0;
    for (let i = 0; i < n; i++) m = Math.max(m, Math.abs(v[i]!));
    const s = m / 127 || 1;
    scale[c] = Math.fround(s);
    for (let i = 0; i < n; i++) q[c * n + i] = Math.max(-127, Math.min(127, Math.round(v[i]! / scale[c]!)));
  });
  const r = (x: number): number => Math.round(x * 1e5) / 1e5;
  return { v: 1, bits: w.bits, scale: [r(scale[0]), r(scale[1])], bias: [r(w.biasDanger), r(w.biasDistress)], tDanger: r(w.tDanger), tAny: r(w.tAny), tMaybe: r(w.tMaybe), ...(w.tCheck !== undefined ? { tCheck: r(w.tCheck) } : {}), ...(w.lex ? { lex: w.lex } : {}), w: b64encode(q) };
}

export class SafetyModel {
  private readonly wd: Int8Array;
  private readonly ws: Int8Array;
  readonly bits: number;
  constructor(private readonly data: SafetyModelData) {
    if (data.v !== 1) throw new Error(`safety model version ${String(data.v)} is not supported`);
    this.bits = data.bits;
    const n = 1 << data.bits;
    const q = b64decode(data.w, 2 * n);
    this.wd = q.subarray(0, n);
    this.ws = q.subarray(n);
  }
  /** Probabilities of the three classes for a pack-normalised line. */
  scores(folded: string, tags: readonly string[] = []): { danger: number; distress: number; other: number } {
    const f = safetyFeatures(folded, this.bits, tags);
    let zd = this.data.bias[0];
    let zs = this.data.bias[1];
    let sd = 0;
    let ss = 0;
    for (let k = 0; k < f.idx.length; k++) {
      sd += this.wd[f.idx[k]!]! * f.val[k]!;
      ss += this.ws[f.idx[k]!]! * f.val[k]!;
    }
    zd += sd * this.data.scale[0];
    zs += ss * this.data.scale[1];
    const m = Math.max(0, zd, zs);
    const ed = Math.exp(zd - m);
    const es = Math.exp(zs - m);
    const eo = Math.exp(-m);
    const t = ed + es + eo;
    return { danger: ed / t, distress: es / t, other: eo / t };
  }
  classify(folded: string, tags: readonly string[] = []): { kind: SafetyKind; p: { danger: number; distress: number; other: number } } {
    const p = this.scores(folded, tags);
    const any = 1 - p.other;
    const kind: SafetyKind = p.danger >= this.data.tDanger ? 'danger' : any >= this.data.tAny ? 'distress' : any >= (this.data.tCheck ?? this.data.tMaybe) ? 'check' : any >= this.data.tMaybe ? 'maybe' : 'other';
    return { kind, p };
  }
}
