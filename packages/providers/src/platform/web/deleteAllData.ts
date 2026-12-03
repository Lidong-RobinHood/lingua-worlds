// "Delete all data" (PRIVACY_AND_LICENSES §2; UI_SPEC §3.16): every lingua-worlds database, cache and
// local-storage key — and nothing that belongs to other apps on the shared origin (ADR-0035).
import type { DexieRepos } from '../storage/DexieRepos';
import { DB_PREFIX } from '../storage/schema';

export async function deleteAllData(repos: DexieRepos): Promise<void> {
  await repos.deleteAll();
  try {
    for (const k of await caches.keys()) if (k.startsWith('lingua-worlds')) await caches.delete(k);
  } catch {
    /* caches unavailable (private mode) */
  }
  try {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i);
      if (k?.startsWith(DB_PREFIX)) localStorage.removeItem(k);
    }
  } catch {
    /* storage blocked */
  }
}
