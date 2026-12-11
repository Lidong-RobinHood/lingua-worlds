// LANGUAGE_PACK_SPEC §9.1: deterministic selection of the M1 seed slices. Pure functions (tested).
import type { GrammarItem, LexemeItem } from '../lib/curriculum.ts';

/** Seed lexemes: seedList order with domain balance = round-robin over domains in order of first appearance. */
export function pickSeedLexemes(seedList: string[], byId: Map<string, LexemeItem>, count: number): string[] {
  const queues = new Map<string, string[]>();
  for (const id of seedList) {
    const e = byId.get(id);
    if (!e) throw new Error(`seedList id not in lexicon: ${id}`);
    if (!e.seed) throw new Error(`seedList id without seed flag: ${id}`);
    const q = queues.get(e.domain) ?? [];
    q.push(id);
    queues.set(e.domain, q);
  }
  const out: string[] = [];
  while (out.length < count && [...queues.values()].some((q) => q.length)) {
    for (const q of queues.values()) {
      const id = q.shift();
      if (id && out.length < count) out.push(id);
    }
  }
  return out;
}

/** True if the item continues a thread: it has a prereq/spiralOf in the same cluster. */
function threaded(it: GrammarItem, byId: Map<string, GrammarItem>): boolean {
  const links = [...it.prereqs, ...(it.spiralOf ? [it.spiralOf] : [])];
  return links.some((p) => byId.get(p)?.clusterId === it.clusterId && it.clusterId !== null);
}

/**
 * Grammar in frontier order: cluster-continuous items first, then the rest, each by difficulty then id;
 * an item whose in-range prereqs are not yet taken waits until they are (prereq closure inside the slice).
 */
export function pickGrammar(items: GrammarItem[], opts: { dFrom: number; dTo: number; count: number; preferIds?: (it: GrammarItem) => boolean }): string[] {
  const byId = new Map(items.map((i) => [i.id, i]));
  const pool = items.filter((i) => i.kind === 'grammar' && i.difficulty >= opts.dFrom && i.difficulty <= opts.dTo && !i.register?.recognitionOnly);
  const rank = (i: GrammarItem) => [opts.preferIds?.(i) ? 0 : 1, threaded(i, byId) ? 0 : 1, i.difficulty] as const;
  pool.sort((a, b) => {
    const [ra, rb] = [rank(a), rank(b)];
    for (let k = 0; k < ra.length; k++) if (ra[k] !== rb[k]) return ra[k]! - rb[k]!;
    return a.id < b.id ? -1 : 1;
  });
  const inRange = new Set(pool.map((i) => i.id));
  const taken: string[] = [];
  const takenSet = new Set<string>();
  let progress = true;
  while (taken.length < opts.count && progress) {
    progress = false;
    for (const it of pool) {
      if (taken.length >= opts.count) break;
      if (takenSet.has(it.id)) continue;
      if (it.prereqs.some((p) => inRange.has(p) && !takenSet.has(p))) continue;
      taken.push(it.id);
      takenSet.add(it.id);
      progress = true;
      break; // restart from the top so earlier-ranked items whose prereqs just arrived go first
    }
  }
  return taken;
}

/** Fixture lexemes for a pack without a seed list: active entries, lowest difficulty, domain round-robin. */
export function pickFixtureLexemes(entries: LexemeItem[], count: number, excludeDomains: string[] = []): string[] {
  const sorted = entries.filter((e) => e.active && !excludeDomains.includes(e.domain)).sort((a, b) => a.difficulty - b.difficulty || (a.id < b.id ? -1 : 1));
  return pickSeedLexemes(sorted.map((e) => e.id), new Map(sorted.map((e) => [e.id, { ...e, seed: true }])), count);
}

/**
 * Every lexeme of the kept domains, tracked and receptive alike (ADR-0078, words 1–4,000: each gets its own 6 contexts).
 * The ids of the earlier slice keep their order first (stable unit order for existing learners; ids no longer in the
 * lexicon are dropped), then the rest by difficulty, then id.
 */
export function pickAllLexemes(entries: LexemeItem[], earlier: string[], excludeDomains: string[] = []): string[] {
  // vulgar words stay in the lexicon (dictionary, recognition) but get no practice sentences
  const kept = entries.filter((e) => !excludeDomains.includes(e.domain) && e.register?.value !== 'vulgar');
  const ids = new Set(kept.map((e) => e.id));
  const first = earlier.filter((id) => ids.has(id));
  const seen = new Set(first);
  const rest = kept.filter((e) => !seen.has(e.id)).sort((a, b) => a.difficulty - b.difficulty || (a.id < b.id ? -1 : 1));
  return [...first, ...rest.map((e) => e.id)];
}
