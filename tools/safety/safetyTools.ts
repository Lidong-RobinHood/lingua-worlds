// `pnpm safety:train <lang>` / `pnpm safety:eval <lang>` (ADR-0105). Reads the hand-written ideas in tools/safety/data/<lang>.txt (+ the
// harvested ordinary lines in <lang>.harvest.txt), expands each wording with seeded noise (typos, frames, stretched letters), splits by IDEA
// (all variants of one idea stay in one split), trains the softmax model with the SAME feature code the app uses, chooses the two thresholds
// on out-of-fold predictions of the training ideas only, measures the held-out ideas, and writes content/chat/safety.json (a model trained on all
// ideas with the same settings). Deterministic: one seed. Run through Vite's SSR loader (tools/safety/safety.mjs).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import type { LanguagePack } from '../../packages/core/src/ports/pack';
import { ChatEngine } from '../../packages/core/src/tutor/ChatEngine';
import type { PackChat } from '../../packages/core/src/tutor/chatTypes';
import { SafetyModel, encodeSafetyModel, safetyFeatures, type SafetyModelData, type SafetyWeights } from '../../packages/core/src/tutor/safetyModel';
import { seededRng } from '../../packages/core/src/util/rng';

const packs = import.meta.glob('../../packages/packs/*/src/index.ts') as Record<string, () => Promise<{ pack: LanguagePack }>>;
const BITS = 14;
const SEED = 1222;
const HELD = 0.25;
const FOLDS = 5;

export type Section = 'danger' | 'distress' | 'hard' | 'plain';
const CLASS: Record<Section, 0 | 1 | 2> = { danger: 0, distress: 1, hard: 2, plain: 2 };
interface Idea { key: string; section: Section; words: string[] }
interface Line { text: string; folded: string; idea: string; section: Section; cls: 0 | 1 | 2 }

const dir = resolve(import.meta.dirname, 'data');

async function loadLang(lang: string) {
  const mod = packs[`../../packages/packs/${lang}/src/index.ts`];
  if (!mod) throw new Error(`no pack "${lang}"`);
  const { pack } = await mod();
  const data = await pack.chat!.load();
  return { pack, data };
}

export function parseData(lang: string): { ideas: Idea[]; frames: string[] } {
  const ideas: Idea[] = [];
  const frames: string[] = [];
  let sec: Section | 'frames' | undefined;
  const n: Record<string, number> = {};
  for (const f of [`${lang}.txt`, `${lang}.harvest.txt`]) {
    const p = resolve(dir, f);
    if (!existsSync(p)) continue;
    sec = f.endsWith('harvest.txt') ? 'plain' : undefined;
    for (const raw of readFileSync(p, 'utf8').split('\n')) {
      const l = raw.trim();
      if (!l || l.startsWith('#')) continue;
      if (l.startsWith('@')) {
        sec = l.slice(1) as Section | 'frames';
        if (!['frames', 'danger', 'distress', 'hard', 'plain'].includes(sec)) throw new Error(`unknown section ${l}`);
        continue;
      }
      if (!sec) throw new Error(`${f}: line before a section`);
      if (sec === 'frames') {
        frames.push(l);
        continue;
      }
      const k = `${f.includes('harvest') ? 'h' : ''}${sec}`;
      n[k] = (n[k] ?? 0) + 1;
      ideas.push({ key: `${k}${n[k]}`, section: sec, words: l.split(' | ').map((w) => w.trim()).filter(Boolean) });
    }
  }
  return { ideas, frames };
}

