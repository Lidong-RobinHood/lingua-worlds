// DATA_MODEL §6.1 backup file schema, loaded on demand by parseBundle.
import { z } from 'zod';
import { BACKUP_FORMAT, BACKUP_FORMAT_VERSION, BACKUP_MIN_FORMAT_VERSION } from './format';
import { CORE_BACKUP_TABLES, LANG_BACKUP_TABLES } from './tables';

const rows = z.array(z.record(z.unknown()));
const tablesOf = <T extends Record<string, unknown>>(spec: T) =>
  z.object(Object.fromEntries(Object.keys(spec).map((k) => [k, rows.optional()])) as Record<keyof T & string, z.ZodOptional<typeof rows>>).strict();

export const backupBundleSchema = z.object({
  format: z.literal(BACKUP_FORMAT),
  formatVersion: z.number().int().min(BACKUP_MIN_FORMAT_VERSION).max(BACKUP_FORMAT_VERSION),
  appVersion: z.string(),
  createdAt: z.number(),
  deviceId: z.string(),
  scope: z.object({ profileIds: z.array(z.string()), langs: z.array(z.string()) }),
  core: z.object({ schemaVersion: z.number().int(), tables: tablesOf(CORE_BACKUP_TABLES) }),
  langs: z.record(z.object({ schemaVersion: z.number().int(), packVersion: z.string(), tables: tablesOf(LANG_BACKUP_TABLES) })),
  checksums: z.record(z.string()),
});
