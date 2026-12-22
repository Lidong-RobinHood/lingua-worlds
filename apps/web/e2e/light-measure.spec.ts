// ADR-0097 measurement (manual, never in CI): storage, IndexedDB rows/bytes (content vs private), JS heap and network
// transfer after a fresh start plus one lesson, per language. Run: LIGHT_MEASURE=/path/out.json E2E_PORT=4750 playwright test light-measure
import { writeFileSync, existsSync, readFileSync } from 'node:fs';
import { test, type Page } from '@playwright/test';
import { onboard, runSession, startSession } from './helpers';

const OUT = process.env.LIGHT_MEASURE;

interface Snap {
  estimate: { usage: number; quota: number; caches?: number; indexedDB?: number };
  caches: Record<string, { entries: number; bytes: number }>;
  idb: Record<string, Record<string, { rows: number; bytes: number }>>;
}

async function snapshot(page: Page): Promise<Snap> {
  return page.evaluate(async () => {
    const est = await navigator.storage.estimate();
    const details = (est as unknown as { usageDetails?: { caches?: number; indexedDB?: number } }).usageDetails ?? {};
    const caches_: Snap['caches'] = {};
    for (const name of await caches.keys()) {
      const c = await caches.open(name);
      let bytes = 0;
      const reqs = await c.keys();
      for (const r of reqs) bytes += (await (await c.match(r))!.clone().blob()).size;
      caches_[name] = { entries: reqs.length, bytes };
    }
    const idb: Snap['idb'] = {};
    const dbs = (await indexedDB.databases()).map((d) => d.name!).filter((n) => n.startsWith('lingua-worlds:'));
    for (const name of dbs) {
      const db = await new Promise<IDBDatabase>((res, rej) => {
        const q = indexedDB.open(name);
        q.onsuccess = () => res(q.result);
        q.onerror = () => rej(q.error);
      });
      idb[name] = {};
      for (const store of Array.from(db.objectStoreNames)) {
        const all = await new Promise<unknown[]>((res, rej) => {
          const q = db.transaction(store, 'readonly').objectStore(store).getAll();
          q.onsuccess = () => res(q.result);
          q.onerror = () => rej(q.error);
        });
        let bytes = 0;
        for (const row of all) bytes += JSON.stringify(row, (_k, v) => (v instanceof ArrayBuffer ? 'x'.repeat(v.byteLength) : v))?.length ?? 0;
        idb[name]![store] = { rows: all.length, bytes };
      }
      db.close();
    }
    return { estimate: { usage: est.usage ?? 0, quota: est.quota ?? 0, ...(details.caches !== undefined ? { caches: details.caches } : {}), ...(details.indexedDB !== undefined ? { indexedDB: details.indexedDB } : {}) }, caches: caches_, idb };
  });
}

for (const [lang, level] of [['es', 'beginner'], ['fr', 'beginner'], ['ja', 'beginner']] as const) {
  test(`measure ${lang}`, async ({ page, context }) => {
    test.skip(!OUT, 'manual measurement');
    test.setTimeout(240_000);
    let transfer = 0;
    const byKind: Record<string, number> = {};
    context.on('requestfinished', async (r) => {
      try {
        const s = (await r.sizes()).responseBodySize + (await r.sizes()).responseHeadersSize;
        transfer += s;
        const k = /\.m4a/.test(r.url()) ? 'clips' : /contexts-|\/contexts\//.test(r.url()) ? 'sentences' : /\.js/.test(r.url()) ? 'js' : 'other';
        byKind[k] = (byKind[k] ?? 0) + s;
      } catch {
        /* request without sizes */
      }
    });
    // a returning visitor: the service worker already controls the page (runtime caches fill like on a real phone)
    await page.goto('./');
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
    await page.waitForTimeout(3000);
    await page.reload();
    await onboard(page, { packs: [{ id: lang, role: 'study', level }] });
    await page.waitForTimeout(4000); // precache of the service worker settles
    const afterStart = await snapshot(page);
    const transferStart = transfer;
    await startSession(page, 5);
    // one lesson, at most 60 s (JA beginner steps differ per card type: the numbers do not depend on finishing)
    await Promise.race([runSession(page, lang).catch(() => undefined), new Promise((r) => setTimeout(r, 60_000))]);
    await page.waitForTimeout(6000); // the next lesson is prepared quietly a few seconds after start
    const cdp = await context.newCDPSession(page);
    await cdp.send('Performance.enable');
    await cdp.send('HeapProfiler.collectGarbage');
    const m = (await cdp.send('Performance.getMetrics')).metrics;
    const heap = m.find((x) => x.name === 'JSHeapUsedSize')!.value;
    const afterLesson = await snapshot(page);
    // "How do I say…?" (ADR-0093): open it, wait for the index, then close it again
    const t0 = Date.now();
    const net0 = transfer;
    await page.evaluate(() => (location.hash = '#/phrase'));
    await page.getByTestId('find-go').waitFor();
    await page.getByTestId('find-input').fill('where is the station');
    await page.waitForFunction(() => !document.querySelector('[data-testid=find-preparing]'), undefined, { timeout: 60_000 });
    const phraseMs = Date.now() - t0;
    await cdp.send('HeapProfiler.collectGarbage');
    const phraseHeap = (await cdp.send('Performance.getMetrics')).metrics.find((x) => x.name === 'JSHeapUsedSize')!.value;
    const phraseTransfer = transfer - net0;
    await page.evaluate(() => (location.hash = '#/'));
    await page.waitForTimeout(1500);
    await cdp.send('HeapProfiler.collectGarbage');
    const afterPhraseHeap = (await cdp.send('Performance.getMetrics')).metrics.find((x) => x.name === 'JSHeapUsedSize')!.value;
    // ADR-0097: a Revise round (the full unit index picks, the pieces it needs are fetched in one batch)
    await page.evaluate((l) => (location.hash = `#/revise/${l}`), lang);
    await page.locator('[data-testid="revise-card"], [data-testid="revise-nothing"], [data-testid="needs-internet"]').first().waitFor({ timeout: 60_000 });
    const afterRevise = await snapshot(page);
    const row = { lang, afterRevise, afterStart, afterLesson, heapBytes: heap, transferStart, transferTotal: transfer, byKind, phrase: { ms: phraseMs, heapOpen: phraseHeap, heapClosed: afterPhraseHeap, transfer: phraseTransfer } };
    const all = existsSync(OUT!) ? (JSON.parse(readFileSync(OUT!, 'utf8')) as unknown[]) : [];
    writeFileSync(OUT!, JSON.stringify([...all.filter((x) => (x as { lang: string }).lang !== lang), row], null, 1));
  });
}
