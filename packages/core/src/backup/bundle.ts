// DATA_MODEL §6.1: the backup file. formatVersion 3 (ADR-0056, ADR-0058); secrets are never included ([P]).
import { canonicalJson, type Sha256Hex } from './canonical';
import type { CoreBackupTable, LangBackupTable } from './tables';

import { BACKUP_FORMAT, BACKUP_FORMAT_VERSION } from './format';

export { BACKUP_FORMAT, BACKUP_FORMAT_VERSION };

type Rows = Record<string, unknown>[];
export interface BackupBundle {
  format: typeof BACKUP_FORMAT;
  formatVersion: typeof BACKUP_FORMAT_VERSION;
  appVersion: string;
  createdAt: number;
  deviceId: string;
  scope: { profileIds: string[]; langs: string[] };
  core: { schemaVersion: number; tables: Partial<Record<CoreBackupTable, Rows>> };
  langs: Record<string, { schemaVersion: number; packVersion: string; tables: Partial<Record<LangBackupTable, Rows>> }>;
  checksums: Record<string, string>;
}

async function checksumsOf(b: Pick<BackupBundle, 'core' | 'langs'>, sha: Sha256Hex): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  for (const [t, r] of Object.entries(b.core.tables)) out[`core.${t}`] = await sha(canonicalJson(r));
  for (const [lang, l] of Object.entries(b.langs)) for (const [t, r] of Object.entries(l.tables)) out[`${lang}.${t}`] = await sha(canonicalJson(r));
  return out;
}

export async function createBundle(input: Omit<BackupBundle, 'format' | 'formatVersion' | 'checksums'>, sha: Sha256Hex): Promise<BackupBundle> {
  const b = { format: BACKUP_FORMAT, formatVersion: BACKUP_FORMAT_VERSION, ...input } as const;
  return { ...b, checksums: await checksumsOf(b, sha) };
}

export type ParseResult = { ok: true; bundle: BackupBundle } | { ok: false; error: 'not-json' | 'unknown-format' | 'newer-format' | 'invalid' | 'checksum'; detail?: string };

/** §6.2 step 1 upgrade (MigrationRegistry): version 1 → 2 only added the optional journal tables
 *  (stamps, journal, journalVoice) and 2 → 3 the optional cornerArticles table to the language section, so an older
 *  bundle is a valid current bundle as it is.
 *  Checksums cover the tables only, so they stay valid. */
function upgradeBundle(b: Omit<BackupBundle, 'formatVersion'> & { formatVersion: number }): BackupBundle {
  return { ...b, formatVersion: BACKUP_FORMAT_VERSION };
}

/** Step 1 of §6.2: validate, upgrade older formats, verify checksums. */
export async function parseBundle(text: string, sha: Sha256Hex): Promise<ParseResult> {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, error: 'not-json' };
  }
  const head = raw as { format?: unknown; formatVersion?: unknown } | null;
  if (!head || head.format !== BACKUP_FORMAT) return { ok: false, error: 'unknown-format' };
  if (typeof head.formatVersion === 'number' && head.formatVersion > BACKUP_FORMAT_VERSION) return { ok: false, error: 'newer-format' };
  // the schema (and zod) load only when a backup is restored (UI_SPEC §10)
  const { backupBundleSchema } = await import('./bundleSchema');
  const parsed = backupBundleSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: 'invalid', detail: parsed.error.issues[0]?.path.join('.') };
  const bundle = upgradeBundle(parsed.data as Omit<BackupBundle, 'formatVersion'> & { formatVersion: number });
  const expected = await checksumsOf(bundle, sha);
  const keys = new Set([...Object.keys(expected), ...Object.keys(bundle.checksums)]);
  for (const k of keys) if (expected[k] !== bundle.checksums[k]) return { ok: false, error: 'checksum', detail: k };
  return { ok: true, bundle };
}
