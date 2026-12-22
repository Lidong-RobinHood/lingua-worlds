import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import pkg from './package.json' with { type: 'json' };
import { packClipsPlugin } from './build/packClips';
import { packPortraitsPlugin } from './build/packPortraits';
import { speechModelPlugin } from './build/speechModel';

// Base path from env (ARCHITECTURE §9 rule 2; ADR-0035): CI sets VITE_BASE=/lingua-worlds/.
const base = process.env.VITE_BASE ?? './';

// ADR-0103: chunk names that are cached on first use, not precached (see the comment in `workbox` below)
const AI_CHUNKS = 'aiCompose|aiRuntime|speechFacade|speechAdapters|AiSettings|LocalModels|models|models\\.de|models\\.zh|localllm|worker';
const AI_CHUNKS_GLOB = `**/assets/{${AI_CHUNKS.replace(/\\/g, '').replace(/\|/g, ',')}}-*.{js,css}`;

export default defineConfig({
  base,
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  plugins: [
    react(),
    packClipsPlugin(fileURLToPath(new URL('../../packages/packs', import.meta.url))),
    packPortraitsPlugin(fileURLToPath(new URL('../../packages/packs', import.meta.url))),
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
        // A pack's sentence file is large (es words 1–4,000: 18 MB). It is not precached (every learner would download
        // every pack): it is fetched when its pack installs, stored in the pack DB (works offline from there) and kept
        // in a runtime cache. Pack content is outside the install budget (check:bundle).
        // ADR-0095: the language-model worker (transformers.js, ~0.5 MB) is loaded only when a downloaded model is used; it is
        // never precached (the app does not rely on the service worker for it).
        // ADR-0093/0098: the built-in partner's chunks (screens, engine, strings) and a pack's dialogues and chat data stay out of the install precache
        // (budget); the Talk list fetches them when it opens, so they are cached for offline use from then on.
        globIgnores: ['**/assets/contexts-*.js', '**/assets/dialogues-*.js', '**/assets/chat-*.js', '**/assets/llmWorker-*.js', '**/assets/{Partner,PartnerList,Chat,Call,HowDoISay,useTPartner,tutor,tutor.de,tutor.zh,partner,call,portrait,live,useChatTalk}-*.{js,css}', '**/assets/portrait-*.js', '**/portraits/**', AI_CHUNKS_GLOB],
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        // Seed clips (~40 MB) are not precached; each is cached on first play so it works offline afterwards.
        runtimeCaching: [
          { urlPattern: /\/assets\/contexts-[^/]+\.js$/, handler: 'CacheFirst', options: { cacheName: 'lingua-worlds-pack-content', expiration: { maxEntries: 12 } } },
          { urlPattern: /\/assets\/(?:dialogues|chat|portrait)-[^/]+\.js$/, handler: 'CacheFirst', options: { cacheName: 'lingua-worlds-pack-content', expiration: { maxEntries: 12 } } },
          { urlPattern: /\/assets\/(?:Partner|PartnerList|Chat|Call|HowDoISay|useTPartner|useChatTalk|tutor|tutor\.de|tutor\.zh|partner|call|live)-[^/]+\.(?:js|css)$/, handler: 'CacheFirst', options: { cacheName: 'lingua-worlds-partner', expiration: { maxEntries: 20 } } },
          { urlPattern: new RegExp(`/assets/(?:${AI_CHUNKS})-[^/]+\\.(?:js|css)$`), handler: 'CacheFirst', options: { cacheName: 'lingua-worlds-ai', expiration: { maxEntries: 30 } } },
          // ADR-0104: the guide's call pictures (a few hundred KB per guide) are kept after the first call, oldest dropped first
          { urlPattern: /\/portraits\/[^/]+\/[^/]+\.webp$/, handler: 'CacheFirst', options: { cacheName: 'lingua-worlds-portraits', expiration: { maxEntries: 16 } } },
          { urlPattern: /\.m4a$/, handler: 'CacheFirst', options: { cacheName: 'lingua-worlds-clips', expiration: { maxEntries: 3000 } } },
        ],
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
