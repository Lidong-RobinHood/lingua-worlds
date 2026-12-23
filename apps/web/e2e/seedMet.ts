// Test-only: the learner has "met" units (an active entry card each) with a memory that has faded (ADR-0064, ADR-0096).
import { expect, type Page } from '@playwright/test';
import { dump } from './helpers';

const DAY = 86_400_000;
export type SeedUnit = { id: string; kind: string; difficulty: number; clusterId?: string };

export async function putRows(page: Page, db: string, store: string, rows: unknown[]): Promise<void> {
  await page.evaluate(
    ([dbName, storeName, data]) =>
      new Promise<void>((res, rej) => {
        const req = indexedDB.open(dbName as string);
        req.onerror = () => rej(req.error);
        req.onsuccess = () => {
          const d = req.result;
          const tx = d.transaction(storeName as string, 'readwrite');
          for (const r of data as unknown[]) tx.objectStore(storeName as string).put(r);
          tx.oncomplete = () => (d.close(), res());
          tx.onerror = () => rej(tx.error);
        };
      }),
    [db, store, rows] as const,
  );
}

/** Marks `count` units met (a mix of grammar and words), last seen `agoDays` days ago with a low stability: weak. */
export async function seedMet(page: Page, lang: string, o: { count?: number; agoDays?: number; stability?: number; lapses?: number } = {}): Promise<SeedUnit[]> {
  const db = `lingua-worlds:lang-${lang}`;
  const profileId = ((await dump(page, 'lingua-worlds:core', 'profiles')) as { id: string }[])[0]!.id;
  await expect.poll(async () => (await dump(page, db, 'c_units')).length, { timeout: 15_000 }).toBeGreaterThan(0);
  const all = (await dump(page, db, 'c_units')) as SeedUnit[];
  const contexts = (await dump(page, db, 'c_contexts')) as { unitIds: string[]; heldOut: boolean; heldOutFor?: string[] }[];
  const ok = new Set(contexts.filter((c) => !c.heldOut && !c.heldOutFor?.length).map((c) => c.unitIds[0]));
  const usable = all.filter((u) => ok.has(u.id) && (u.kind === 'grammar' || u.kind === 'lexeme'));
  const gram = usable.filter((u) => u.kind === 'grammar');
  const words = usable.filter((u) => u.kind === 'lexeme');
  const n = o.count ?? 8;
  const picked: SeedUnit[] = [];
  for (let k = 0; picked.length < n && (k < gram.length || k < words.length); k++) {
    if (words[k]) picked.push(words[k]!);
    if (picked.length < n && gram[k]) picked.push(gram[k]!);
  }
  const now = Date.now();
  const ago = (o.agoDays ?? 12) * DAY;
  const card = (u: SeedUnit) => ({ profileId, unitId: u.id, facet: u.kind === 'grammar' ? 'W' : 'R', status: 'active', state: 2, due: now - DAY, stability: o.stability ?? 4, difficulty: 5, elapsedDays: 1, scheduledDays: 4, reps: 2, lapses: o.lapses ?? 0, learningSteps: 0, lastReview: now - ago, introducedAt: now - ago - DAY, schedulerVersion: 'e2e', paramsGroup: 'default', lapseRescueOffered: 0, updatedAt: now });
  await putRows(page, db, 'cards', picked.map(card));
  return picked;
}

/**
 * Test-only (ADR-0101): `count` easiest words learned for the Library shelf: each has a review event (so its status is
 * "learning") and every third has a second one 8 days earlier (so it is "mastered"), plus the card.
 */
export async function seedLearned(page: Page, lang: string, count: number): Promise<string[]> {
  const db = `lingua-worlds:lang-${lang}`;
  const profileId = ((await dump(page, 'lingua-worlds:core', 'profiles')) as { id: string }[])[0]!.id;
  await expect.poll(async () => (await dump(page, db, 'c_units')).length, { timeout: 15_000 }).toBeGreaterThan(0);
  const units = ((await dump(page, db, 'c_units')) as SeedUnit[]).filter((u) => u.kind === 'lexeme').sort((a, b) => a.difficulty - b.difficulty).slice(0, count);
  const now = Date.now();
  const day = (ts: number) => new Date(ts).toISOString().slice(0, 10);
  const events = units.flatMap((u, k) =>
    (k % 3 === 0 ? [now - 20 * DAY, now - 12 * DAY] : [now - 12 * DAY]).map((ts, j) => ({ id: `seed-${u.id}-${j}`, profileId, lang, ts, dayKey: day(ts), deviceId: 'seed', kind: 'review', unitId: u.id, facet: 'R', taskType: 'seed-cloze', mode: 'strict', correct: true, confidence: 'sure', evidenceWeight: 1, masteryEligible: true, rating: 3, schedulerVersion: 'seed', contextId: `${u.id}#${j + 1}` })),
  );
  const card = (u: SeedUnit) => ({ profileId, unitId: u.id, facet: 'R', status: 'active', state: 2, due: now - 8 * DAY, stability: 4, difficulty: 5, elapsedDays: 12, scheduledDays: 4, reps: 2, lapses: 0, learningSteps: 0, lastReview: now - 12 * DAY, introducedAt: now - 20 * DAY, schedulerVersion: 'seed', paramsGroup: 'default', lapseRescueOffered: 0, updatedAt: now });
  await putRows(page, db, 'reviewLog', events);
  await putRows(page, db, 'cards', units.map(card));
  return units.map((u) => u.id);
}
