import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import pkg from './package.json' with { type: 'json' };
import { packClipsPlugin } from './build/packClips';
import { packThreadsPlugin } from './build/packThreads';
import { packPortraitsPlugin } from './build/packPortraits';
import { speechModelPlugin } from './build/speechModel';
import { packChunksPlugin } from './build/packChunks';
import { hostedVersions, packContentPlugin } from './build/packContent';
import { LIGHT, LIGHT_CACHES } from '../../packages/core/src/config/lightCache';

// Base path from env (ARCHITECTURE §9 rule 2; ADR-0035): CI sets VITE_BASE=/lingua-worlds/.
const base = process.env.VITE_BASE ?? './';
const packsDir = fileURLToPath(new URL('../../packages/packs', import.meta.url));

// ADR-0097: filled by packChunksPlugin while the bundle is generated, read when the service worker is written
// ADR-0103: chunk names that are cached on first use, not precached (AI, speech models, local models)
const AI_CHUNKS = 'aiCompose|aiRuntime|speechFacade|speechAdapters|AiSettings|LocalModels|models|models\\.de|models\\.zh|localllm|worker';
const AI_CHUNKS_GLOB = `**/assets/{${AI_CHUNKS.replace(/\\/g, '').replace(/\|/g, ',')}}-*.{js,css}`;
const packChunkIgnores: string[] = [
  AI_CHUNKS_GLOB,
  'content/**',
  'clips/*/index.json',
  // ADR-0095: the language-model worker is loaded only when a downloaded model is used; ADR-0093/0098: the partner's chunks
  '**/chat/**', // ADR-0102: the conversation threads are hosted files fetched when a topic comes near
  '**/assets/llmWorker-*.js',
  '**/assets/{Partner,PartnerList,Call,HowDoISay,useTPartner,useChatTalk,tutor,tutor.de,tutor.zh,partner,call,live,safety}-*.{js,css}', // safety: the shared word lists of the free chat
  '**/assets/portrait-*.js', // ADR-0104: the call's picture list and the pictures themselves are fetched when a call opens
  '**/portraits/**',
  '**/pictures/**', // ADR-0106: place posters, fetched when a place is shown
]; // the same array object is handed to Workbox: packChunksPlugin adds the language chunks to it later
const runtimeRules: { urlPattern: RegExp; handler: 'CacheFirst' | 'StaleWhileRevalidate' | 'NetworkFirst'; options: { networkTimeoutSeconds?: number; cacheName: string; expiration: { maxEntries: number; maxAgeSeconds?: number } } }[] = [
  // Pre-rendered recordings: a small cache (enough to finish a started lesson and replay recent sentences), oldest dropped first
  // The list of a language's recordings (which exist): fetched with the language's content, then kept and refreshed quietly
  { urlPattern: /\/clips\/[^/]+\/index\.json$/, handler: 'StaleWhileRevalidate', options: { cacheName: LIGHT_CACHES.clipLists, expiration: { maxEntries: 8 } } },
  { urlPattern: /\/assets\/(?:Partner|PartnerList|Call|HowDoISay|useTPartner|useChatTalk|tutor|tutor\.de|tutor\.zh|partner|call|live|safety)-[^/]+\.(?:js|css)$/, handler: 'CacheFirst', options: { cacheName: 'lingua-worlds-partner', expiration: { maxEntries: 26 } } },
  // ADR-0102: the conversation threads (index: network first so a new version arrives; topic files carry a content hash in their name)
  { urlPattern: /\/chat\/[^/]+\/index\.json$/, handler: 'NetworkFirst', options: { cacheName: 'lingua-worlds-threads', networkTimeoutSeconds: 3, expiration: { maxEntries: 4 } } },
  { urlPattern: /\/chat\/[^/]+\/[^/]+\.[0-9a-f]{10}\.json$/, handler: 'CacheFirst', options: { cacheName: 'lingua-worlds-threads', expiration: { maxEntries: 12 } } },
  { urlPattern: new RegExp(`/assets/(?:${AI_CHUNKS})-[^/]+\\.(?:js|css)$`), handler: 'CacheFirst', options: { cacheName: 'lingua-worlds-ai', expiration: { maxEntries: 30 } } },
  // ADR-0104: the guide's call pictures (a few hundred KB per guide), kept after the first call, oldest dropped first
  { urlPattern: /\/assets\/portrait-[^/]+\.js$/, handler: 'CacheFirst', options: { cacheName: 'lingua-worlds-portraits', expiration: { maxEntries: 16 } } },
  { urlPattern: /\/portraits\/[^/]+\/[^/]+\.webp$/, handler: 'CacheFirst', options: { cacheName: 'lingua-worlds-portraits', expiration: { maxEntries: 16 } } },
  // ADR-0106: the posters of the places seen last (about 85 KB each)
  { urlPattern: /\/pictures\/[^/]+\/[^/]+\.webp$/, handler: 'CacheFirst', options: { cacheName: 'lingua-worlds-pictures', expiration: { maxEntries: 10 } } },
  { urlPattern: /\.m4a$/, handler: 'CacheFirst', options: { cacheName: LIGHT_CACHES.clips, expiration: { maxEntries: LIGHT.clipMaxEntries, maxAgeSeconds: LIGHT.clipMaxAgeDays * 86400 } } },
];
export default defineConfig({
  base,
  define: { __APP_VERSION__: JSON.stringify(pkg.version), __HOSTED_CONTENT__: JSON.stringify(hostedVersions(packsDir)) }, // ADR-0097
  plugins: [
    react(),
    packChunksPlugin(packChunkIgnores, runtimeRules),
    packContentPlugin(packsDir),
    packClipsPlugin(packsDir),
    packThreadsPlugin(packsDir), // ADR-0102
    packPortraitsPlugin(packsDir), // ADR-0104
    speechModelPlugin(fileURLToPath(new URL('../../packs-dist/speech', import.meta.url))),
    VitePWA({
      registerType: 'prompt', // never reload mid-session (CLAUDE.md known traps)
      injectRegister: false, // registration happens in providers (no browser API in the app)
      includeAssets: ['icons/*.png'],
      manifest: {
        name: 'Lingua Worlds',
        short_name: 'Lingua Worlds',
        description: 'Offline-first language learning.',
        id: './',
        start_url: './#/',
        scope: './',
        display: 'standalone',
        background_color: '#fbf7ef',
        theme_color: '#264653',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        cacheId: 'lingua-worlds', // shared origin: every cache name carries the app prefix (PRIVACY §3.4)
        globPatterns: ['**/*.{js,css,html,png,svg,webmanifest,json}'],
        navigateFallback: 'index.html',
        // The spike and the packs folder are separate sites under the same origin.
        navigateFallbackDenylist: [/\/spike\//, /\/packs\//],
        cleanupOutdatedCaches: true,
        // ADR-0097: a language's code chunks are cached after first use (packChunksPlugin), not precached; its sentences are
        // hosted in pieces and kept in IndexedDB only (never cached a second time here); recordings: small cache below.
        // ADR-0095: the language-model worker (transformers.js, ~0.5 MB) is loaded only when a downloaded model is used; never precached.
        // ADR-0093/0098: the partner's chunks (screens, engine, strings) stay out of the install precache (budget); the Talk list
        // fetches them when it opens, so they are cached (small cache) for offline use from then on.
        globIgnores: packChunkIgnores, // (the very array packChunksPlugin fills, so no spread)
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        runtimeCaching: runtimeRules,
      },
    }),
  ],
  // manifest: lets tools/scripts/check-bundle.mjs tell initial, route and pack chunks apart (UI_SPEC §10)
  // ADR-0055: the on-device recogniser runs in a module worker (its own chunk, loaded on first use)
  worker: { format: 'es' },
  build: {
    target: 'es2020',
    sourcemap: false,
    manifest: true,
    // the speech adapters get their own name so that their chunk is told apart from the speaking strings (`speech-*`)
    rollupOptions: { output: { chunkFileNames: (c) => (c.name === 'speech' && /providers\/src\/speech/.test(c.facadeModuleId ?? '') ? 'assets/speechAdapters-[hash].js' : 'assets/[name]-[hash].js') } },
  },
});
