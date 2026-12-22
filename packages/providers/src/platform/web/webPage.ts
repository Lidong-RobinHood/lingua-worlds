// ADR-0104: the page's own signals for screens that must pause when the app goes to the background (the call screen) and a read of the
// small device preferences. The only place that touches `document` for this; screens get it as `Services.page`.
import type { PagePort } from '@lw/core';
import { localPrefs } from './locale';

export function webPage(base: string): PagePort {
  return {
    hidden: () => document.visibilityState === 'hidden',
    subscribe(cb) {
      const on = () => cb(document.visibilityState === 'hidden');
      document.addEventListener('visibilitychange', on);
      window.addEventListener('pagehide', on);
      return () => {
        document.removeEventListener('visibilitychange', on);
        window.removeEventListener('pagehide', on);
      };
    },
    readPref: (key) => localPrefs.get(key) ?? undefined,
    assetUrl: (path) => `${base}${path}`,
  };
}
