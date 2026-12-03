// DATA_MODEL §5.1: create a DB at version n with fixture rows, reopen it with the current code, return it.
import type Dexie from 'dexie';

export async function migrateFrom(
  open: (upTo?: number) => Dexie,
  fromVersion: number,
  fixtures: Record<string, unknown[]>,
): Promise<Dexie> {
  const old = open(fromVersion);
  await old.open();
  await old.transaction('rw', Object.keys(fixtures), async () => {
    for (const [t, rows] of Object.entries(fixtures)) await old.table(t).bulkAdd(rows);
  });
  old.close();
  const current = open();
  await current.open();
  return current;
}