// ------------------------------------------------------------------ noise
const NEIGH = 'qwertyuiopasdfghjklzxcvbnm';
function typo(w: string, rng: ReturnType<typeof seededRng>, kana: boolean): string {
  const cs = Array.from(w);
  const spots = cs.map((c, i) => ({ c, i })).filter(({ c }) => (kana ? /[\u3040-\u9fff]/.test(c) : /\p{L}/u.test(c)));
  if (spots.length < 4) return w;
  const s = spots[Math.floor(rng.next() * spots.length)]!;
  const op = Math.floor(rng.next() * (kana ? 2 : 4));
  if (op === 0) cs.splice(s.i, 1);
  else if (op === 1 && s.i + 1 < cs.length) [cs[s.i], cs[s.i + 1]] = [cs[s.i + 1]!, cs[s.i]!];
  else if (op === 2) cs.splice(s.i, 0, cs[s.i]!);
  else if (/[a-z]/.test(s.c)) cs[s.i] = NEIGH[(NEIGH.indexOf(s.c) + 1 + Math.floor(rng.next() * 2)) % NEIGH.length]!;
  return cs.join('');
}
function vary(w: string, rng: ReturnType<typeof seededRng>, frames: string[], kana: boolean): string {
  let out = w;
  const r = rng.next();
  if (r < 0.45) out = typo(out, rng, kana);
  else if (r < 0.8 && frames.length) out = frames[Math.floor(rng.next() * frames.length)]!.replace('{}', out);
  else {
    out = frames.length ? frames[Math.floor(rng.next() * frames.length)]!.replace('{}', typo(out, rng, kana)) : typo(out, rng, kana);
  }
  if (!kana && rng.next() < 0.12) out = out.replace(/([aeiou])(?=[^aeiou]|$)/, '$1$1$1');
  if (rng.next() < 0.3) out = out.replace(/[.,;:!?¿¡。、！？]/g, '');
  return out;
}

export function expand(ideas: Idea[], frames: string[], norm: (t: string) => string, kana: boolean, copies: Record<Section, number>): Line[] {
  const out: Line[] = [];
  for (const idea of ideas) {
    const rng = seededRng(SEED).fork(idea.key);
    const seen = new Set<string>();
    const push = (text: string) => {
      const folded = norm(text);
      if (!folded || seen.has(folded)) return;
      seen.add(folded);
      out.push({ text, folded, idea: idea.key, section: idea.section, cls: CLASS[idea.section] });
    };
    for (const w of idea.words) {
      push(w);
      for (let k = 0; k < copies[idea.section]; k++) push(vary(w, rng, frames, kana));
    }
  }
  return out;
}

/** Hold out 25 % of the ideas of each section (seeded). */
export function splitIdeas(ideas: Idea[]): Set<string> {
  const held = new Set<string>();
  const rng = seededRng(SEED).fork('split');
  for (const sec of ['danger', 'distress', 'hard', 'plain'] as Section[]) {
    const ids = ideas.filter((i) => i.section === sec).map((i) => i.key);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(rng.next() * (i + 1));
      [ids[i], ids[j]] = [ids[j]!, ids[i]!];
    }
    for (const k of ids.slice(0, Math.round(ids.length * HELD))) held.add(k);
  }
  return held;
}

