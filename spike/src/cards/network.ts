import { autoRow, button, card, el, errText, manualRow } from '../ui';

const ENDPOINTS: [string, string][] = [
  ['mistral', 'https://api.mistral.ai/v1/models'],
  ['groq', 'https://api.groq.com/openai/v1/models'],
];

export function networkCard(): void {
  const body = card(
    'network',
    '8 · CORS to Mistral & Groq, offline',
    'Only when you tap: one request to each AI provider with no key and no data. The Authorization header forces a CORS preflight. "Allowed" means the browser let the page read the answer (a 401 "no key" answer is fine). Nothing is sent automatically.',
  );
  for (const [id, url] of ENDPOINTS) {
    const row = autoRow(body, `cors.${id}`, `CORS ${id} (${new URL(url).host})`);
    const run = async (): Promise<void> => {
      const t0 = performance.now();
      try {
        const res = await fetch(url, {
          method: 'GET',
          headers: { Authorization: 'Bearer spike-no-key' },
          credentials: 'omit',
          cache: 'no-store',
          referrerPolicy: 'no-referrer',
        });
        row('pass', `allowed: HTTP ${res.status} in ${Math.round(performance.now() - t0)} ms`);
      } catch (e) {
        row(navigator.onLine ? 'fail' : 'info', `${navigator.onLine ? 'blocked or network error' : 'offline'}: ${errText(e)}`);
      }
    };
    body.append(el('div', { class: 'btns' }, button(`Test ${id}`, run)));
  }

  const online = el('p', { class: 'hint' });
  const paint = (): void => {
    const sw = navigator.serviceWorker?.controller ? 'service worker active' : 'no service worker control yet (reload once)';
    online.textContent = `Network: ${navigator.onLine ? 'online' : 'offline'} · ${sw}`;
  };
  paint();
  window.addEventListener('online', paint);
  window.addEventListener('offline', paint);
  navigator.serviceWorker?.addEventListener('controllerchange', paint);
  body.append(online);
  manualRow(
    body,
    'offline.airplane',
    'Works offline in airplane mode',
    'Open the page once online, close it, switch on airplane mode, reopen. Pass if the page loads; also try a prepared episode (card 3).',
  );
}
