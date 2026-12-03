// DATA_MODEL §6.1: the backup file. formatVersion 1; secrets are never included in v1 ([P]).
import { z } from 'zod';
import { canonicalJson, type Sha256Hex } from './canonical';
import { CORE_BACKUP_TABLES, LANG_BACKUP_TABLES, type CoreBackupTable, type LangBackupTable } from './tables';

export const BACKUP_FORMAT = 'lingua-worlds-backup';
export const BACKUP_FORMAT_VERSION = 1;

type Rows = Record<string, unknown>[];
export interface BackupBundle {
  format: typeof BACKUP_FORMAT;
  formatVersion: 1;
  appVersion: string;
  createdAt: number;
  deviceId: string;
  scope: { profileIds: string[]; langs: string[] };
  core: { schemaVersion: number; tables: Partial<Record<CoreBackupTable, Rows>> };
  langs: Record<string, { schemaVersion: number; packVersion: string; tables: Partial<Record<LangBackupTable, Rows>> }>;
  checksums: Record<string, string>;
}

const rows = z.array(z.record(z.unknown()));
const tablesOf = <T extends Record<string, unknown>>(spec: T) =>
  z.object(Object.fromEntries(Object.keys(spec).map((k) => [k, rows.optional()])) as Record<keyof T & string, z.ZodOptional<typeof rows>>).strict();

export const backupBundleSchema = z.object({
  format: z.literal(BACKUP_FORMAT),
  formatVersion: z.literal(BACKUP_FORMAT_VERSION),
  appVersion: z.string(),
  createdAt: z.number(),
  deviceId: z.string(),
  scope: z.object({ profileIds: z.array(z.string()), langs: z.array(z.string()) }),
  core: z.object({ schemaVersion: z.number().int(), tables: tablesOf(CORE_BACKUP_TABLES) }),
  langs: z.record(z.object({ schemaVersion: z.number().int(), packVersion: z.string(), tables: tablesOf(LANG_BACKUP_TABLES) })),
  checksums: z.record(z.string()),
});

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

/** Step 1 of §6.2: validate, upgrade older formats (none yet), verify checksums. */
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
  const parsed = backupBundleSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: 'invalid', detail: parsed.error.issues[0]?.path.join('.') };
  const bundle = parsed.data as BackupBundle;
  const expected = await checksumsOf(bundle, sha);
  const keys = new Set([...Object.keys(expected), ...Object.keys(bundle.checksums)]);
  for (const k of keys) if (expected[k] !== bundle.checksums[k]) return { ok: false, error: 'checksum', detail: k };
  return { ok: true, bundle };
}
