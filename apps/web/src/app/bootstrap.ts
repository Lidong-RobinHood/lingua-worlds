// The only file in apps/web allowed to touch the DOM directly (ARCHITECTURE A2): builds the platform adapters,
// registers the service worker (registerType 'prompt': never reloads by itself), renders the app.
// Inside a Capacitor shell (ADR-0043) there is no service worker (the app files are local) and the native
// adapters replace their web counterparts; nothing else changes (ARCHITECTURE §9, ROADMAP M8).
import { createElement, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import { DexieRepos, WebClipPlayer, WebFilePort, WebStoragePersistence, deleteAllData, deviceUiLanguages, localPrefs, nativePlatform, sha256Hex, systemClock, systemRng, webHashNav } from '@lw/providers';
import { App } from './App';
import { CLIP_URLS } from './audioUrls';
import { compose } from './compose';
import '../ui/tokens/base.css';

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
    });

async function main() {
  const uiLang = localPrefs.get('uiLang');
  if (uiLang) document.documentElement.lang = uiLang;
  document.documentElement.dataset.world = 'neutral';
  const repos = await DexieRepos.open();
  const hash = webHashNav();
  const webFiles = new WebFilePort();
  const files = native ? (await import('@lw/providers/native')).nativeAdapters({ files: webFiles }).files : webFiles;
  const services = compose({
    repos,
    clock: systemClock,
    rng: systemRng(),
    sha: sha256Hex,
    files,
    clips: new WebClipPlayer(CLIP_URLS),
    persistence: new WebStoragePersistence(),
    deviceUiLangs: deviceUiLanguages(),
    deleteAll: () => deleteAllData(repos),
    reload: () => window.location.reload(),
    savePref: (k, v) => {
      localPrefs.set(k, v);
      if (k === 'uiLang') document.documentElement.lang = v;
    },
    updateReady: {
      subscribe(cb) {
        listeners.add(cb);
        cb(ready);
        return () => listeners.delete(cb);
      },
      apply: () => void updateSW(true),
    },
  });
  function Shell() {
    const [path, setPath] = useState(hash.current());
    useEffect(() => hash.subscribe(setPath), []);
    useEffect(() => {
      window.scrollTo(0, 0);
    }, [path]);
    return createElement(App, { services, nav: { path, go: hash.go }, initialUiLang: uiLang });
  }
  const root = document.getElementById('root');
  if (root) createRoot(root).render(createElement(Shell));
}
void main();
