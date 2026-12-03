// PackStore over content shipped inside the app build (M1 seed slices). The download-and-cache PackStore
// for packs served under /packs/ follows when packs are published separately (ADR-0015).
import type { BlobLike, PackIndex, PackStore } from '@lw/core';

export interface BundledPack {
  index: PackIndex;
  /** path → lazy loader (e.g. Vite dynamic import of a JSON file). */
  files: Record<string, () => Promise<unknown>>;
}

export class BundledPackStore implements PackStore {
  constructor(private readonly packs: Record<string, BundledPack>) {}

  async manifest(lang: string): Promise<PackIndex | null> {
    return this.packs[lang]?.index ?? null;
  }
  async installShard(lang: string, shardId: string, onProgress?: (p: number) => void): Promise<void> {
    if (!(await this.isInstalled(lang, shardId))) throw new Error(`unknown shard ${lang}/${shardId}`);
    onProgress?.(1);
  }
  async isInstalled(lang: string, shardId: string): Promise<boolean> {
    return this.packs[lang]?.index.shards.some((s) => s.id === shardId) ?? false;
  }
  async getJson<T>(lang: string, path: string): Promise<T> {
    const load = this.packs[lang]?.files[path];
    if (!load) throw new Error(`not in pack: ${lang}/${path}`);
    const mod = (await load()) as { default?: unknown };
    return (mod && typeof mod === 'object' && 'default' in mod ? mod.default : mod) as T;
  }
  async getAudio(): Promise<BlobLike | null> {
    return null; // seed audio is rendered after the owner's content check (M1 task 9)
  }
}
