// DATA_MODEL §5.1: lang schema v4 (ADR-0058 Library corner) adds the store `cornerArticles`. Fixture rows written at v3
// (journey tables included) survive the upgrade unchanged; the new store is empty and usable through the repo.
import { describe, expect, it } from 'vitest';
import type { CornerArticleRow } from '@lw/core';
import { DexieLangRepo, LANG_DB_VERSION, openLangDb } from '../../src';
import { freshIdb } from '../helpers';
import { migrateFrom } from './harness';

const fixtures = {
  cards: [{ profileId: 'p1', unitId: 'u1', facet: 'R', due: 5, status: 'active', updatedAt: 1 }],
  reviewLog: [{ id: 'e1', profileId: 'p1', ts: 20, unitId: 'u1', facet: 'R', kind: 'review', dayKey: '2026-12-01' }],
  stamps: [{ id: 'stamp:p1:xx.place.a:s1', profileId: 'p1', placeId: 'xx.place.a', sessionId: 's1', ts: 100, dayKey: '2026-12-07' }],
  journal: [{ id: 'journal:p1:s1', profileId: 'p1', placeId: 'xx.place.a', sessionId: 's1', ts: 100, dayKey: '2026-12-07', line: 'Hola.', lineFormat: 'typed', minutes: 2, recalled: 1, fresh: 0 }],
  writings: [{ id: 'w1', profileId: 'p1', ts: 3, text: 'hola' }],
};

const row = (id: string, ts: number): CornerArticleRow => ({
  id,
  profileId: 'p1',
  ts,
  dayKey: '2026-12-07',
  level: 'A2',
  topic: 'trenes',
  title: { text: 'El tren', gloss: { en: 'The train' } },
  paragraphs: [[{ text: 'El tren es rápido.', gloss: { en: 'The train is fast.' } }]],
  notes: [{ tl: 'rápido', note: { en: 'fast' } }],
  questions: [{ prompt: '¿Cómo es el tren?', answer: 'Rápido.' }],
  supportLang: 'en',
  providerId: 'mistral',
  promptId: 'corner-article@1',
});

describe('migration lang v3 → v4', () => {
  it('keeps every existing row and adds an empty corner store that the repo can use', async () => {
    expect(LANG_DB_VERSION).toBeGreaterThanOrEqual(4);
    const deps = freshIdb();
    const db = await migrateFrom((v) => openLangDb('xx', deps, v), 3, fixtures);
    expect(db.verno).toBe(LANG_DB_VERSION);
    for (const [t, rows] of Object.entries(fixtures)) expect(await db.table(t).toArray(), t).toEqual(rows);
    expect(await db.table('cornerArticles').count()).toBe(0);

    const repo = new DexieLangRepo('xx', db);
    await repo.putCornerArticles([row('xx.corner.g.2', 200), row('xx.corner.g.1', 100)]);
    expect((await repo.listCornerArticles('p1')).map((r) => r.id)).toEqual(['xx.corner.g.1', 'xx.corner.g.2']);
    expect(await repo.listCornerArticles('p2')).toEqual([]);
    await repo.deleteCornerArticles(['xx.corner.g.1']);
    expect((await repo.listCornerArticles('p1')).map((r) => r.id)).toEqual(['xx.corner.g.2']);
    expect((await repo.listJournal('p1')).length).toBe(1);
    db.close();
  });

  it('opening the upgraded database again changes nothing (idempotent)', async () => {
    const deps = freshIdb();
    const first = await migrateFrom((v) => openLangDb('xx', deps, v), 3, fixtures);
    first.close();
    const again = openLangDb('xx', deps);
    await again.open();
    expect(again.verno).toBe(LANG_DB_VERSION);
    expect(await again.table('stamps').toArray()).toEqual(fixtures.stamps);
    again.close();
  });
});