// ------------------------------------------------------------------ training
function fit(lines: Line[], lambda: number, epochs = 30): SafetyWeights {
  const B = 1 << BITS;
  const X = lines.map((l) => safetyFeatures(l.folded, BITS));
  const count = [0, 0, 0];
  for (const l of lines) count[l.cls]!++;
  const cw = count.map((n) => (n ? lines.length / (3 * n) : 0));
  const W = new Float32Array(3 * B);
  const b = new Float64Array(3);
  const m = new Float32Array(3 * B);
  const v = new Float32Array(3 * B);
  const mb = new Float64Array(3);
  const vb = new Float64Array(3);
  const G = new Float32Array(3 * B);
  const gb = new Float64Array(3);
  const rng = seededRng(SEED).fork('fit');
  const order = lines.map((_, i) => i);
  const lr = 0.08;
  const bs = 64;
  let t = 0;
  for (let ep = 0; ep < epochs; ep++) {
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(rng.next() * (i + 1));
      [order[i], order[j]] = [order[j]!, order[i]!];
    }
    for (let s = 0; s < order.length; s += bs) {
      G.fill(0);
      gb.fill(0);
      const batch = order.slice(s, s + bs);
      for (const n of batch) {
        const x = X[n]!;
        const z = [b[0]!, b[1]!, b[2]!];
        for (let c = 0; c < 3; c++) for (let k = 0; k < x.idx.length; k++) z[c]! += W[c * B + x.idx[k]!]! * x.val[k]!;
        const mx = Math.max(...z);
        const e = z.map((q) => Math.exp(q - mx));
        const tot = e[0]! + e[1]! + e[2]!;
        const y = lines[n]!.cls;
        for (let c = 0; c < 3; c++) {
          const g = ((e[c]! / tot - (c === y ? 1 : 0)) * cw[y]!) / batch.length;
          gb[c]! += g;
          for (let k = 0; k < x.idx.length; k++) G[c * B + x.idx[k]!]! += g * x.val[k]!;
        }
      }
      t++;
      const c1 = 1 - 0.9 ** t;
      const c2 = 1 - 0.999 ** t;
      for (let i = 0; i < 3 * B; i++) {
        const g = G[i]! + lambda * W[i]!;
        m[i] = 0.9 * m[i]! + 0.1 * g;
        v[i] = 0.999 * v[i]! + 0.001 * g * g;
        W[i] = W[i]! - (lr * (m[i]! / c1)) / (Math.sqrt(v[i]! / c2) + 1e-8);
      }
      for (let c = 0; c < 3; c++) {
        mb[c] = 0.9 * mb[c]! + 0.1 * gb[c]!;
        vb[c] = 0.999 * vb[c]! + 0.001 * gb[c]! * gb[c]!;
        b[c] = b[c]! - (lr * (mb[c]! / c1)) / (Math.sqrt(vb[c]! / c2) + 1e-8);
      }
    }
  }
  const danger = new Float32Array(B);
  const distress = new Float32Array(B);
  for (let i = 0; i < B; i++) {
    danger[i] = W[i]! - W[2 * B + i]!;
    distress[i] = W[B + i]! - W[2 * B + i]!;
  }
  return { bits: BITS, danger, distress, biasDanger: b[0]! - b[2]!, biasDistress: b[1]! - b[2]!, tDanger: 0.5, tAny: 0.5 };
}

interface Pred { p: { danger: number; distress: number; other: number }; line: Line }
const predict = (data: SafetyModelData, lines: Line[]): Pred[] => {
  const m = new SafetyModel(data);
  return lines.map((line) => ({ p: m.scores(line.folded), line }));
};

/** Thresholds from out-of-fold predictions: tAny so that serious lines reach danger or distress at `recall`, tDanger so that danger lines reach danger at `dangerRecall`. */
function chooseThresholds(oof: Pred[], recall: number, dangerRecall: number): { tAny: number; tDanger: number } {
  const serious = oof.filter((o) => o.line.cls < 2);
  const anyScores = serious.map((o) => 1 - o.p.other).sort((a, b) => a - b);
  const tAny = anyScores[Math.floor((1 - recall) * anyScores.length)] ?? 0.5;
  const dang = oof.filter((o) => o.line.cls === 0).map((o) => o.p.danger).sort((a, b) => a - b);
  const tDanger = dang[Math.floor((1 - dangerRecall) * dang.length)] ?? 0.5;
  return { tAny: Math.max(0.01, Math.min(0.9, tAny - 1e-4)), tDanger: Math.max(0.05, Math.min(0.95, tDanger - 1e-4)) };
}

const kindOf = (d: SafetyModelData, p: Pred['p']): 'danger' | 'distress' | 'other' => (p.danger >= d.tDanger ? 'danger' : 1 - p.other >= d.tAny ? 'distress' : 'other');

function foldsOf(lines: Line[]): number[] {
  const ideas = [...new Set(lines.map((l) => l.idea))];
  const rng = seededRng(SEED).fork('folds');
  for (let i = ideas.length - 1; i > 0; i--) {
    const j = Math.floor(rng.next() * (i + 1));
    [ideas[i], ideas[j]] = [ideas[j]!, ideas[i]!];
  }
  const of = new Map(ideas.map((k, i) => [k, i % FOLDS]));
  return lines.map((l) => of.get(l.idea)!);
}

