// ALGORITHMS §5 context rotation: which context sentence carries the next prompt for a unit/facet.
// Pure; held-out contexts are reserved for transfer and audits (ADR-0008).
import { MIN_CONTEXTS, PRODUCTION_ADJACENT_AFTER, REGISTER_TRAP_PROB, ROTATION_RECENT_K } from '../config/defaults';
import type { FacetCode } from '../model/enums';
import type { ContentContextRow, ContextSeenRow } from '../model/rows';
import type { Rng } from '../ports/platform';
import { MAX_CLOZE_GAP_SHARE } from '../config/defaults';

const RANK: Record<string, number> = { formal: 0, neutral: 1, casual: 2, slang: 3, vulgar: 4 };
const rank = (r: string | undefined) => RANK[r ?? 'neutral'] ?? 1;
const PRODUCTION: ReadonlySet<FacetCode> = new Set(['S', 'W', 'V', 'P']);

export interface RotationInput {
  unit: { id: string; register?: string };
  facet: FacetCode;
  purpose: 'practice' | 'transfer' | 'audit';
  slang: 'off' | 'recognition' | 'on';
  contexts: readonly ContentContextRow[];
  /** contexts-seen rows of this unit (all facets). */
  seen: readonly ContextSeenRow[];
  /** correct production answers of this unit/facet in the unit's own register (§5, §20). */
  ownRegisterSuccesses: number;
  /** the unit's V facet is active (register trap). */
  variantActive: boolean;
  rng: Rng;
  /** §26.4: after a misconception the next two reviews use a context never shown before (when one exists). */
  requireUnseen?: boolean;
  /** §26.4 re-ask: never the context just answered (when the unit has another one). */
  avoidId?: string;
  /** ADR-0064 "Practise these": never any of these contexts (no relaxing; null when nothing else is left). */
  avoidIds?: readonly string[];
  /** §14 leech option "simpler context": the shortest eligible sentence. */
  preferSimple?: boolean;
  /** ADR-0088 on-ramp: only sentences of at most this many tokens (`tokens`) when one exists, else the shortest. */
  maxTokens?: number;
  tokens?: (text: string) => number;
}

export function isHeldOutFor(c: ContentContextRow, unitId: string): boolean {
  return c.unitIds[0] === unitId ? c.heldOut || !!c.heldOutFor?.includes(unitId) : !!c.heldOutFor?.includes(unitId);
}

function gapShare(c: ContentContextRow): number {
  const span = (c.json as { targetSpan?: [number, number] } | null)?.targetSpan;
  return span && c.text.length ? (span[1] - span[0]) / c.text.length : 1;
}

export function rotateContext(i: RotationInput): ContentContextRow | null {
  const uid = i.unit.id;
  let pool = i.contexts.filter((c) => (i.purpose === 'practice' ? !isHeldOutFor(c, uid) : isHeldOutFor(c, uid)));
  if (pool.length === 0) return null;
  if (i.avoidId && pool.some((c) => c.id !== i.avoidId)) pool = pool.filter((c) => c.id !== i.avoidId);
  if (i.avoidIds?.length) pool = pool.filter((c) => !i.avoidIds!.includes(c.id));
  const production = PRODUCTION.has(i.facet);
  if (production) pool = pool.filter((c) => c.register !== 'vulgar');
  if (i.slang !== 'on' && production) pool = pool.filter((c) => c.register !== 'slang');
  if (i.slang === 'off' && i.unit.register !== 'slang') pool = pool.filter((c) => c.register !== 'slang');
  if (production) {
    const own = rank(i.unit.register);
    pool = pool.filter((c) => (i.ownRegisterSuccesses < PRODUCTION_ADJACENT_AFTER ? rank(c.register) === own : Math.abs(rank(c.register) - own) <= 1));
  }
  if (i.facet === 'W') {
    const fair = pool.filter((c) => gapShare(c) <= MAX_CLOZE_GAP_SHARE);
    if (fair.length) pool = fair;
  }
  if (i.maxTokens !== undefined && i.tokens && pool.length) {
    const n = new Map(pool.map((c) => [c.id, i.tokens!(c.text)]));
    const short = pool.filter((c) => n.get(c.id)! <= i.maxTokens!);
    const min = Math.min(...n.values());
    pool = short.length ? short : pool.filter((c) => n.get(c.id) === min);
  }
  const bySeen = [...i.seen].sort((a, b) => b.lastShownAt - a.lastShownAt);
  const recentIds: string[] = [];
  for (const s of bySeen) if (!recentIds.includes(s.contextId) && recentIds.length < ROTATION_RECENT_K) recentIds.push(s.contextId);
  const unseen = i.requireUnseen ? pool.filter((c) => !i.seen.some((s) => s.contextId === c.id)) : [];
  let cand = unseen.length ? unseen : pool.filter((c) => !recentIds.includes(c.id));
  if (cand.length === 0) cand = pool;
  if (cand.length === 0) return null;
  if (production && i.variantActive && i.rng.next() < REGISTER_TRAP_PROB) {
    const trap = cand.find((c) => c.situation === 'ambiguous');
    if (trap) return trap;
  }
  if (i.preferSimple) return [...cand].sort((a, b) => a.text.length - b.text.length || (a.id < b.id ? -1 : 1))[0] ?? null;
  const last = i.contexts.find((c) => c.id === bySeen[0]?.contextId);
  const shown = (id: string) => i.seen.filter((s) => s.contextId === id).reduce((n, s) => n + s.count, 0);
  const score = (c: ContentContextRow) =>
    1 + (last && c.register !== last.register && !production ? 0.5 : 0) + (last && c.medium !== last.medium ? 0.3 : 0) + (last && speaker(c) !== speaker(last) ? 0.2 : 0) - 0.2 * shown(c.id);
  let best: ContentContextRow[] = [];
  let top = -Infinity;
  for (const c of cand) {
    const s = score(c);
    if (s > top + 1e-9) {
      top = s;
      best = [c];
    } else if (Math.abs(s - top) <= 1e-9) best.push(c);
  }
  return best[Math.floor(i.rng.next() * best.length)] ?? null;
}

function speaker(c: ContentContextRow): string | undefined {
  return (c.json as { speakerId?: string } | null)?.speakerId;
}

const USER_KINDS = new Set(['captured', 'mined', 'errorCloze']);

/** §5 tiers: "learning" (shown with the reason "needs more example sentences") or ok. */
export function contextPoolStatus(unit: { id: string; kind: string; contextPoolShort?: boolean }, contexts: readonly ContentContextRow[]): 'learning' | 'ok' {
  if (unit.contextPoolShort) return 'learning';
  if (USER_KINDS.has(unit.kind)) {
    const held = contexts.some((c) => isHeldOutFor(c, unit.id));
    return contexts.length >= MIN_CONTEXTS.user && held ? 'ok' : 'learning';
  }
  return 'ok';
}
