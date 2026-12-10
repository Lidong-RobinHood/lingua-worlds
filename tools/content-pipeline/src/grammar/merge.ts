// ADR-0078: merge reviewed grammar drafts into a pack's curriculum grammar list (pure; CLI in mergeCli.ts).
export interface GItem {
  id: string;
  prereqs: string[];
  spiralOf: string | null;
  confusedWith: string | null;
  variety?: string;
  [k: string]: unknown;
}
export interface GFix {
  itemId: string;
  field: string;
  /** Current text; omitted only for a reviewer fix on a fresh draft (then the field is replaced as is). */
  old?: string;
  new: string;
}
export interface GReview {
  variety?: Record<string, string>;
  fixes?: GFix[];
  /** keep + drop: the duplicate is removed and references go to `keep`; keep + spiralOf: `keep` becomes a later pass. */
  overlaps?: { keep: string; drop?: string; spiralOf?: string }[];
}
export interface GNote {
  itemId: string;
  variety: string;
  text: string;
  gloss?: Record<string, string>;
}

export function mergeGrammar(base: readonly GItem[], drafts: readonly (readonly GItem[])[], review: GReview): { items: GItem[]; dropped: Set<string>; errors: string[] } {
  const errors: string[] = [];
  const items: GItem[] = base.map((x) => ({ ...x }));
  const ids = new Set(items.map((x) => x.id));
  for (const d of drafts)
    for (const x of d) {
      if (ids.has(x.id)) {
        errors.push(`duplicate id ${x.id}`);
        continue;
      }
      ids.add(x.id);
      items.push({ ...x });
    }
  const byId = new Map(items.map((x) => [x.id, x]));
  for (const [id, v] of Object.entries(review.variety ?? {})) {
    const x = byId.get(id);
    if (x) x.variety = v;
    else errors.push(`variety for unknown ${id}`);
  }
  for (const f of review.fixes ?? []) {
    const x = byId.get(f.itemId);
    if (!x) {
      errors.push(`fix for unknown ${f.itemId}`);
      continue;
    }
    // dotted fields reach into objects ("glosses.en"); list fields may come as JSON text
    const path = f.field.split('.');
    const leaf = path.pop()!;
    let host = x as Record<string, unknown>;
    for (const k of path) host = (host[k] ??= {}) as Record<string, unknown>;
    if (f.old !== undefined && host[leaf] !== f.old) {
      errors.push(`fix ${f.itemId}.${f.field}: old text does not match`);
      continue;
    }
    host[leaf] = Array.isArray(host[leaf]) && f.new.startsWith('[') ? (JSON.parse(f.new) as unknown) : f.new;
  }
  const redirect = new Map<string, string>();
  for (const o of review.overlaps ?? []) {
    if (o.drop) redirect.set(o.drop, o.keep);
    if (o.spiralOf) {
      const x = byId.get(o.keep);
      if (x) x.spiralOf = o.spiralOf;
    }
  }
  const dropped = new Set(redirect.keys());
  const to = (id: string | null) => (id && redirect.has(id) ? redirect.get(id)! : id);
  const out = items
    .filter((x) => !dropped.has(x.id))
    .map((x) => {
      const prereqs = [...new Set(x.prereqs.map((p) => to(p)!))].filter((p) => p !== x.id);
      const spiralOf = to(x.spiralOf);
      const confusedWith = to(x.confusedWith);
      return { ...x, prereqs, spiralOf: spiralOf === x.id ? null : spiralOf, confusedWith: confusedWith === x.id ? null : confusedWith };
    });
  return { items: out, dropped, errors };
}

export function notesByItem(notes: readonly GNote[], dropped: ReadonlySet<string>): Record<string, Omit<GNote, 'itemId'>[]> {
  const out: Record<string, Omit<GNote, 'itemId'>[]> = {};
  for (const { itemId, ...n } of notes) if (!dropped.has(itemId)) (out[itemId] ??= []).push(n);
  return out;
}
