// ADR-0093 PhraseFinder and the nearest-sentence search of the LineCoach: one lazy, incremental index over the pack's
// own course sentences. Built in small time slices (a phone never freezes): the caller hands pages of rows and a clock
// and a `yieldNow`; nothing here touches a browser API. Two sides are indexed — the gloss in the learner's app
// language ("How do I say …?") and the target-language words/character pairs (nearest sentence). Only compact numbers
// stay in memory; the rows are fetched again by id for the few shown.
import { PHRASE_FINDER } from '../config/defaults';
import { IntentMatcher } from './IntentMatcher';
import { bigrams, prepare, tlKeys } from './textTools';
import type { SentenceRow, TutorPackText } from './types';

export interface SentenceSource {
  /** Rows after the given id (undefined = from the start), in id order, at most `limit`. */
  page(after: string | undefined, limit: number): Promise<SentenceRow[]>;
  byIds(ids: readonly string[]): Promise<SentenceRow[]>;
}

export interface BuildOpts {
  now(): number;
  yieldNow(): Promise<void>;
  sliceMs?: number;
  pageRows?: number;
  signal?: { aborted: boolean };
  onProgress?(rows: number): void;
}

export interface PhraseHit {
  row: SentenceRow;
  score: number;
}

const HAN = /[\u3400-\u9fff\uf900-\ufaff]/u;
const STEM = 4;

/** Gloss tokens: lower-case words with marks folded, a 4-letter stem key for longer words, Han characters singly and in pairs. */
export function glossTokens(text: string): string[] {
  const s = text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const out: string[] = [];
  for (const part of s.split(/[^\p{L}\p{N}]+/u)) {
    if (!part) continue;
    if (HAN.test(part)) {
      const cs = Array.from(part);
      for (let i = 0; i < cs.length; i++) {
        out.push(cs[i]!);
        if (i + 1 < cs.length) out.push(cs[i]! + cs[i + 1]!);
      }
    } else if (part.length >= 3) out.push(part.length > STEM ? part.slice(0, STEM) : part);
  }
  return out;
}

function post(map: Map<string, number[] | Int32Array>, key: string, k: number): void {
  const a = map.get(key);
  if (a) (a as number[]).push(k);
  else map.set(key, [k]);
}
function compact(map: Map<string, number[] | Int32Array>): void {
  for (const [key, a] of map) if (Array.isArray(a)) map.set(key, Int32Array.from(a));
}

export class SentenceIndex {
  private ids: string[] = [];
  private lens: number[] = [];
  private levels: number[] = [];
  private gloss = new Map<string, number[] | Int32Array>();
  private tl = new Map<string, number[] | Int32Array>();
  private after: string | undefined;
  private done = false;
  private matcher: IntentMatcher;
  built = { rows: 0, ms: 0 };

  constructor(
    private readonly pack: TutorPackText,
    private readonly glossLang: string,
    private readonly source: SentenceSource,
    /** difficulty (0 = easiest) of a row, e.g. from its unit; default 0 */
    private readonly levelOf: (row: SentenceRow) => number = () => 0,
  ) {
    this.matcher = new IntentMatcher(pack);
  }

  get ready(): boolean {
    return this.done;
  }
  get size(): number {
    return this.ids.length;
  }

  private addRow(r: SentenceRow): void {
    const k = this.ids.length;
    this.ids.push(r.id);
    this.lens.push(Array.from(r.text).length);
    this.levels.push(this.levelOf(r));
    const g = r.gloss[this.glossLang];
    if (g) for (const t of new Set(glossTokens(g))) post(this.gloss, t, k);
    for (const t of tlKeys(r.text, this.pack)) post(this.tl, t, k);
  }

