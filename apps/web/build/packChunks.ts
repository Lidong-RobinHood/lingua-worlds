// ADR-0097: a language's own code chunks (units, word list, glossary, tokens, floor scenes, dialogues…) are not part of
// the install any more: only the chunks of the languages a learner really opens are downloaded, then kept (CacheFirst,
// small limits). The whole-pack sentence chunk is not cached at all: its sentences are hosted in pieces (packContent.ts).
// Chunks are found while the bundle is generated (content-hashed names), before the service worker is written.
import type { Plugin } from 'vite';
import { LIGHT, LIGHT_CACHES } from '../../../packages/core/src/config/lightCache';

const PACK_CONTENT = /\/packages\/packs\/[^/]+\/content\//;

interface RuntimeRule {
  urlPattern: RegExp;
  handler: 'CacheFirst' | 'StaleWhileRevalidate' | 'NetworkFirst';
  options: { networkTimeoutSeconds?: number; cacheName: string; expiration: { maxEntries: number; maxAgeSeconds?: number } };
}

/** `ignores` and `rules` are the arrays inside the Workbox options; this plugin fills them before VitePWA reads them. */
export function packChunksPlugin(ignores: string[], rules: RuntimeRule[]): Plugin {
  return {
    name: 'lw-pack-chunks',
    apply: 'build',
    generateBundle(_o, bundle) {
      const names: string[] = [];
      for (const [file, c] of Object.entries(bundle)) {
        if (c.type !== 'chunk' || !c.isDynamicEntry || !c.facadeModuleId || !PACK_CONTENT.test(c.facadeModuleId)) continue;
        ignores.push(file);
        if (!/^assets\/contexts-/.test(file)) names.push(file.replace(/^assets\//, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      }
      if (names.length)
        rules.push({
          urlPattern: new RegExp(`/assets/(?:${names.join('|')})$`),
          handler: 'CacheFirst',
          options: { cacheName: LIGHT_CACHES.packCode, expiration: { maxEntries: LIGHT.packCodeMaxEntries, maxAgeSeconds: LIGHT.packCodeMaxAgeDays * 86400 } },
        });
    },
  };
}
