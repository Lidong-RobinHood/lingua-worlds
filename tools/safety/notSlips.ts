// ADR-0105 round 2: the list of real words that are no typo of a danger or care cue ("fuerte" is no "muerte", "costó" is no "corto").
// Built from the pack's own texts: for every cue token of five letters or more (danger parts, despair parts, heavy, fallback, care cues), every real word of the pack
// (every JSON of the pack's content: chat lines, threads, the course seed, dictionary, library, stories, frequency lists, and the harvested learner lines) within one slip of it, that is no cue token itself. Reproducible:
// the same pack files give the same list (sorted). A genuine typo that is no word ("muerrte", "suisidio") is not in it and still counts.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { slipDistance } from '../../packages/core/src/tutor/textTools';
import type { PackChat } from '../../packages/core/src/tutor/chatTypes';

const CJK = /[\u3040-\u30ff\u3400-\u9fff]/u; // scripts without spaces never match by slip
const MIN = 5; // the shared comparison never lets a word shorter than this match by slip

const strings = (v: unknown, out: string[] = []): string[] => {
  if (typeof v === 'string') out.push(v);
  else if (Array.isArray(v)) for (const x of v) strings(x, out);
  else if (v && typeof v === 'object') for (const x of Object.values(v)) strings(x, out);
  return out;
};

export function notSlipsFor(lang: string, data: PackChat, fold: (t: string) => string, root: string): string[] {
  const toks = (t: string) => fold(t).split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean);
  const d = data.danger;
  const cuePhrases: string[] = [
    ...Object.values(d?.parts ?? {}).flat(),
    ...Object.values(d?.despair?.parts ?? {}).flat(),
    ...(d?.heavy ?? []),
    ...(d?.fallback?.self ?? []),
    ...(d?.fallback?.bad ?? []),
    ...(data.care ?? []).flatMap((c) => (c.id === 'check' ? [] : c.cues)),
  ];
  const cueTokens = new Set<string>();
  const single = new Set<string>();
  for (const ph of cuePhrases) {
    if (ph.endsWith('*')) continue;
    const t = toks(ph);
    for (const x of t) cueTokens.add(x);
    for (const x of t) if (Array.from(x).length >= MIN && !CJK.test(x)) single.add(x);
  }
  // the real words
  const texts: string[] = strings({ ...data, danger: undefined, care: undefined, safetyModel: undefined, shared: undefined });
  // every JSON of the pack's content except the chat's own cue data and the audio manifest (threads, the course seed, dictionary, library, stories, frequency lists …)
  const walk = (d: string): void => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      if (e.isDirectory()) {
        if (d.endsWith('content') && (e.name === 'chat' || e.name === 'audio')) continue;
        walk(resolve(d, e.name));
      } else if (e.name.endsWith('.json') && !e.name.startsWith('_')) strings(JSON.parse(readFileSync(resolve(d, e.name), 'utf8')), texts);
    }
  };
  const cdir = resolve(root, 'packages/packs', lang, 'content');
  if (existsSync(cdir)) walk(cdir);
  const ddir = resolve(root, 'tools/safety/data');
  for (const f of [`${lang}.harvest.txt`, `${lang}.threads.txt`]) if (existsSync(resolve(ddir, f))) texts.push(...readFileSync(resolve(ddir, f), 'utf8').split(/\n|\|/).filter((l) => !/^[#@]/.test(l)));
  const real = new Set<string>();
  for (const t of texts) for (const w of toks(t)) if (Array.from(w).length >= MIN && !/\d/.test(w) && !CJK.test(w)) real.add(w);
  const out: string[] = [];
  const cues = [...single];
  for (const w of real) {
    if (cueTokens.has(w)) continue;
    // only a different letter in the same place ("fuerte"/"muerte", "costó"/"corto"); a missing or extra letter ("desaparece" for "desaparecer") is the typo people really make and still counts
    if (cues.some((c) => c !== w && Array.from(c).length === Array.from(w).length && slipDistance(w, c, 1) <= 1)) out.push(w);
  }
  return out.sort();
}
