// Owner request 10 Dec 2026 (translation re-check): reviewed corrections to support-language translations (`gloss`,
// `noteGloss`) live in generated/<pack>/gloss-fixes.json and are applied to every pack content file that holds the
// item (by id), so a rebuild of the content never brings an old translation back (assemble applies them too).
// A fix applies only when the field still holds `old` (or already holds `new`); anything else is reported as stale.
export interface GlossFix {
  id: string;
  field: 'gloss' | 'noteGloss';
  lang: string;
  old: string;
  new: string;
  why?: string;
}
export interface FixReport {
  applied: number;
  already: number;
  stale: { id: string; lang: string; field: string; found?: string }[];
  seen: Set<string>;
}

type Item = { id?: unknown; gloss?: unknown; noteGloss?: unknown };
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object';

/** Applies the fixes to every object (at any depth) whose `id` has fixes; mutates `root` and returns the counts. */
export function applyGlossFixes(root: unknown, fixes: readonly GlossFix[], report: FixReport = { applied: 0, already: 0, stale: [], seen: new Set() }): FixReport {
  const byId = new Map<string, GlossFix[]>();
  for (const f of fixes) byId.set(f.id, [...(byId.get(f.id) ?? []), f]);
  const walk = (v: unknown): void => {
    if (Array.isArray(v)) return v.forEach(walk);
    if (!isObj(v)) return;
    const it = v as Item;
    const mine = typeof it.id === 'string' ? byId.get(it.id) : undefined;
    for (const f of mine ?? []) {
      const field = v[f.field];
      if (!isObj(field)) continue;
      report.seen.add(f.id);
      const cur = field[f.lang];
      if (cur === f.new) report.already++;
      else if (cur === f.old) {
        field[f.lang] = f.new;
        report.applied++;
      } else report.stale.push({ id: f.id, lang: f.lang, field: f.field, ...(typeof cur === 'string' ? { found: cur } : {}) });
    }
    for (const k of Object.keys(v)) if (k !== 'gloss' && k !== 'noteGloss') walk(v[k]);
  };
  walk(root);
  return report;
}
