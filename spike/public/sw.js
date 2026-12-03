/* M0 spike service worker (hand-written, throwaway).
 * Scope: the spike folder only (/lingua-worlds/spike/). Shared origin (ADR-0035): every cache name
 * starts with `lingua-worlds:spike:` and only those caches are ever deleted. */
const SHELL = 'lingua-worlds:spike:shell-v1';
const EPISODE = 'lingua-worlds:spike:episode';
const PREFIX = 'lingua-worlds:spike:';
const STATIC = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './audio/manifest.json'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(SHELL);
      await cache.addAll(STATIC);
      // Also cache the hashed JS/CSS referenced by index.html.
      const html = await (await fetch('./index.html', { cache: 'no-store' })).text();
      const assets = [...html.matchAll(/(?:src|href)="([^"]*assets\/[^"]+)"/g)].map((m) => m[1]);
      await cache.addAll(assets);
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith(PREFIX) && key !== SHELL && key !== EPISODE) await caches.delete(key);
      }
      await self.clients.claim();
    })(),
  );
});

/** Safari's media stack sends Range requests and needs 206 answers. */
async function rangeResponse(request, response) {
  const range = request.headers.get('range');
  if (!range) return response;
  const blob = await response.blob();
  const m = /bytes=(\d*)-(\d*)/.exec(range);
  const start = m && m[1] ? Number(m[1]) : 0;
  const end = m && m[2] ? Math.min(Number(m[2]), blob.size - 1) : blob.size - 1;
  return new Response(blob.slice(start, end + 1), {
    status: 206,
    statusText: 'Partial Content',
    headers: {
      'Content-Type': response.headers.get('Content-Type') || 'audio/mpeg',
      'Content-Range': `bytes ${start}-${end}/${blob.size}`,
      'Content-Length': String(end - start + 1),
      'Accept-Ranges': 'bytes',
    },
  });
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // never touch third-party requests

  if (url.pathname.includes('/audio/') && !url.pathname.endsWith('manifest.json')) {
    // Prepared episode files come from the episode cache; others go to the network untouched.
    event.respondWith(
      (async () => {
        const hit = await (await caches.open(EPISODE)).match(req.url);
        return hit ? rangeResponse(req, hit) : fetch(req);
      })(),
    );
    return;
  }

  if (req.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          const res = await fetch(req);
          (await caches.open(SHELL)).put('./index.html', res.clone());
          return res;
        } catch {
          return (await caches.match('./index.html')) || Response.error();
        }
      })(),
    );
    return;
  }

  event.respondWith(
    (async () => {
      const hit = await caches.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) (await caches.open(SHELL)).put(req, res.clone());
      return res;
    })(),
  );
});
