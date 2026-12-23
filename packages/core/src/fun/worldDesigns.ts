// Pure helpers over a pack's world data (LANGUAGE_PACK_SPEC §3.16): which progress-metaphor design an award shows
// (the `designFor` hook of ALGORITHMS §22 `awardCollectibles`).
import type { CollectibleCategory } from './Collectibles';
import type { WorldCollectible } from '../ports/world';

/** FNV-1a over the trigger key: a stable spread without randomness (A4 determinism). */
function hash(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}

/** A design of the award's category (any design if the world has none for it); stable per trigger key. */
export function designForWorld(collectibles: readonly WorldCollectible[], category: CollectibleCategory, triggerKey: string): string {
  const same = collectibles.filter((c) => c.category === category);
  const pool = same.length ? same : collectibles;
  if (!pool.length) return triggerKey;
  return pool[hash(triggerKey) % pool.length]!.id;
}
