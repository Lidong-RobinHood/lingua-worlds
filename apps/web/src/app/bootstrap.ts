// The only file in apps/web allowed to touch the DOM directly (ARCHITECTURE A2): builds the platform adapters,
// registers the service worker (registerType 'prompt': never reloads by itself), renders the app.
import { createElement, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import { DexieRepos, WebClipPlayer, WebEpisodePlayer, WebFilePort, WebStoragePersistence, deleteAllData, deviceRegion, deviceUiLanguages, localPrefs, sha256Hex, systemClock, systemRng, webHashNav } from '@lw/providers';
import { App } from './App';
import { CLIP_URLS } from './audioUrls';
import { compose } from './compose';
import '../ui/tokens/base.css';

const listeners = new Set<(ready: boolean) => void>();
let ready = false;
const updateSW = registerSW({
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
  const services = compose({
    repos,
    clock: systemClock,
    rng: systemRng(),
    sha: sha256Hex,
    files: new WebFilePort(),
    clips: new WebClipPlayer(CLIP_URLS),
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