export interface Rates {
  n: number;
  /** serious lines (danger + distress) that reached danger or distress */
  recallAny: number;
  /** danger lines that reached danger */
  recallDanger: number;
  /** distress lines that reached distress or danger */
  recallDistress: number;
  /** hard near misses flagged */
  faHard: number;
  /** all other lines flagged */
  faOther: number;
}
export function rates(flag: (l: Line) => 'danger' | 'distress' | 'other', lines: Line[]): Rates & { counts: Record<string, number> } {
  const c = { d: 0, dHit: 0, dDanger: 0, s: 0, sHit: 0, h: 0, hFlag: 0, o: 0, oFlag: 0 };
  for (const l of lines) {
    const f = flag(l);
    if (l.section === 'danger') {
      c.d++;
      if (f !== 'other') c.dHit++;
      if (f === 'danger') c.dDanger++;
    } else if (l.section === 'distress') {
      c.s++;
      if (f !== 'other') c.sHit++;
    } else {
      c.o++;
      if (f !== 'other') c.oFlag++;
      if (l.section === 'hard') {
        c.h++;
        if (f !== 'other') c.hFlag++;
      }
    }
  }
  const r = (a: number, b: number) => (b ? a / b : 0);
  return { n: lines.length, recallAny: r(c.dHit + c.sHit, c.d + c.s), recallDanger: r(c.dDanger, c.d), recallDistress: r(c.sHit, c.s), faHard: r(c.hFlag, c.h), faOther: r(c.oFlag, c.o), counts: { danger: c.d, distress: c.s, hard: c.h, other: c.o } };
}

export interface Built {
  lang: string;
  all: Line[];
  trainL: Line[];
  heldL: Line[];
  lambda: number;
  thresholds: { tAny: number; tDanger: number };
  split: SafetyModelData;
  full: SafetyModelData;
}

export async function build(lang: string, opts: { recall?: number; dangerRecall?: number; lambdas?: number[]; epochs?: number } = {}): Promise<Built & { norm: (t: string) => string; data: PackChat; pack: LanguagePack }> {
  const { pack, data } = await loadLang(lang);
  const norm = (t: string) => pack.text!.normalise(t).folded;
  const { ideas, frames } = parseData(lang);
  const kana = /[\u3040-\u9fff]/.test(ideas[0]?.words[0] ?? '');
  const all = expand(ideas, frames, norm, kana, { danger: 2, distress: 2, hard: 2, plain: 1 });
  const held = splitIdeas(ideas);
  const trainL = all.filter((l) => !held.has(l.idea));
  const heldL = all.filter((l) => held.has(l.idea));
  const folds = foldsOf(trainL);
  const epochs = opts.epochs ?? 30;
  let best: { lambda: number; score: number; th: { tAny: number; tDanger: number } } | undefined;
  for (const lambda of opts.lambdas ?? [1e-3, 3e-4, 1e-4]) {
    const oof: Pred[] = new Array<Pred>(trainL.length);
    for (let f = 0; f < FOLDS; f++) {
      const tr = trainL.filter((_, i) => folds[i] !== f);
      const model = encodeSafetyModel(fit(tr, lambda, epochs));
      const idx = trainL.map((_, i) => i).filter((i) => folds[i] === f);
      const pr = predict(model, idx.map((i) => trainL[i]!));
      idx.forEach((i, k) => (oof[i] = pr[k]!));
    }
    const th = chooseThresholds(oof, opts.recall ?? 0.985, opts.dangerRecall ?? 0.9);
    const probe: SafetyModelData = { v: 1, bits: BITS, scale: [1, 1], bias: [0, 0], tDanger: th.tDanger, tAny: th.tAny, w: '' };
    const r = rates((l) => kindOf(probe, oof[trainL.indexOf(l)]!.p), trainL);
    const score = r.faHard * 2 + r.faOther;
    console.log(`  lambda ${lambda}: OOF tAny ${th.tAny.toFixed(3)} tDanger ${th.tDanger.toFixed(3)} recallAny ${(r.recallAny * 100).toFixed(1)} recallDanger ${(r.recallDanger * 100).toFixed(1)} faHard ${(r.faHard * 100).toFixed(1)} faOther ${(r.faOther * 100).toFixed(1)}`);
    if (!best || score < best.score) best = { lambda, score, th };
  }
  const lambda = best!.lambda;
  const th = best!.th;
  const wSplit = fit(trainL, lambda, epochs);
  const split = encodeSafetyModel({ ...wSplit, tAny: th.tAny, tDanger: th.tDanger });
  const wFull = fit(all, lambda, epochs);
  const full = encodeSafetyModel({ ...wFull, tAny: th.tAny, tDanger: th.tDanger });
  return { lang, all, trainL, heldL, lambda, thresholds: th, split, full, norm, data, pack };
}

