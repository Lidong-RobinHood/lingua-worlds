// M6 practice mock on the ES pack data (UI_SPEC §3.15, ADR-0005, ADR-0041): items only from met units and never from
// held-out contexts; every answer is one 'mock' event (weight 0.3, no rating, not mastery-eligible); cards and mastery
// stay exactly as they were.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { EVIDENCE_WEIGHT, MockExamService, newCardRow, seededRng } from '@lw/core';
import type { Clock, ContentContextRow, ContentUnitRow } from '@lw/core';
import { DexieRepos } from '../src';
import { freshIdb } from './helpers';

const dir = resolve(__dirname, '../../packs/es/content');
const units = JSON.parse(readFileSync(resolve(dir, 'seed/units.json'), 'utf8')) as ContentUnitRow[];
const contexts = JSON.parse(readFileSync(resolve(dir, 'seed/contexts.json'), 'utf8')) as ContentContextRow[];
const LANG = units[0]!.id.split('.')[0]!;

// full ES content (words 1–4,000): loading 25k sentences into the test DB takes seconds
describe('M6 practice mock on the ES pack data', { timeout: 30_000 }, () => {
  it('builds from met units, records mock events only, leaves cards and mastery untouched', async () => {
    const t = Date.UTC(2026, 11, 3, 10);
    const clock: Clock = { now: () => new Date(t), localDayKey: (d) => d.toISOString().slice(0, 10) };
    const repos = await DexieRepos.open(freshIdb());
    const repo = await repos.lang(LANG);
    await repo.replaceContent({ units, contexts, meta: { packVersion: 'v' } });
    const met = units.slice(0, 20);
    await repo.putCards(met.map((u) => newCardRow('p1', u.id, 'R', new Date(t - 86_400_000))));
    const before = JSON.stringify(await repo.listCards('p1'));

    const svc = new MockExamService(repos, clock, seededRng(5), async () => 'dev');
    const { sessionId, items } = await svc.build({ profileId: 'p1', lang: LANG });
    expect(items.length).toBeGreaterThanOrEqual(5);
    const metIds = new Set(met.map((u) => u.id));
    const heldOut = new Set(contexts.filter((c) => c.heldOut).map((c) => c.id));
    for (const it of items) {
      expect(metIds.has(it.unitId)).toBe(true);
      expect(heldOut.has(it.contextId)).toBe(false);
      expect(new Set(it.options).size).toBe(4);
    }
    expect(await svc.answer({ profileId: 'p1', lang: LANG, sessionId, item: items[0]!, choice: items[0]!.answer, rtMs: 1200 })).toBe(true);
    const wrong = items[1]!.options.find((o) => o !== items[1]!.answer)!;
    expect(await svc.answer({ profileId: 'p1', lang: LANG, sessionId, item: items[1]!, choice: wrong, rtMs: 1500 })).toBe(false);

    const evs = await repo.listEvents('p1');
    expect(evs).toHaveLength(2);
    for (const e of evs) expect(e).toMatchObject({ kind: 'mock', evidenceWeight: EVIDENCE_WEIGHT.mock, masteryEligible: false, taskFormat: 'choice', sessionId });
    expect(evs.every((e) => e.rating === undefined)).toBe(true);
    expect(JSON.stringify(await repo.listCards('p1'))).toBe(before);
    expect(await repo.listMastery('p1')).toEqual([]);
  });

  it('nothing met yet → an empty mock (the room explains it)', async () => {
    const clock: Clock = { now: () => new Date(0), localDayKey: () => '1970-01-01' };
    const repos = await DexieRepos.open(freshIdb());
    await (await repos.lang(LANG)).replaceContent({ units, contexts, meta: { packVersion: 'v' } });
    const svc = new MockExamService(repos, clock, seededRng(1), async () => 'dev');
    expect((await svc.build({ profileId: 'p1', lang: LANG })).items).toEqual([]);
  });
});
