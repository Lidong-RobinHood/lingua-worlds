// M5 e2e helpers: every provider origin is mocked with page.route (no real call ever leaves the test), the
// calls are recorded, and the stores/export can be searched for a plaintext key.
import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, type Route } from '@playwright/test';

export const PROVIDER_ORIGINS = /^https:\/\/(api\.mistral\.ai|api\.groq\.com|openrouter\.ai|generativelanguage\.googleapis\.com)\//;

export interface ProviderCall {
  url: string;
  auth: string;
  body: string;
}

/**
 * ADR-0066: recent Chromium builds expose a built-in model (`LanguageModel`, reported as downloadable). Tests see the
 * "absent" device unless they mock one, and nothing can ever start the browser's real model download.
 */
export async function hideBuiltInAi(page: Page): Promise<void> {
  await page.addInitScript(() => {
    for (const name of ['LanguageModel', 'ai']) Object.defineProperty(window, name, { value: undefined, configurable: true, writable: true });
  });
}

/**
 * Mocks every provider origin. `reply(url, body)` returns the JSON body to send back (status 200). Also hides the
 * browser's built-in model (a test that needs one mocks it after this call).
 */
export async function mockProviders(page: Page, reply: (url: string, body: string) => unknown): Promise<ProviderCall[]> {
  await hideBuiltInAi(page);
  const calls: ProviderCall[] = [];
  await page.route(PROVIDER_ORIGINS, async (route: Route) => {
    const req = route.request();
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors() });
    const body = req.postData() ?? '';
    calls.push({ url: req.url(), auth: (await req.allHeaders())['authorization'] ?? '', body });
    await route.fulfill({ status: 200, headers: { ...cors(), 'content-type': 'application/json' }, body: JSON.stringify(reply(req.url(), body)) });
  });
  return calls;
}
function cors(): Record<string, string> {
  return { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'POST, OPTIONS' };
}

/** OpenAI-compatible chat completion carrying `content`. */
export function completion(content: unknown): unknown {
  return { choices: [{ message: { content: typeof content === 'string' ? content : JSON.stringify(content) } }] };
}

export async function axe(page: Page): Promise<void> {
  // screens fade/slide in: measure contrast on the settled screen, not mid-animation (WebKit is slower to settle)
  await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => undefined)))).catch(() => undefined);
  const r = await new AxeBuilder({ page }).analyze();
  const bad = r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  // the failing nodes (selector + axe summary) go to the log, so a CI failure names the element and its colours
  for (const v of bad) for (const n of v.nodes.slice(0, 5)) console.log(`axe ${v.id} @ ${page.url()} :: ${n.target.join(' ')} :: ${n.failureSummary?.replace(/\s+/g, ' ')}`);
  expect(bad.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

/** True if `needle` occurs in any IndexedDB value (strings and binary) or in localStorage. */
export async function storesContain(page: Page, needle: string): Promise<boolean> {
  return page.evaluate(async (n) => {
    const enc = new TextEncoder().encode(n);
    const inBytes = (b: Uint8Array) => {
      outer: for (let i = 0; i + enc.length <= b.length; i++) {
        for (let j = 0; j < enc.length; j++) if (b[i + j] !== enc[j]) continue outer;
        return true;
      }
      return false;
    };
    const seen = (v: unknown): boolean => {
      if (typeof v === 'string') return v.includes(n);
      if (v instanceof ArrayBuffer) return inBytes(new Uint8Array(v));
      if (ArrayBuffer.isView(v)) return inBytes(new Uint8Array(v.buffer, v.byteOffset, v.byteLength));
      if (Array.isArray(v)) return v.some(seen);
      if (v && typeof v === 'object') return Object.values(v).some(seen);
      return false;
    };
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)!;
      if (k.includes(n) || (localStorage.getItem(k) ?? '').includes(n)) return true;
    }
    for (const info of await indexedDB.databases()) {
      const db = await new Promise<IDBDatabase>((res, rej) => {
        const r = indexedDB.open(info.name!);
        r.onsuccess = () => res(r.result);
        r.onerror = () => rej(r.error);
      });
      for (const store of Array.from(db.objectStoreNames)) {
        const rows = await new Promise<unknown[]>((res, rej) => {
          const q = db.transaction(store, 'readonly').objectStore(store).getAll();
          q.onsuccess = () => res(q.result);
          q.onerror = () => rej(q.error);
        });
        if (rows.some(seen)) {
          db.close();
          return true;
        }
      }
      db.close();
    }
    return false;
  }, needle);
}

/** Settings → AI: sets the passphrase and saves one key for the provider card `providerId`. */
export async function setupKey(page: Page, providerId: string, key: string, passphrase = 'correct horse battery'): Promise<void> {
  const title = page.getByRole('heading', { name: 'AI & speech providers', level: 1 });
  // screens are lazy (UI_SPEC §10): give a just-opened AI screen a moment to render before navigating to it
  if (!(await title.waitFor({ timeout: 5_000 }).then(() => true, () => false))) {
    await page.getByRole('button', { name: 'Settings' }).click();
    await page.getByRole('button', { name: 'Set up AI & speech' }).click();
    await title.waitFor();
  }
  const setup = page.getByTestId('passphrase-setup');
  if (await setup.isVisible()) {
    await setup.getByLabel('Passphrase', { exact: true }).fill(passphrase);
    await setup.getByLabel('Passphrase again').fill(passphrase);
    await setup.getByRole('button', { name: 'Set passphrase' }).click();
    await page.getByText('Keys unlocked.').waitFor();
  }
  const card = page.getByTestId(`provider-${providerId}`);
  await card.getByLabel(/^API key for/).fill(key);
  await card.getByRole('button', { name: 'Save key' }).click();
  await card.getByText('Key saved (encrypted).').waitFor();
}