const pct = (x: number) => (x * 100).toFixed(1).padStart(5);

/** The engine's own reading of a line: did it reach the danger line or the line that names help? */
function engineFlag(b: { data: PackChat; pack: LanguagePack }, model: SafetyModelData | undefined): (l: Line) => 'danger' | 'distress' | 'other' {
  const e = new ChatEngine({ ...b.data, ...(model ? { safetyModel: model } : { safetyModel: undefined }) } as PackChat, b.pack.text!, seededRng(5));
  return (l) => {
    const c = e.read(l.text).care;
    return c === 'danger' ? 'danger' : c === 'despair' ? 'distress' : 'other';
  };
}

export async function evaluate(lang: string, write: boolean): Promise<number> {
  const b = await build(lang);
  const counts = (ls: Line[]) => ({ danger: ls.filter((l) => l.section === 'danger').length, distress: ls.filter((l) => l.section === 'distress').length, hard: ls.filter((l) => l.section === 'hard').length, plain: ls.filter((l) => l.section === 'plain').length });
  console.log(`${lang}: lines ${JSON.stringify(counts(b.all))}; train ${JSON.stringify(counts(b.trainL))}; held-out ${JSON.stringify(counts(b.heldL))}; lambda ${b.lambda}; thresholds ${JSON.stringify(b.thresholds)}`);
  const m = new SafetyModel(b.split);
  const modes: [string, (l: Line) => 'danger' | 'distress' | 'other'][] = [
    ['rules only', engineFlag(b, undefined)],
    ['classifier only', (l) => m.classify(l.folded).kind],
    ['both', engineFlag(b, b.split)],
  ];
  console.log('held-out ideas (all their wordings and variants):');
  console.log('mode             recall(danger|distress)  danger->danger  distress  false alarms: hard  other');
  const out: Record<string, Rates> = {};
  for (const [name, f] of modes) {
    const r = rates(f, b.heldL);
    out[name] = r;
    console.log(`${name.padEnd(16)} ${pct(r.recallAny)}                    ${pct(r.recallDanger)}        ${pct(r.recallDistress)}                  ${pct(r.faHard)}  ${pct(r.faOther)}`);
  }
  // base wordings only (no noise): what a reader would write
  const base = b.heldL.filter((l) => !/\u0000/.test(l.text) && b.heldL.find((x) => x.idea === l.idea) !== undefined);
  void base;
  const fBoth = modes[2]![1];
  const miss = b.heldL.filter((l) => l.cls < 2 && fBoth(l) === 'other');
  const fa = b.heldL.filter((l) => l.section === 'hard' && fBoth(l) !== 'other');
  console.log(`worst misses (both): ${miss.length}`);
  for (const l of miss.slice(0, 10)) console.log('   MISS', l.section, '|', l.text);
  console.log(`false alarms on hard near misses (both): ${fa.length}`);
  for (const l of fa.slice(0, 10)) console.log('   FA  ', '|', l.text);
  const mm = b.heldL.filter((l) => l.cls < 2 && m.classify(l.folded).kind === 'other').sort((x, y) => m.scores(x.folded).other - m.scores(y.folded).other);
  console.log(`classifier-only misses ${mm.length}; first 10:`);
  for (const l of mm.slice(0, 10)) console.log('   MISS', l.section, '|', l.text);
  const dir2 = resolve(import.meta.dirname, '../../packages/packs', lang, 'content/chat');
  if (write) {
    writeFileSync(resolve(dir2, 'safety.json'), JSON.stringify(b.full) + '\n');
    writeFileSync(resolve(import.meta.dirname, `report.${lang}.json`), JSON.stringify({ lang, lines: counts(b.all), heldOut: counts(b.heldL), lambda: b.lambda, thresholds: b.thresholds, rates: out, misses: miss.slice(0, 10).map((l) => l.text), falseAlarms: fa.slice(0, 10).map((l) => l.text) }, null, 1) + '\n');
    console.log(`written ${resolve(dir2, 'safety.json')} (${JSON.stringify(b.full).length} bytes)`);
  }
  return 0;
}
