import { displayMode } from '../store';
import { autoRow, button, card, el, errText, manualRow } from '../ui';

const DB_NAME = 'lingua-worlds:spike';

interface Boot {
  count: number;
  firstAt: string;
  lastAt: string;
  lastMode: string;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore('kv');
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbGet<T>(key: string): Promise<T | undefined> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const req = db.transaction('kv').objectStore('kv').get(key);
    req.onsuccess = () => resolve(req.result as T | undefined);
    req.onerror = () => reject(req.error);
  });
}

async function idbPut(key: string, value: unknown): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('kv', 'readwrite');
    tx.objectStore('kv').put(value, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

function mb(n: number | undefined): string {
  return n === undefined ? '?' : `${(n / 1024 / 1024).toFixed(1)} MB`;
}

export function storageCard(): void {
  const body = card(
    'storage',
    '2 · Storage, IndexedDB, export/import',
    'Checks whether the phone keeps the app data, and whether data written today is still there after closing the app completely (swipe it away) and reopening it.',
  );

  const persisted = autoRow(body, 'storage.persist', 'navigator.storage.persist()');
  const estimate = autoRow(body, 'storage.estimate', 'Storage estimate');
  const idb = autoRow(body, 'storage.idb-restart', 'IndexedDB value survives restart');

  const runPersist = async (): Promise<void> => {
    try {
      if (!navigator.storage?.persist) return persisted('fail', 'API missing');
      const already = await navigator.storage.persisted();
      const granted = already || (await navigator.storage.persist());
      persisted(granted ? 'pass' : 'fail', `persisted=${granted} (was ${already})`);
    } catch (e) {
      persisted('fail', errText(e));
    }
  };
  const runEstimate = async (): Promise<void> => {
    try {
      const est = await navigator.storage.estimate();
      estimate('info', `usage ${mb(est.usage)} of quota ${mb(est.quota)}`);
    } catch (e) {
      estimate('fail', errText(e));
    }
  };
  body.append(el('div', { class: 'btns' }, button('Request persist()', runPersist), button('Show estimate', runEstimate)));

  const bootView = el('p', { class: 'hint' });
  body.append(bootView);
  void (async () => {
    try {
      const prev = await idbGet<Boot>('boot');
      const now = new Date().toISOString();
      const next: Boot = {
        count: (prev?.count ?? 0) + 1,
        firstAt: prev?.firstAt ?? now,
        lastAt: now,
        lastMode: displayMode(),
      };
      await idbPut('boot', next);
      if (prev) {
        bootView.textContent = `This page has been opened ${next.count} times in this mode's storage. Previous open: ${prev.lastAt} (${prev.lastMode}). First: ${prev.firstAt}.`;
        idb('pass', `found count ${prev.count} written at ${prev.lastAt}`);
      } else {
        bootView.textContent = 'First open in this storage: a value was written. Close the app fully, reopen it and look here again.';
      }
    } catch (e) {
      idb('fail', errText(e));
    }
  })();

  // Export / import: proves whether installed-PWA storage is separate from the Safari tab.
  const imported = autoRow(body, 'storage.import', 'Import of a file exported elsewhere');
  const fileInput = el('input', { type: 'file', accept: 'application/json,.json', 'aria-label': 'Import file' });
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    try {
      const data = JSON.parse(await file.text()) as { marker?: string; exportedAt?: string; mode?: string };
      if (!data.marker) throw new Error('not a spike export file');
      await idbPut('imported', data);
      imported('pass', `marker ${data.marker} from ${data.mode} at ${data.exportedAt}; imported in ${displayMode()}`);
    } catch (e) {
      imported('fail', errText(e));
    }
  });
  const exportFile = (): File => {
    const payload = {
      marker: Math.random().toString(36).slice(2, 10),
      exportedAt: new Date().toISOString(),
      mode: displayMode(),
    };
    return new File([JSON.stringify(payload, null, 2)], 'lingua-worlds-spike-export.json', { type: 'application/json' });
  };
  body.append(
    el(
      'div',
      { class: 'btns' },
      button('Export (download)', () => {
        const url = URL.createObjectURL(exportFile());
        const a = el('a', { href: url, download: 'lingua-worlds-spike-export.json' });
        document.body.append(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 10_000);
      }),
      button('Export (share sheet)', async () => {
        const f = exportFile();
        try {
          await navigator.share({ files: [f], title: 'Spike export' });
        } catch (e) {
          imported('info', `share failed: ${errText(e)}`);
        }
      }),
    ),
    el('label', { class: 'file' }, 'Import: ', fileInput),
  );
  manualRow(
    body,
    'storage.separate',
    'Installed app storage is separate from Safari (iOS)',
    'Open this page in Safari and in the installed app. Pass if the "opened N times" counts differ (separate storage). Then export in Safari and import in the installed app.',
  );

  void runEstimate();
}
