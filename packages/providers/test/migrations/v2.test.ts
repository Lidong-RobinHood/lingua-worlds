// DATA_MODEL §5.1: lang schema v2 (M4, ALGORITHMS §17) adds the audits index [profileId+status].
// Fixture rows written at v1 survive the upgrade unchanged and are reachable through the new index and the repo.
import { describe, expect, it } from 'vitest';
import { DexieLangRepo, LANG_DB_VERSION, openLangDb } from '../../src';
import { freshIdb } from '../helpers';
import { migrateFrom } from './harness';

const audits = [
  { id: 'p1:2026-W48:u1:R', profileId: 'p1', weekKey: '2026-W48', unitId: 'u1', facet: 'R', status: 'scheduled', scheduledAt: 10 },
  { id: 'p1:2026-W48:u2:W', profileId: 'p1', weekKey: '2026-W48', unitId: 'u2', facet: 'W', status: 'passed', eventId: 'e9', scheduledAt: 10 },
  { id: 'p2:2026-W48:u1:R', profileId: 'p2', weekKey: '2026-W48', unitId: 'u1', facet: 'R', status: 'scheduled', scheduledAt: 10 },
];
const mastery = [{ profileId: 'p1', unitId: 'u2', facet: 'W', track: 'unit', recalls: [], usedHeldOutIds: [], masteredAt: 5, lastAuditAt: 20, auditPasses: 1, auditFails: 0, updatedAt: 20 }];

describe('migration lang v1 → v2', () => {
  it('keeps audits, mastery, cards and events; the new status index answers', async () => {
    expect(LANG_DB_VERSION).toBeGreaterThanOrEqual(2);
    const deps = freshIdb();
    const fixtures = {
      audits,
      mastery,
      cards: [{ profileId: 'p1', unitId: 'u1', facet: 'R', due: 5, status: 'active', updatedAt: 1 }],
      reviewLog: [{ id: 'e9', profileId: 'p1', ts: 20, unitId: 'u2', facet: 'W', kind: 'audit', dayKey: '2026-11-27' }],
    };
    const db = await migrateFrom((v) => openLangDb('xx', deps, v), 1, fixtures);
    expect(db.verno).toBe(LANG_DB_VERSION);
    expect(await db.table('audits').toArray()).toEqual(audits);
    expect(await db.table('mastery').toArray()).toEqual(mastery);
    expect(await db.table('cards').count()).toBe(1);
    expect(await db.table('reviewLog').count()).toBe(1);
    const open = await db.table('audits').where('[profileId+status]').equals(['p1', 'scheduled']).toArray();
    expect(open.map((a) => a.id)).toEqual(['p1:2026-W48:u1:R']);
    const repo = new DexieLangRepo('xx', db);
    expect((await repo.listAudits('p1')).length).toBe(2);
    expect((await repo.listAudits('p1', 'passed')).map((a) => a.unitId)).toEqual(['u2']);
    expect((await repo.listMastery('p1'))[0]!.auditPasses).toBe(1);
    db.close();
  });
});
