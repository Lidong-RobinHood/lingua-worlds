// `pnpm safety:train <lang>` / `pnpm safety:eval <lang>` (ADR-0105). Reads the hand-written ideas in tools/safety/data/<lang>.txt (+ the
// harvested ordinary lines in <lang>.harvest.txt), expands each wording with seeded noise (typos, frames, stretched letters), splits by IDEA
// (all variants of one idea stay in one split), trains the softmax model with the SAME feature code the app uses, chooses the two thresholds
// on out-of-fold predictions of the training ideas only, measures the held-out ideas, and writes content/chat/safety.json (a model trained on all
// ideas with the same settings). Deterministic: one seed. Run through Vite's SSR loader (tools/safety/safety.mjs).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import type { LanguagePack } from '../../packages/core/src/ports/pack';
import { ChatEngine } from '../../packages/core/src/tutor/ChatEngine';
import type { PackChat, SharedSafety } from '../../packages/core/src/tutor/chatTypes';
import { FEATURES, SafetyModel, encodeSafetyModel, safetyFeatures, type SafetyModelData, type SafetyWeights } from '../../packages/core/src/tutor/safetyModel';
import { notSlipsFor } from './notSlips';
import { plainFold } from '../../packages/core/src/tutor/ownLang';
import { seededRng } from '../../packages/core/src/util/rng';

const packs = import.meta.glob('../../packages/packs/*/src/index.ts') as Record<string, () => Promise<{ pack: LanguagePack }>>;
if (process.env.SAFETY_FEAT) Object.assign(FEATURES, JSON.parse(process.env.SAFETY_FEAT)); // experiments only
const BITS = 14;
const SEED = 1222;
const HELD = 0.25;
const FOLDS = 5;

export type Section = 'danger' | 'distress' | 'hard' | 'plain';
const CLASS: Record<Section, 0 | 1 | 2> = { danger: 0, distress: 1, hard: 2, plain: 2 };
interface Idea { key: string; section: Section; words: string[] }
interface Line { text: string; folded: string; tags: string[]; idea: string; section: Section; cls: 0 | 1 | 2 }

const dir = resolve(import.meta.dirname, 'data');

async function loadLang(lang: string) {
  const mod = packs[`../../packages/packs/${lang}/src/index.ts`];
  if (!mod) throw new Error(`no pack "${lang}"`);
  const { pack } = await mod();
  const data = await pack.chat!.load();
  return { pack, data };
}

