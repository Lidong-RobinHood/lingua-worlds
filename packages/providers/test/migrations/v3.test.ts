// DATA_MODEL §5.1: lang schema v3 (ADR-0056 Journey shell) adds the stores `stamps`, `journal` and `journalVoice`.
// Fixture rows written at v2 survive the upgrade unchanged; the new stores are empty and usable through the repo.
import { describe, expect, it } from 'vitest';
import { makeStamp } from '@lw/core';
import type { JournalEntryRow } from '@lw/core';
import { DexieLangRepo, LANG_DB_VERSION, openLangDb } from '../../src';
import { freshIdb } from '../helpers';
import { migrateFrom } from './harness';

const fixtures = {
  cards: [{ profileId: 'p1', unitId: 'u1', facet: 'R', due: 5, status: 'active', updatedAt: 1 }],
  reviewLog: [{ id: 'e1', profileId: 'p1', ts: 20, unitId: 'u1', facet: 'R', kind: 'review', dayKey: '2026-12-01' }],
  mastery: [{ profileId: 'p1', unitId: 'u1', facet: 'R', track: 'unit', recalls: [], usedHeldOutIds: [], masteredAt: 5, auditPasses: 0, auditFails: 0, updatedAt: 20 }],
  audits: [{ id: 'p1:2026-W48:u1:R', profileId: 'p1', weekKey: '2026-W48', unitId: 'u1', facet: 'R', status: 'scheduled', scheduledAt: 10 }],
  writings: [{ id: 'w1', profileId: 'p1', ts: 3, text: 'hola' }],
  recordings: [{ id: 'r1', profileId: 'p1', ts: 4, cacheKey: 'user-rec/r1', durMs: 900, kind: 'speak' }],
};

describe('migration lang v2 → v3', () => {
  it('keeps every existing row and adds empty journey stores that the repo can use', async () => {
    expect(LANG_DB_VERSION).toBeGreaterThanOrEqual(3);
    const deps = freshIdb();
    const db = await migrateFrom((v) => openLangDb('xx', deps, v), 2, fixtures);
    expect(db.verno).toBe(LANG_DB_VERSION);
    for (const [t, rows] of Object.entries(fixtures)) expect(await db.table(t).toArray(), t).toEqual(rows);
    // the v2 index still answers
    expect((await db.table('audits').where('[profileId+status]').equals(['p1', 'scheduled']).toArray()).length).toBe(1);
    for (const t of ['stamps', 'journal', 'journalVoice']) expect(await db.table(t).count(), t).toBe(0);

    const repo = new DexieLangRepo('xx', db);
    const stamp = makeStamp({ profileId: 'p1', placeId: 'xx.place.a', sessionId: 's1', ts: 100, dayKey: '2026-12-07' });
    const entry: JournalEntryRow = { id: 'journal:p1:s1', profileId: 'p1', placeId: 'xx.place.a', sessionId: 's1', ts: 100, dayKey: '2026-12-07', line: 'Hoy compro naranjas.', lineFormat: 'typed', minutes: 2, recalled: 3, fresh: 1 };
    expect(await repo.recordVisit(stamp, entry)).toEqual({ added: true });
    expect(await repo.listStamps('p1')).toEqual([stamp]);
    expect(await repo.listJournal('p1')).toEqual([entry]);
    expect((await repo.listMastery('p1')).length).toBe(1);
    db.close();
  });

  it('opening the upgraded database again changes nothing (idempotent)', async () => {
    const deps = freshIdb();
    const first = await migrateFrom((v) => openLangDb('xx', deps, v), 2, fixtures);
    first.close();
    const again = openLangDb('xx', deps);
    await again.open();
    expect(again.verno).toBe(LANG_DB_VERSION);
    expect(await again.table('cards').toArray()).toEqual(fixtures.cards);
    again.close();
  });
});
