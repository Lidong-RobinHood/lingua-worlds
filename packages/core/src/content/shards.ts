// ADR-0097 build-time layout of the hosted sentence pieces. Pure: used by the build (apps/web/build/packContent.ts) and
// by tests. Units are ordered by difficulty (then id), so a lesson's new units, which come from the frontier, usually
// share one or two pieces; a piece holds whole units up to about `targetBytes` of JSON.
import type { ContentContextRow, ContentUnitRow } from '../model/rows';
import type { SearchColumns, ShardIndex } from '../ports/content';

export interface BuiltShards {
  index: ShardIndex;
  shards: ContentContextRow[][];
  /** gloss language → search columns (practice sentences only; held-out ones are never offered) */
  search: Record<string, SearchColumns>;
  /** The reader's pages: practice sentences in id order (the order of the on-device table), `READER_PAGE` rows each. */
  reader: ContentContextRow[][];
}

export const READER_PAGE = 100;

export function buildShards(input: { units: readonly Pick<ContentUnitRow, 'id' | 'difficulty'>[]; contexts: readonly ContentContextRow[]; ver: string; targetBytes: number }): BuiltShards {
  const byUnit = new Map<string, ContentContextRow[]>();
  for (const c of input.contexts) for (const u of c.unitIds) (byUnit.get(u) ?? byUnit.set(u, []).get(u)!).push(c);
  const order = [...input.units].sort((a, b) => (a.difficulty ?? 0) - (b.difficulty ?? 0) || a.id.localeCompare(b.id));
  const shards: ContentContextRow[][] = [[]];
  const inShard: Set<string>[] = [new Set()];
  const unit: Record<string, number> = {};
  let bytes = 0;
  for (const u of order) {
    const rows = byUnit.get(u.id) ?? [];
    const size = rows.reduce((t, r) => t + JSON.stringify(r).length, 0);
    if (bytes > 0 && bytes + size > input.targetBytes) {
      shards.push([]);
      inShard.push(new Set());
      bytes = 0;
    }
    const k = shards.length - 1;
    for (const r of rows)
      if (!inShard[k]!.has(r.id)) {
        inShard[k]!.add(r.id);
        shards[k]!.push(r);
      }
    unit[u.id] = k;
    bytes += size;
  }
  const search: Record<string, SearchColumns> = {};
  const seen = new Set<string>();
  for (const c of input.contexts) {
    if (c.heldOut || seen.has(c.id)) continue;
    seen.add(c.id);
    for (const [g, text] of Object.entries(c.gloss)) {
      const s = (search[g] ??= { ids: [], text: [], gloss: [] });
      s.ids.push(c.id);
      s.text.push(c.text);
      s.gloss.push(text);
    }
  }
  const practice = [...new Map(input.contexts.filter((c) => !c.heldOut).map((c) => [c.id, c])).values()].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const reader: ContentContextRow[][] = [];
  for (let i = 0; i < practice.length; i += READER_PAGE) reader.push(practice.slice(i, i + READER_PAGE));
  const readerIndex = { pages: reader.length, size: READER_PAGE, total: practice.length, first: reader.map((p) => p[0]!.id) };
  return { index: { ver: input.ver, unit, shards: shards.length, contexts: input.contexts.length, unreviewed: input.contexts.filter((c) => c.review !== 'approved').length, reader: readerIndex }, shards, search, reader };
}

/** The unit an id like `es.gram.ES147#1` belongs to (ids carry their unit before the `#`). */
export const unitOfContextId = (id: string): string => id.split('#')[0]!;