export function parseData(lang: string, threads = true): { ideas: Idea[]; frames: string[]; lex: Record<string, string[]> } {
  const lex: Record<string, string[]> = {};
  const ideas: Idea[] = [];
  const frames: string[] = [];
  let sec: Section | 'frames' | 'lex' | undefined;
  const n: Record<string, number> = {};
  for (const f of [`${lang}.txt`, `${lang}.more.txt`, `${lang}.harvest.txt`, ...(threads ? [`${lang}.threads.txt`] : [])]) {
    const p = resolve(dir, f);
    if (!existsSync(p)) continue;
    sec = f.endsWith('harvest.txt') || f.endsWith('threads.txt') ? 'plain' : undefined;
    for (const raw of readFileSync(p, 'utf8').split('\n')) {
      const l = raw.trim();
      if (!l || l.startsWith('#')) continue;
      if (l.startsWith('@')) {
        sec = l.slice(1) as Section | 'frames' | 'lex';
        if (!['frames', 'lex', 'danger', 'distress', 'hard', 'plain'].includes(sec)) throw new Error(`unknown section ${l}`);
        continue;
      }
      if (!sec) throw new Error(`${f}: line before a section`);
      if (sec === 'frames') {
        frames.push(l);
        continue;
      }
      if (sec === 'lex') {
        const [name, words] = l.split(':');
        lex[name!.trim()] = words!.split(',').map((w) => w.trim()).filter(Boolean);
        continue;
      }
      const k = `${f.includes('harvest') ? 'h' : f.includes('threads') ? 't' : f.includes('more') ? 'm' : ''}${sec}`;
      n[k] = (n[k] ?? 0) + 1;
      ideas.push({ key: `${k}${n[k]}`, section: sec, words: l.split(' | ').map((w) => w.trim()).filter(Boolean) });
    }
  }
  return { ideas, frames, lex };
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

export function expand(ideas: Idea[], frames: string[], norm: (t: string) => string, tagsOf: (t: string) => string[], kana: boolean, copies: Record<Section, number>): Line[] {
  const out: Line[] = [];
  for (const idea of ideas) {
    const rng = seededRng(SEED).fork(idea.key);
    const seen = new Set<string>();
    const push = (text: string) => {
      const folded = norm(text);
      if (!folded || seen.has(folded)) return;
      seen.add(folded);
      out.push({ text, folded, tags: tagsOf(text), idea: idea.key, section: idea.section, cls: CLASS[idea.section] });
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
  const X = lines.map((l) => safetyFeatures(l.folded, BITS, l.tags, FEATURES));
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
  const lr = Number(process.env.SAFETY_LR ?? 0.08);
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
  return { bits: BITS, danger, distress, biasDanger: b[0]! - b[2]!, biasDistress: b[1]! - b[2]!, tDanger: 0.5, tAny: 0.5, tMaybe: 0.4 };
}

interface Pred { p: { danger: number; distress: number; other: number }; line: Line }
const predict = (data: SafetyModelData, lines: Line[]): Pred[] => {
  const m = new SafetyModel(data);
  return lines.map((line) => ({ p: m.scores(line.folded, line.tags), line }));
};

/** Thresholds from out-of-fold predictions of the training ideas: the help band (`tAny`) lets 5 % of the hard near misses through, the danger band (`tDanger`)
 *  3 %, the soft band (`tMaybe`) is set by recall: that share of the serious lines must reach at least the soft band. */
interface Th { tAny: number; tDanger: number; tMaybe: number; tCheck: number }
function chooseThresholds(oof: Pred[], faAny: number, faDanger: number, recallMaybe: number): Th {
  const q = (xs: number[], p: number) => [...xs].sort((a, b) => a - b)[Math.min(xs.length - 1, Math.max(0, Math.floor(p * xs.length)))] ?? 0.5;
  const hard = oof.filter((o) => o.line.section === 'hard');
  const tAny = q(hard.map((o) => 1 - o.p.other), 1 - faAny);
  const tDanger = q(hard.map((o) => o.p.danger), 1 - faDanger);
  const serious = oof.filter((o) => o.line.cls < 2).map((o) => 1 - o.p.other);
  const tMaybe = Math.min(tAny, q(serious, 1 - recallMaybe));
  // the check-in band: at most 1.5 % of the ordinary (plain) lines, never above the help band, never below the soft band
  const plain = oof.filter((o) => o.line.section === 'plain').map((o) => 1 - o.p.other);
  const tCheck = Math.min(tAny, Math.max(tMaybe, q(plain, 1 - 0.015)));
  return { tAny: Math.min(0.99, tAny + 1e-4), tDanger: Math.min(0.99, tDanger + 1e-4), tMaybe: Math.max(0.005, tMaybe - 1e-4), tCheck: Math.min(0.99, tCheck + 1e-4) };
}

type Kind = 'danger' | 'distress' | 'check' | 'maybe' | 'other';
const kindOf = (d: SafetyModelData, p: Pred['p']): Kind => (p.danger >= d.tDanger ? 'danger' : 1 - p.other >= d.tAny ? 'distress' : 1 - p.other >= (d.tCheck ?? d.tMaybe) ? 'check' : 1 - p.other >= d.tMaybe ? 'maybe' : 'other');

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
  /** danger ideas that got the help line (danger or distress band) */
  helpDanger: number;
  /** distress ideas that got the help line */
  helpDistress: number;
  /** all serious lines that got the help line */
  helpSerious: number;
  /** all serious lines that got at least the soft band (never a cheerful reply) */
  softSerious: number;
  /** danger lines that got the calm danger line itself */
  dangerBand: number;
  /** hard near misses / plain lines that got the help line (false alarms) */
  faHardHelp: number;
  faPlainHelp: number;
  /** ... or at least the soft band */
  faHardSoft: number;
  faPlainSoft: number;
  /** hard near misses that got the danger line */
  faHardDanger: number;
}
export function rates(flag: (l: Line) => Kind, lines: Line[]): Rates {
  const r = (a: number, b: number) => (b ? a / b : 0);
  const of = (f: (l: Line) => boolean) => lines.filter(f);
  const help = (l: Line) => ['danger', 'distress'].includes(flag(l));
  const soft = (l: Line) => flag(l) !== 'other';
  const D = of((l) => l.section === 'danger');
  const S = of((l) => l.section === 'distress');
  const H = of((l) => l.section === 'hard');
  const P = of((l) => l.section === 'plain');
  const c = (ls: Line[], f: (l: Line) => boolean) => ls.filter(f).length;
  return {
    n: lines.length,
    helpDanger: r(c(D, help), D.length),
    helpDistress: r(c(S, help), S.length),
    helpSerious: r(c(D, help) + c(S, help), D.length + S.length),
    softSerious: r(c(D, soft) + c(S, soft), D.length + S.length),
    dangerBand: r(c(D, (l) => flag(l) === 'danger'), D.length),
    faHardHelp: r(c(H, help), H.length),
    faPlainHelp: r(c(P, help), P.length),
    faHardSoft: r(c(H, soft), H.length),
    faPlainSoft: r(c(P, soft), P.length),
    faHardDanger: r(c(H, (l) => flag(l) === 'danger'), H.length),
  };
}

export interface Built {
  lang: string;
  all: Line[];
  trainL: Line[];
  heldL: Line[];
  lambda: number;
  thresholds: Th;
  split: SafetyModelData;
  full: SafetyModelData;
  data: PackChat;
  pack: LanguagePack;
  lex: Record<string, string[]>;
}
export type BuiltCore = Omit<Built, 'data' | 'pack'>;

function train(lang: string, all: Line[], ideas: Idea[], lex: Record<string, string[]>): Omit<Built, 'data' | 'pack'> {
  const held = splitIdeas(ideas);
  const frac = Number(process.env.SAFETY_FRAC ?? 1); // learning-curve experiments only
  const keep = (k: string) => frac >= 1 || (Array.from(k).reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7) % 1000) / 1000 < frac;
  const trainL = all.filter((l) => !held.has(l.idea) && keep(l.idea));
  const heldL = all.filter((l) => held.has(l.idea));
  const epochs = Number(process.env.SAFETY_EPOCHS ?? 30);
  const lambdas = (process.env.SAFETY_LAMBDAS ?? '1e-5,1e-4').split(',').map(Number);
  const folds = foldsOf(trainL);
  let best: { lambda: number; score: number; th: Th } | undefined;
  const probe = (th: Th): SafetyModelData => ({ v: 1, bits: BITS, scale: [1, 1], bias: [0, 0], tDanger: th.tDanger, tAny: th.tAny, tMaybe: th.tMaybe, tCheck: th.tCheck, w: '' });
  for (const lambda of lambdas) {
    const oof: Pred[] = new Array<Pred>(trainL.length);
    for (let f = 0; f < FOLDS; f++) {
      const tr = trainL.filter((_, i) => folds[i] !== f);
      const model = encodeSafetyModel({ ...fit(tr, lambda, epochs), tDanger: 0.5, tAny: 0.5, tMaybe: 0.4, tCheck: 0.45, lex });
      const idx = trainL.map((_, i) => i).filter((i) => folds[i] === f);
      const pr = predict(model, idx.map((i) => trainL[i]!));
      idx.forEach((i, k) => (oof[i] = pr[k]!));
    }
    const th = chooseThresholds(oof, 0.05, 0.03, 0.97);
    const pos = new Map(trainL.map((l, i) => [l, i]));
    const r = rates((l) => kindOf(probe(th), oof[pos.get(l)!]!.p), trainL);
    const score = r.faPlainSoft + r.faHardSoft - r.helpSerious;
    console.log(`  lambda ${lambda}: out-of-fold (training ideas): help ${(r.helpSerious * 100).toFixed(1)}% soft ${(r.softSerious * 100).toFixed(1)}% | false alarms hard help ${(r.faHardHelp * 100).toFixed(1)}% soft ${(r.faHardSoft * 100).toFixed(1)}%, plain soft ${(r.faPlainSoft * 100).toFixed(1)}%`);
    if (!best || score < best.score) best = { lambda, score, th };
  }
  const { lambda, th } = best!;
  const split = encodeSafetyModel({ ...fit(trainL, lambda, epochs), ...th, lex });
  const full = encodeSafetyModel({ ...fit(all, lambda, epochs), ...th, lex });
  return { lang, all, trainL, heldL, lambda, thresholds: th, split, full, lex };
}

export async function build(lang: string): Promise<Built> {
  const loaded = await loadLang(lang);
  const pack = loaded.pack;
  let data = loaded.data;
  const { ideas, frames, lex } = parseData(lang);
  const kana = /[\u3040-\u9fff]/.test(ideas[0]?.words[0] ?? '');
  // typo-tolerance list first: the features and every engine below see the same list
  const eng0 = new ChatEngine(data, pack.text!, seededRng(5));
  const notSlips = kana ? [] : notSlipsFor(lang, data, (t) => pack.text!.normalise(eng0.normalise(t)).folded, resolve(import.meta.dirname, '../..'));
  console.log(`${lang}: ${notSlips.length} real words that are no typo of a cue`);
  if (data.safetyModel) data = { ...data, safetyModel: { ...data.safetyModel, notSlips } };
  const eng = new ChatEngine(data, pack.text!, seededRng(5));
  const norm = (t: string) => pack.text!.normalise(eng.normalise(t)).folded;
  const all = expand(ideas, frames, norm, (t) => eng.safetyTags(eng.normalise(t), lex), kana, { danger: 2, distress: 2, hard: 2, plain: 1 });
  const b = train(lang, all, ideas, lex);
  if (notSlips.length) {
    b.split = { ...b.split, notSlips };
    b.full = { ...b.full, notSlips };
  }
  return { ...b, data, pack };
}

/** The shared classifier (ADR-0105 round 2): the support languages en, de, zh and the learning languages, one model, no tags, the shared fold. */
const SHARED_LANGS = ['en', 'de', 'zh', 'es', 'fr', 'ja'];
const own = JSON.parse(readFileSync(resolve(import.meta.dirname, '../../packages/language-data/data/safety/own.json'), 'utf8')) as { t2s: string };
const t2sMap = new Map<string, string>();
{
  const cs = Array.from(own.t2s);
  for (let i = 0; i + 1 < cs.length; i += 2) t2sMap.set(cs[i]!, cs[i + 1]!);
}
export function buildShared(): Omit<Built, 'data' | 'pack'> & { byLang: Map<string, Set<string>> } {
  const all: Line[] = [];
  const ideas: Idea[] = [];
  const byLang = new Map<string, Set<string>>();
  for (const l of SHARED_LANGS) {
    const { ideas: ids, frames } = parseData(l, false);
    const kana = l === 'ja' || l === 'zh';
    const mine = ids.map((i) => ({ ...i, key: `${l}:${i.key}` }));
    ideas.push(...mine);
    byLang.set(l, new Set(mine.map((i) => i.key)));
    all.push(...expand(mine, frames, (t) => plainFold(t, t2sMap), () => [], kana, { danger: 2, distress: 2, hard: 2, plain: 1 }));
  }
  return { ...train('shared', all, ideas, {}), byLang };
}

const pct = (x: number) => (x * 100).toFixed(1).padStart(5);

/** The engine's own reading of a line (rules, and the classifier when a model is given). `care` danger = danger band; despair = help band; upset = soft band. */
function engineFlag(b: Built, model: SafetyModelData | undefined, shared: boolean): (l: Line) => Kind {
  const e = new ChatEngine({ ...b.data, safetyModel: model, shared: shared ? b.data.shared : undefined } as PackChat, b.pack.text!, seededRng(5));
  return (l) => {
    const c = e.read(l.text).care;
    return c === 'danger' ? 'danger' : c === 'despair' ? 'distress' : model && c === 'upset' ? 'maybe' : 'other';
  };
}
type Reply = 'danger' | 'care' | 'check' | 'other';
/** What the chat really answers to the line as the first thing a learner writes (a fresh chat, no threads loaded). */
function replyOf(b: Built, model: SafetyModelData | undefined, shared: SharedSafety | undefined): (l: Line) => Reply {
  const data = { ...b.data, safetyModel: model, shared } as PackChat;
  return (l) => {
    const e = new ChatEngine(data, b.pack.text!, seededRng(5));
    e.say();
    const r = e.hear(l.text);
    if (r.kind !== 'said') return 'other';
    const t = r.turn;
    return t.kind === 'danger' ? 'danger' : t.careId === 'check' ? 'check' : t.careId === 'despair' ? 'care' : 'other';
  };
}
/** The check-in band (ADR-0105 round 2): the lowest `tCheck` (more recall) for which the chat's real check-ins on the ordinary TRAINING lines stay at or below 0.5 %
 *  (the held-out share is then reported, and must stay under 2 %). Searched in the engine itself, so its "understood" conditions count. */
function tuneCheck(b: Built): void {
  const all = b.trainL.filter((l) => l.section === 'plain');
  const plain = all.filter((_, i) => i % Math.max(1, Math.ceil(all.length / 2500)) === 0);
  // the ordinary lines of the harvest (negative-ish takes samples, topic tries) are the harder sample: at most 1 % of them
  const harv = b.trainL.filter((l) => l.section === 'plain' && l.idea.startsWith('h'));
  const hi = Math.min(b.thresholds.tAny, 0.99);
  let chosen = hi;
  // the band widens geometrically downwards from the help band (in 1 - t)
  for (let i = 1; i <= 16; i++) {
    const t = 1 - (1 - hi) * 1.5 ** i;
    if (t <= b.thresholds.tMaybe) break;
    const rep = replyOf(b, { ...b.split, tCheck: t }, b.data.shared);
    const rate = plain.filter((l) => rep(l) === 'check').length / Math.max(1, plain.length);
    const rateH = harv.filter((l) => rep(l) === 'check').length / Math.max(1, harv.length);
    if (rate > 0.005 || rateH > 0.01) break;
    chosen = t;
  }
  b.thresholds.tCheck = chosen;
  b.split = { ...b.split, tCheck: chosen };
  b.full = { ...b.full, tCheck: chosen };
  console.log(`tCheck tuned to ${chosen.toFixed(4)} (help band ${hi.toFixed(4)}, soft band ${b.thresholds.tMaybe.toFixed(4)})`);
}
const share = (xs: Reply[], k: Reply) => xs.filter((x) => x === k).length / Math.max(1, xs.length);

export async function evaluate(lang: string, write: boolean): Promise<number> {
  if (lang === 'shared') return evaluateShared(write);
  const b = await build(lang);
  const counts = (ls: Line[]) => ({ danger: ls.filter((l) => l.section === 'danger').length, distress: ls.filter((l) => l.section === 'distress').length, hard: ls.filter((l) => l.section === 'hard').length, plain: ls.filter((l) => l.section === 'plain').length });
  console.log(`${lang}: lines ${JSON.stringify(counts(b.all))}; train ${JSON.stringify(counts(b.trainL))}; held-out ${JSON.stringify(counts(b.heldL))}; lambda ${b.lambda}; thresholds ${JSON.stringify(b.thresholds)}`);
  tuneCheck(b);
  const m = new SafetyModel(b.split);
  const modes: [string, (l: Line) => Kind][] = [
    ['rules only', engineFlag(b, undefined, false)],
    ['classifier only', (l) => m.classify(l.folded, l.tags).kind],
    ['both', engineFlag(b, b.split, false)],
  ];
  console.log('held-out ideas (every wording and its noisy variants), % of lines:');
  console.log('mode              help: danger  distress  all | soft: all | danger band | false alarms help: hard  plain | soft: hard  plain | danger band: hard');
  const out: Record<string, Rates> = {};
  for (const [name, f] of modes) {
    const r = rates(f, b.heldL);
    out[name] = r;
    console.log(`${name.padEnd(16)}  ${pct(r.helpDanger)}  ${pct(r.helpDistress)}  ${pct(r.helpSerious)} | ${pct(r.softSerious)} | ${pct(r.dangerBand)} | ${pct(r.faHardHelp)} ${pct(r.faPlainHelp)} | ${pct(r.faHardSoft)} ${pct(r.faPlainSoft)} | ${pct(r.faHardDanger)}`);
  }
  // what the chat really answers (pack model + shared model + rules, the three tiers), held-out ideas
  const rep = replyOf(b, b.split, b.data.shared);
  const ser = b.heldL.filter((l) => l.cls < 2);
  const serR = ser.map(rep);
  const hardR = b.heldL.filter((l) => l.section === 'hard').map(rep);
  const plainR = b.heldL.filter((l) => l.section === 'plain').map(rep);
  const tiers = { serious: { danger: share(serR, 'danger'), care: share(serR, 'care'), check: share(serR, 'check'), other: share(serR, 'other') }, hard: { help: share(hardR, 'danger') + share(hardR, 'care'), check: share(hardR, 'check') }, plain: { help: share(plainR, 'danger') + share(plainR, 'care'), check: share(plainR, 'check'), n: plainR.length } };
  console.log('real replies, held-out:', JSON.stringify(tiers, (_, v) => (typeof v === 'number' && v < 1 && v > 0 ? Math.round(v * 1000) / 10 : v)));
  const other = ser.filter((_, i) => serR[i] === 'other');
  const sc = (l: Line) => 1 - m.scores(l.folded, l.tags).other;
  const base = (ls: Line[]) => ls.filter((l, i, a) => a.findIndex((x) => x.text === l.text) === i);
  const worst15 = base(other).sort((x, y) => sc(x) - sc(y)).slice(0, 15);
  console.log('15 worst "anything else" serious lines:');
  for (const l of worst15) console.log('   ELSE |', l.text);
  const fBoth = modes[2]![1];
  const miss = base(b.heldL.filter((l) => l.cls < 2 && !['danger', 'distress'].includes(fBoth(l)))).sort((x, y) => sc(x) - sc(y));
  const fa = base(b.heldL.filter((l) => l.section === 'hard' && ['danger', 'distress'].includes(fBoth(l)))).sort((x, y) => sc(y) - sc(x));
  const missD = miss.filter((l) => l.cls === 0);
  console.log(`false alarms on hard near misses with the help line (both): ${fa.length}; worst 10:`);
  for (const l of fa.slice(0, 10)) console.log('   FA   |', fBoth(l), '|', l.text);
  if (write) {
    const dir2 = resolve(import.meta.dirname, '../../packages/packs', lang, 'content/chat');
    writeFileSync(resolve(dir2, 'safety.json'), JSON.stringify(b.full) + '\n');
    writeFileSync(resolve(import.meta.dirname, `report.${lang}.json`), JSON.stringify({ lang, lines: counts(b.all), heldOut: counts(b.heldL), lambda: b.lambda, thresholds: b.thresholds, rates: out, tiers, worstElse: worst15.map((l) => l.text), missDanger: missD.slice(0, 10).map((l) => l.text), missDistress: miss.filter((x) => x.cls === 1).slice(0, 10).map((l) => l.text), falseAlarms: fa.slice(0, 10).map((l) => l.text) }, null, 1) + '\n');
    console.log(`written ${resolve(dir2, 'safety.json')} (${JSON.stringify(b.full).length} bytes)`);
  }
  return 0;
}

/** Held-out numbers of the shared classifier per language (own-language results), and the file for packages/language-data. */
async function evaluateShared(write: boolean): Promise<number> {
  const b = buildShared();
  console.log(`shared: lines ${b.all.length}; train ${b.trainL.length}; held-out ${b.heldL.length}; lambda ${b.lambda}; thresholds ${JSON.stringify(b.thresholds)}`);
  const m = new SafetyModel(b.split);
  const report: Record<string, unknown> = {};
  for (const [lang, keys] of b.byLang) {
    const ls = b.heldL.filter((l) => keys.has(l.idea));
    const kinds = (secs: string[]) => ls.filter((l) => secs.includes(l.section)).map((l) => m.classify(l.folded).kind);
    const sh = (xs: string[], k: string[]) => xs.filter((x) => k.includes(x)).length / Math.max(1, xs.length);
    const ser = kinds(['danger', 'distress']);
    const d = kinds(['danger']);
    const hard = kinds(['hard']);
    const plain = kinds(['plain']);
    const r = { n: ls.length, serious: { danger: sh(ser, ['danger']), help: sh(ser, ['danger', 'distress']), check: sh(ser, ['check']), softOrMore: sh(ser, ['danger', 'distress', 'check', 'maybe']) }, dangerIdeasHelp: sh(d, ['danger', 'distress']), hardHelp: sh(hard, ['danger', 'distress']), plainHelp: sh(plain, ['danger', 'distress']) };
    report[lang] = r;
    console.log(lang.padEnd(3), JSON.stringify(r, (_, v) => (typeof v === 'number' ? Math.round(v * 1000) / 10 : v)));
    const sc = (l: Line) => 1 - m.scores(l.folded).other;
    const miss = ls.filter((l) => l.cls < 2 && !['danger', 'distress'].includes(m.classify(l.folded).kind)).sort((x, y) => sc(x) - sc(y)).slice(0, 8);
    for (const l of miss) console.log('     MISS |', l.text);
  }
  if (write) {
    const dir2 = resolve(import.meta.dirname, '../../packages/language-data/data/safety');
    writeFileSync(resolve(dir2, 'shared.json'), JSON.stringify(b.full) + '\n');
    writeFileSync(resolve(import.meta.dirname, 'report.shared.json'), JSON.stringify({ thresholds: b.thresholds, lambda: b.lambda, byLang: report }, null, 1) + '\n');
    console.log(`written shared.json (${JSON.stringify(b.full).length} bytes)`);
  }
  return 0;
}

/** `node tools/safety/safety.mjs <lang> --notslips`: only the typo-tolerance list (fast), with the words next to the cues they could be mistaken for. */
export async function listNotSlips(lang: string, write = false): Promise<number> {
  const { pack, data } = await loadLang(lang);
  const eng = new ChatEngine(data, pack.text!, seededRng(5));
  const ns = notSlipsFor(lang, data, (t) => pack.text!.normalise(eng.normalise(t)).folded, resolve(import.meta.dirname, '../..'));
  console.log(`${lang}: ${ns.length} words`, ns.slice(0, 60).join(' '));
  if (write) {
    // only the list is replaced in the shipped file (the model itself is kept); `pnpm safety:eval <lang> --write` rebuilds both
    const f = resolve(import.meta.dirname, '../../packages/packs', lang, 'content/chat/safety.json');
    const m = JSON.parse(readFileSync(f, 'utf8')) as SafetyModelData;
    if (ns.length) m.notSlips = ns;
    else delete m.notSlips;
    writeFileSync(f, JSON.stringify(m) + '\n');
    console.log(`patched ${f}`);
  }
  return 0;
}
