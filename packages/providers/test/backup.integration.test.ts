// TEST_PLAN E10 at repository level: export → delete all → import gives identical data after replay;
// two devices merge; keys are never exported.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { BackupService, SchedulerService, newCardRow, parseBundle, applyEventToCard } from '@lw/core';
import type { CardRow, Clock, ReviewEvent } from '@lw/core';
import { DexieRepos } from '../src';
import { freshIdb } from './helpers';

const sha = async (s: string) => createHash('sha256').update(s).digest('hex');
const sched = new SchedulerService({ maxIntervalDays: 365, fuzz: true, shortTerm: true });
const clock: Clock = { now: () => new Date(9e12), localDayKey: () => '2255-01-01' };
const T0 = Date.UTC(2026, 0, 5, 9);

async function deviceWithReviews(deps = freshIdb(), idPrefix = 'e', start = T0) {
  const repos = await DexieRepos.open(deps);
  await repos.core.setMeta('deviceId', `dev-${idPrefix}`);
  await repos.core.putProfile({ id: 'p1', displayName: 'Me', repertoire: { languages: [] }, supportLangs: ['yy'], uiLang: 'x', goals: [], contexts: [], defaultMinutes: 5, createdAt: 1, updatedAt: start });
  await repos.core.loadTables({ secrets: [{ profileId: 'p1', providerId: 'llm-x', ciphertext: new ArrayBuffer(4), iv: new Uint8Array(12), keyRef: 'device', createdAt: 1 }] });
  const l = await repos.lang('xx');
  let card: CardRow = newCardRow('p1', 'xx.u1', 'R', new Date(start));
  await l.putCards([card]);
  for (let i = 0; i < 4; i++) {
    const ts = start + i * 3 * 86_400_000;
    const e: ReviewEvent = { id: `${idPrefix}${i}`, profileId: 'p1', lang: 'xx', ts, dayKey: 'd', deviceId: 'd', kind: 'review', unitId: 'xx.u1', facet: 'R', taskType: 'T', mode: 'screen', evidenceWeight: 1, masteryEligible: false, schedulerVersion: 'v', rating: i === 1 ? 1 : 3, desiredRetention: 0.9 };
    card = applyEventToCard(sched, card, e)!;
    await l.recordReview(e, [card]);
  }
  return repos;
}

describe('backup round trip', () => {
  it('export → delete all → import restores identical cards and events; no secrets in the file', async () => {
    const deps = freshIdb();
    const a = await deviceWithReviews(deps);
    const svc = new BackupService(a, sched, sha, clock, '0.1.0');
    const bundle = await svc.export();
    const text = JSON.stringify(bundle);
    expect(text).not.toContain('secrets');
    expect(text).not.toContain('ciphertext');
    const beforeCards = await (await a.lang('xx')).listCards('p1');
    const beforeEvents = await (await a.lang('xx')).listEvents('p1');
    await a.deleteAll();

    const b = await DexieRepos.open(deps);
    const parsed = await parseBundle(text, sha);
    if (!parsed.ok) throw new Error(parsed.error);
    expect((await new BackupService(b, sched, sha, clock, '0.1.0').preview(parsed.bundle)).langs[0]!.events).toBe(4);
    await new BackupService(b, sched, sha, clock, '0.1.0').import(parsed.bundle);
    const lb = await b.lang('xx');
    expect(await lb.listEvents('p1')).toEqual(beforeEvents);
    expect(await lb.listCards('p1')).toEqual(beforeCards);
    expect((await b.core.listProfiles()).map((p) => p.id)).toEqual(['p1']);
    // ADR-0059: a backup from before the one-app-language change: its first gloss language becomes the app language
    expect((await b.core.listProfiles()).map((p) => [p.uiLang, 'supportLangs' in p])).toEqual([['yy', false]]);
    b.close();
  });

  it('two devices merge: union of events, cards replayed from the merged log, import twice is idempotent', async () => {
    const a = await deviceWithReviews(freshIdb(), 'a', T0);
    const b = await deviceWithReviews(freshIdb(), 'b', T0 + 86_400_000);
    const fromB = await new BackupService(b, sched, sha, clock, '0.1.0').export();
    const svcA = new BackupService(a, sched, sha, clock, '0.1.0');
    await svcA.import(fromB);
    const la = await a.lang('xx');
    const events = await la.listEvents('p1');
    expect(events).toHaveLength(8);
    const card = (await la.listCards('p1'))[0]!;
    expect(card.reps).toBe(8);
    await svcA.import(fromB);
    expect(await la.listEvents('p1')).toHaveLength(8);
    expect((await la.listCards('p1'))[0]).toEqual(card);
    a.close();
    b.close();
  });
});

describe('words known from the placement test or "I know this" survive a restore', () => {
  const DAY = 86_400_000;
  const seeded = (unitId: string, seededBy: 'probe' | 'challenge'): CardRow => {
    const { introducedAt: _i, ...c } = newCardRow('p1', unitId, 'R', new Date(T0));
    return { ...c, status: 'active', state: 2, stability: 10, difficulty: 5, due: T0 + 10 * DAY, lastReview: T0, reps: 1, scheduledDays: 10, seededBy, ...(seededBy === 'challenge' ? { probationUntil: T0 + 14 * DAY } : {}), updatedAt: T0 };
  };
  const review = (card: CardRow, id: string, ts: number, rating: 1 | 3): ReviewEvent => ({ id, profileId: 'p1', lang: 'xx', ts, dayKey: 'd', deviceId: 'd', kind: 'review', unitId: card.unitId, facet: 'R', taskType: 'T', mode: 'screen', correct: rating > 1, rating, hintsUsed: 0, evidenceWeight: 1, masteryEligible: false, schedulerVersion: 'x', fsrsBefore: { state: card.state, due: card.due, stability: card.stability, difficulty: card.difficulty, reps: card.reps, lapses: card.lapses } }) as unknown as ReviewEvent;

  it('never reviewed, reviewed, failed on probation: the restored cards are the same', async () => {
    const deps = freshIdb();
    const a = await DexieRepos.open(deps);
    await a.core.setMeta('deviceId', 'dev');
    const l = await a.lang('xx');
    const cards = (['probe', 'challenge'] as const).flatMap((by) => ['untouched', 'known', 'failed'].map((n) => seeded(`xx.${by}.${n}`, by)));
    await l.putCards(cards);
    for (const c of cards) {
      if (c.unitId.endsWith('untouched')) continue;
      let card = c;
      for (const [k, rating] of (c.unitId.endsWith('known') ? [3, 3] : [1, 3]).entries()) {
        const e = review(card, `${c.unitId}.${k}`, T0 + (9 + 4 * k) * DAY, rating as 1 | 3);
        card = applyEventToCard(sched, card, e)!;
        await l.recordReview(e, [card]);
      }
    }
    const by = (xs: CardRow[]) => [...xs].sort((x, y) => (x.unitId < y.unitId ? -1 : 1));
    const before = by(await l.listCards('p1'));
    const text = JSON.stringify(await new BackupService(a, sched, sha, clock, '0.1.0').export());
    await a.deleteAll();
    const b = await DexieRepos.open(deps);
    const parsed = await parseBundle(text, sha);
    if (!parsed.ok) throw new Error(parsed.error);
    const svc = new BackupService(b, sched, sha, clock, '0.1.0');
    await svc.import(parsed.bundle);
    expect(by(await (await b.lang('xx')).listCards('p1'))).toEqual(before);
    await svc.import(parsed.bundle);
    expect(by(await (await b.lang('xx')).listCards('p1'))).toEqual(before);
    b.close();
  });
});
