// DATA_MODEL §6.2 step 3: pure merge of two table sets. Replay (step 4) runs afterwards in BackupService.
import { CORE_BACKUP_TABLES, LANG_BACKUP_TABLES, LWW_TIME_FIELD, UNION_TABLES, keyOf } from './tables';

type Row = Record<string, unknown>;
const KEYS: Record<string, readonly string[]> = { ...CORE_BACKUP_TABLES, ...LANG_BACKUP_TABLES };

/** Effective write time: max(updatedAt-or-table-field, deletedAt) so newer tombstones win. */
function writeTime(table: string, r: Row): number {
  const field = LWW_TIME_FIELD[table] ?? 'updatedAt';
  const t = typeof r[field] === 'number' ? (r[field] as number) : -Infinity;
  const d = typeof r.deletedAt === 'number' ? r.deletedAt : -Infinity;
  return Math.max(t, d);
}

export interface TableMergeStats {
  added: number;
  replaced: number;
  kept: number;
}

/**
 * Merge `incoming` into `local` for one table.
 * Union tables: rows are immutable, union by key (local copy kept on duplicates).
 * minutesLedger: the larger value per key (never summed twice; recomputed from sessions once the allocator exists).
 * Other tables: last writer wins; ties keep the local row.
 */
export function mergeTable(table: string, local: Row[], incoming: Row[]): { rows: Row[]; stats: TableMergeStats } {
  const out = new Map<string, Row>();
  for (const r of local) out.set(keyOf(table, r, KEYS), r);
  const stats: TableMergeStats = { added: 0, replaced: 0, kept: 0 };
  for (const r of incoming) {
    const k = keyOf(table, r, KEYS);
    const mine = out.get(k);
    if (!mine) {
      out.set(k, r);
      stats.added++;
      continue;
    }
    let takeIncoming: boolean;
    if (UNION_TABLES.has(table)) takeIncoming = false;
    else if (table === 'minutesLedger') takeIncoming = Number(r.minutes ?? 0) > Number(mine.minutes ?? 0);
    else takeIncoming = writeTime(table, r) > writeTime(table, mine);
    if (takeIncoming) {
      out.set(k, r);
      stats.replaced++;
    } else stats.kept++;
  }
  return { rows: [...out.values()], stats };
}

export function mergeTables(local: Record<string, Row[] | undefined>, incoming: Record<string, Row[] | undefined>) {
  const tables: Record<string, Row[]> = {};
  const stats: Record<string, TableMergeStats> = {};
  for (const t of new Set([...Object.keys(local), ...Object.keys(incoming)])) {
    const m = mergeTable(t, local[t] ?? [], incoming[t] ?? []);
    tables[t] = m.rows;
    stats[t] = m.stats;
  }
  return { tables, stats };
}