  /** Builds (or continues) the index; safe to call again after an abort. */
  async build(opts: BuildOpts): Promise<void> {
    const slice = opts.sliceMs ?? PHRASE_FINDER.sliceMs;
    const t0 = opts.now();
    let sliceStart = t0;
    while (!this.done && !opts.signal?.aborted) {
      const rows = await this.source.page(this.after, opts.pageRows ?? PHRASE_FINDER.pageRows);
      if (!rows.length) {
        this.done = true;
        compact(this.gloss);
        compact(this.tl);
        break;
      }
      for (const r of rows) {
        this.addRow(r);
        if (opts.now() - sliceStart >= slice) {
          await opts.yieldNow();
          sliceStart = opts.now();
        }
      }
      this.after = rows[rows.length - 1]!.id;
      opts.onProgress?.(this.ids.length);
      await opts.yieldNow();
      sliceStart = opts.now();
    }
    this.built = { rows: this.ids.length, ms: this.built.ms + (opts.now() - t0) };
  }

  /** "How do I say …?": up to `n` course sentences whose gloss holds the words, best and simplest first. */
  async find(query: string, n: number = PHRASE_FINDER.results): Promise<PhraseHit[]> {
    const q = [...new Set(glossTokens(query))];
    if (!q.length || query.trim().length < PHRASE_FINDER.minQueryChars) return [];
    const N = Math.max(1, this.ids.length);
    const weights = q.map((t) => {
      const df = this.gloss.get(t)?.length ?? 0;
      return df === 0 ? 0 : Math.log(1 + N / df);
    });
    const total = weights.reduce((a, b) => a + b, 0);
    if (total === 0) return [];
    const score = new Map<number, number>();
    q.forEach((t, i) => {
      for (const k of this.gloss.get(t) ?? []) score.set(k, (score.get(k) ?? 0) + weights[i]!);
    });
    const need = q.filter((_, i) => weights[i]! > 0).length;
    const ranked = [...score.entries()]
      .map(([k, s]) => {
        const cover = s / total;
        const extra = Math.max(0, this.lens[k]! - 12) / 80;
        // best first by coverage; among near-equal ones the simpler (level, then shorter) comes first
        return { k, rank: cover - 0.012 * this.levels[k]! - 0.004 * this.lens[k]! - extra, cover };
      })
      .filter((x) => x.cover >= (need > 1 ? 0.6 : 0.99))
      .sort((a, b) => b.rank - a.rank || this.ids[a.k]!.localeCompare(this.ids[b.k]!))
      .slice(0, n * 4);
    const rows = await this.source.byIds(ranked.map((x) => this.ids[x.k]!));
    const byId = new Map(rows.map((r) => [r.id, r]));
    const out: PhraseHit[] = [];
    const seen = new Set<string>();
    for (const x of ranked) {
      const row = byId.get(this.ids[x.k]!);
      if (!row) continue;
      const key = row.text.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ row, score: Math.round(x.rank * 1000) / 1000 });
      if (out.length === n) break;
    }
    return out;
  }

  /** The course sentence nearest to a free target-language line (shared words or character pairs, then similarity). */
  async nearest(line: string, n = 1): Promise<{ row: SentenceRow; similarity: number }[]> {
    const p = prepare(line, this.pack);
    const keys = tlKeys(line, this.pack);
    const N = Math.max(1, this.ids.length);
    const score = new Map<number, number>();
    for (const t of keys) {
      const post = this.tl.get(t);
      if (!post) continue;
      const w = Math.log(1 + N / post.length);
      for (const k of post) score.set(k, (score.get(k) ?? 0) + w);
    }
    const pool = [...score.entries()]
      .sort((a, b) => b[1] - a[1] || a[0] - b[0])
      .slice(0, PHRASE_FINDER.nearestPool)
      .map(([k]) => this.ids[k]!);
    const rows = await this.source.byIds(pool);
    const lineGrams = bigrams(p.dense);
    return rows
      .map((row) => {
        const rp = this.matcher.prep(row.text);
        const inter = [...lineGrams].filter((g) => rp.grams.has(g)).length;
        const sim = (2 * inter) / Math.max(1, lineGrams.size + rp.grams.size);
        return { row, similarity: Math.round(sim * 1000) / 1000 };
      })
      .sort((a, b) => b.similarity - a.similarity || a.row.id.localeCompare(b.row.id))
      .slice(0, n);
  }
}
