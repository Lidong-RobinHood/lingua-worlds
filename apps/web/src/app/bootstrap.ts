// The only file in apps/web allowed to touch the DOM directly (ARCHITECTURE A2): builds the platform adapters,
// registers the service worker (registerType 'prompt': never reloads by itself), renders the app.
// Inside a Capacitor shell (ADR-0043) there is no service worker (the app files are local) and the native
// adapters replace their web counterparts; nothing else changes (ARCHITECTURE §9, ROADMAP M8).
import { createElement, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import { DexieRepos, FetchHttp, WebClipPlayer, WebEpisodePlayer, WebFilePort, WebRecorder, WebStoragePersistence, deleteAllData, deviceUiLanguages, localPrefs, nativePlatform, trackInputKind, trackKeyboardInset, webOnline, sha256Hex, staticClipSource, systemClock, systemRng, webHashNav, deviceRegion, WebAppearance, WebSfx, sharedVoiceGate, webPage } from '@lw/providers';
import type { ContentRemote } from '@lw/core';
import type { CacheStorageLike } from '@lw/providers/light';
import { pickUiLang } from '../i18n';
import { App } from './App';
import { compose } from './compose';
import '../ui/tokens/base.css';
import '../ui/tokens/system.css';
import '../ui/tokens/modes.css';
import '../ui/worlds/skin.css';
import '../ui/tokens/train.css';
import '../ui/tokens/play.css';
import '../ui/worlds/mascot.css';

const deviceTts = async () => (await import('@lw/providers/tts')).browserTts();
const listeners = new Set<(ready: boolean) => void>();
let ready = false;
const native = nativePlatform();
const updateSW = native
  ? async () => {}
  : registerSW({
      immediate: true,
      onNeedRefresh() {
        ready = true;
        listeners.forEach((l) => l(true));
      },
      // ADR-0075: an open app also learns about a new version (hourly, own site only, while visible and online);
      // it is only announced on the start screen, never applied by itself
      onRegisteredSW(_url, reg) {
        if (!reg) return;
        setInterval(() => {
          if (document.visibilityState === 'visible' && navigator.onLine) void reg.update().catch(() => undefined);
        }, 60 * 60 * 1000);
      },
    });

async function main() {
  const uiLang = localPrefs.get('uiLang');
  // ADR-0056: the review flag of the Journey shell is gone; a choice stored during the review is cleared
  localPrefs.remove('shell');
  if (uiLang) document.documentElement.lang = uiLang;
  // UI_SPEC §4.1: public/boot-world.js set the root attributes before first paint; the world's token CSS loads in
  // parallel with the database so the first render already has it.
  const appearance = new WebAppearance();
  // ADR-0097: hosted course sentences; the reader of those static files loads with its first use
  const light = () => import('@lw/providers/light');
  const hostedBase = `${import.meta.env.BASE_URL}content/`;
  const content: ContentRemote = {
    index: async (l, v) => (await light()).staticContentRemote(hostedBase).index(l, v),
    shard: async (l, v, n) => (await light()).staticContentRemote(hostedBase).shard(l, v, n),
    reader: async (l, v, k) => (await light()).staticContentRemote(hostedBase).reader!(l, v, k),
    search: async (l, v, g) => (await light()).staticContentRemote(hostedBase).search(l, v, g),
  };
  const repos = await DexieRepos.open(undefined, content);
  const hash = webHashNav();
  const webFiles = new WebFilePort();
  const files = native ? (await import('@lw/providers/native')).nativeAdapters({ files: webFiles }).files : webFiles;
  const services = compose({
    repos,
    clock: systemClock,
    rng: systemRng(),
    sha: sha256Hex,
    files,
    content,
    clips: new WebClipPlayer(staticClipSource(`${import.meta.env.BASE_URL}clips/`)),
    episodePlayer: new WebEpisodePlayer(),
    persistence: new WebStoragePersistence(),
    deviceUiLangs: deviceUiLanguages(),
    deviceRegion,
    deleteAll: () => deleteAllData(repos),
    reload: () => window.location.reload(),
    savePref: (k, v) => {
      localPrefs.set(k, v);
      if (k === 'uiLang') document.documentElement.lang = v;
    },
    http: new FetchHttp(repos.core),
    recorder: new WebRecorder(),
    appearance,
    sfx: new WebSfx(appearance.readPrefs().sfx === 'on', undefined, sharedVoiceGate()),
    // the device voice adapter loads with its first use (word sheet), not with the app
    tts: { listVoices: async (l) => (await deviceTts()).listVoices(l), speak: async (x, o) => (await deviceTts()).speak(x, o) },
    online: webOnline(),
    page: webPage(import.meta.env.BASE_URL),
    updateReady: {
      subscribe(cb) {
        listeners.add(cb);
        cb(ready);
        return () => listeners.delete(cb);
      },
      apply: () => void updateSW(true),
    },
  });
  // ADR-0097: an installed app drops what it no longer keeps (the old whole-sentence cache; recordings beyond their limit)
  if (!native && typeof caches !== 'undefined') void light().then((m) => m.trimLightCaches(caches as unknown as CacheStorageLike)).catch(() => undefined);
  // UI_SPEC §10: only the starting UI language's catalog is loaded before the first render
  await services.loadCatalog(uiLang ?? pickUiLang(deviceUiLanguages()));
  // PRIVACY §4: the passphrase vault locks when the app is closed or hidden away (page hide).
  window.addEventListener('pagehide', () => void services.ai.vault.lock());
  // the on-screen keyboard's height as --kb, so a lesson's answer field and buttons stay above it
  trackKeyboardInset();
  // learner check S3: touch-only devices get no keyboard hints (data-input on the root)
  trackInputKind();
  const shown = { current: hash.current() };
  const leaveGuard: { current: ((to: string) => boolean) | undefined } = { current: undefined };
  const guardLeave = (g: ((to: string) => boolean) | undefined) => {
    leaveGuard.current = g;
  };
  const toTop = () => window.scrollTo(0, 0);
  function Shell() {
    const [path, setPath] = useState(hash.current());
    useEffect(
      () =>
        hash.subscribe((to) => {
          // a running lesson asks before it is left (browser back included): restore its route, let it show the sheet
          const g = leaveGuard.current;
          if (g && to !== shown.current && !g(to)) {
            hash.go(shown.current);
            return;
          }
          shown.current = to;
          setPath(to);
        }),
      [],
    );
    useEffect(() => {
      window.scrollTo(0, 0);
    }, [path]);
    return createElement(App, { services, nav: { path, go: hash.go, guardLeave, toTop }, initialUiLang: uiLang });
  }
  const root = document.getElementById('root');
  if (root) createRoot(root).render(createElement(Shell));
}
void main();
