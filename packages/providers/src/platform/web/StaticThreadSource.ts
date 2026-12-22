// ADR-0102: the conversation threads, read from the app's own static files `<base><lang>/index.json` and `<base><lang>/<file>`
// (same origin, like the clips and the course pieces; ADR-0046: not a third-party call, no request-log entry). Nothing is stored
// here; the engine's library keeps a few files in memory, the service worker's small runtime cache keeps the last ones.
// A failed read is "no threads": the built-in small talk goes on without them.
import type { RawThreadFile, ThreadIndex, ThreadSource } from '@lw/core/tutor';

export function staticThreadSource(base: string, fetchJson: (url: string) => Promise<unknown> = defaultFetchJson): ThreadSource {
  return {
    index: async (lang) => {
      try {
        const v = (await fetchJson(`${base}${lang}/index.json`)) as ThreadIndex | undefined;
        return v && v.version === 1 && Array.isArray(v.threads) ? v : undefined;
      } catch {
        return undefined;
      }
    },
    file: async (lang, file) => {
      try {
        const v = (await fetchJson(`${base}${lang}/${file}`)) as RawThreadFile | undefined;
        return v && v.version === 1 ? v : undefined;
      } catch {
        return undefined;
      }
    },
  };
}
async function defaultFetchJson(url: string): Promise<unknown> {
  const r = await fetch(url);
  if (!r.ok) return undefined;
  return r.json();
}
