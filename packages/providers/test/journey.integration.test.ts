// ADR-0056 Journey shell at repository level: a finished session at a place writes one stamp and one journal page —
// and nothing else (no review event, card or mastery row: golden rule 6); stamps are never revoked, not even when the
// item behind the journal line lapses; the voice note is opt-in, small, removable; all of it travels in the backup.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { BackupService, JOURNAL_VOICE, JourneyService, SchedulerService, applyEventToCard, newCardRow, parseBundle } from '@lw/core';
import type { BlobLike, CardRow, Clock, OutputAttempt, ReviewEvent } from '@lw/core';
import { DexieRepos } from '../src';
import { freshIdb } from './helpers';

const sha = async (s: string) => createHash('sha256').update(s).digest('hex');
const sched = new SchedulerService({ maxIntervalDays: 365, fuzz: true, shortTerm: true });
function clockAt(start: number): Clock & { tick(ms: number): void } {
  let t = start;
  return { now: () => new Date(t), localDayKey: (d) => d.toISOString().slice(0, 10), tick: (ms) => void (t += ms) };
}
const T0 = Date.UTC(2026, 11, 7, 9);
const DAY = 86_400_000;
const blob = (bytes: number[], type = 'audio/webm'): BlobLike => ({ size: bytes.length, type, arrayBuffer: async () => Uint8Array.from(bytes).buffer, text: async () => '' });
const typed = (response: string): OutputAttempt => ({ text: 'Hoy compro naranjas en el mercado.', blank: [11, 19], response, correct: true, exact: true, format: 'typed' });
const visit = (sessionId: string, placeId = 'xx.place.market', attempts: OutputAttempt[] = [typed('naranjas')]) => ({ profileId: 'p1', lang: 'xx', placeId, sessionId, attempts, minutes: 2, recalled: 3, fresh: 1 });

describe('journey: stamps and journal pages', () => {
  it('writes one stamp and one page per finished session, only in the journey tables', async () => {
    const repos = await DexieRepos.open(freshIdb());
    const clock = clockAt(T0);
    const j = new JourneyService(repos, clock);
    const r = await j.finishVisit(visit('s1'));
    expect(r.added).toBe(true);
    expect(r.firstVisit).toBe(true);
    expect(r.stamp).toEqual({ id: 'stamp:p1:xx.place.market:s1', profileId: 'p1', placeId: 'xx.place.market', sessionId: 's1', ts: T0, dayKey: '2026-12-07' });
    expect(r.entry).toMatchObject({ id: 'journal:p1:s1', line: 'Hoy compro naranjas en el mercado.', lineFormat: 'typed', minutes: 2, recalled: 3, fresh: 1 });
    const l = await repos.lang('xx');
    expect(await l.listEvents('p1')).toEqual([]);
    expect(await l.listCards('p1')).toEqual([]);
    expect(await l.listMastery('p1')).toEqual([]);
    expect((await j.stamps('p1', 'xx')).places).toEqual([{ placeId: 'xx.place.market', firstTs: T0, firstDayKey: '2026-12-07', lastTs: T0, lastDayKey: '2026-12-07', visits: 1 }]);
    repos.close();
  });

  it('the same session again changes nothing; a later session at the place adds a visit, never a second place', async () => {
    const repos = await DexieRepos.open(freshIdb());
    const clock = clockAt(T0);
    const j = new JourneyService(repos, clock);
    const first = await j.finishVisit(visit('s1'));
    clock.tick(5000);
    const again = await j.finishVisit(visit('s1', 'xx.place.market', [typed('otra')]));
    expect(again.added).toBe(false);
    expect(again.stamp).toEqual(first.stamp);
    expect(again.entry).toEqual(first.entry); // a page is never rewritten
    expect(again.firstVisit).toBe(true);
    clock.tick(DAY);
    const next = await j.finishVisit(visit('s2'));
    expect(next.firstVisit).toBe(false);
    const p = await j.stamps('p1', 'xx');
    expect(p.stamps.length).toBe(2);
    expect(p.places.map((x) => [x.placeId, x.visits])).toEqual([['xx.place.market', 2]]);
    expect((await j.journal('p1', 'xx')).map((e) => e.sessionId)).toEqual(['s2', 's1']);
    repos.close();
  });

  it('a page without a verified line is still a visit: the stamp is given, the page has no line', async () => {
    const repos = await DexieRepos.open(freshIdb());
    const j = new JourneyService(repos, clockAt(T0));
    const r = await j.finishVisit(visit('s1', 'xx.place.market', [{ ...typed('manzanas'), correct: false }]));
    expect(r.added).toBe(true);
    expect(r.entry.line).toBeUndefined();
    expect((await j.stamps('p1', 'xx')).places.length).toBe(1);
    repos.close();
  });

  it('a stamp is never revoked: lapses and reviews afterwards leave the passport as it was', async () => {
    const repos = await DexieRepos.open(freshIdb());
    const clock = clockAt(T0);
    const j = new JourneyService(repos, clock);
    await j.finishVisit(visit('s1'));
    const before = await j.stamps('p1', 'xx');
    const l = await repos.lang('xx');
    let card: CardRow = newCardRow('p1', 'xx.u1', 'W', new Date(T0));
    await l.putCards([card]);
    for (let i = 0; i < 4; i++) {
      const e: ReviewEvent = { id: `e${i}`, profileId: 'p1', lang: 'xx', ts: T0 + (i + 1) * 3 * DAY, dayKey: 'd', deviceId: 'd', kind: 'review', unitId: 'xx.u1', facet: 'W', taskType: 'T', mode: 'screen', evidenceWeight: 1, masteryEligible: true, schedulerVersion: 'v', rating: 1, desiredRetention: 0.9 };
      card = applyEventToCard(sched, card, e)!;
      await l.recordReview(e, [card], { mastery: [{ profileId: 'p1', unitId: 'xx.u1', facet: 'W', track: 'unit', recalls: [], usedHeldOutIds: [], auditPasses: 0, auditFails: 1, updatedAt: e.ts } as never] });
    }
    expect(await j.stamps('p1', 'xx')).toEqual(before);
    expect((await j.journal('p1', 'xx')).length).toBe(1);
    repos.close();
  });
});

describe('journey: the optional voice note', () => {
  it('is kept only when the learner saves one, plays back the same bytes and can be removed', async () => {
    const repos = await DexieRepos.open(freshIdb());
    const clock = clockAt(T0);
    const j = new JourneyService(repos, clock);
    const { entry } = await j.finishVisit(visit('s1'));
    expect((await j.journal('p1', 'xx'))[0]!.hasVoice).toBe(false);
    expect(await j.voice('xx', entry.id)).toBeUndefined();

    expect(await j.saveVoice({ profileId: 'p1', lang: 'xx', entryId: entry.id, audio: blob([1, 2, 3, 250]), durMs: 4000 })).toBe(true);
    const kept = await j.voice('xx', entry.id);
    expect(kept).toMatchObject({ entryId: entry.id, mime: 'audio/webm', durMs: 4000, bytes: 4 });
    expect([...new Uint8Array(kept!.data!)]).toEqual([1, 2, 3, 250]);
    expect((await j.journal('p1', 'xx'))[0]!.hasVoice).toBe(true);

    clock.tick(1000);
    await j.removeVoice({ profileId: 'p1', lang: 'xx', entryId: entry.id });
    expect(await j.voice('xx', entry.id)).toBeUndefined();
    expect((await j.journal('p1', 'xx'))[0]!.hasVoice).toBe(false);
    repos.close();
  });

  it('refuses a note that is too long or too large (nothing is stored)', async () => {
    const repos = await DexieRepos.open(freshIdb());
    const j = new JourneyService(repos, clockAt(T0));
    const { entry } = await j.finishVisit(visit('s1'));
    expect(await j.saveVoice({ profileId: 'p1', lang: 'xx', entryId: entry.id, audio: blob([1]), durMs: JOURNAL_VOICE.maxMs + 1 })).toBe(false);
    expect(await j.saveVoice({ profileId: 'p1', lang: 'xx', entryId: entry.id, audio: { ...blob([1]), size: JOURNAL_VOICE.maxBytes + 1 }, durMs: 1000 })).toBe(false);
    expect(await (await repos.lang('xx')).getJournalVoice(entry.id)).toBeUndefined();
    repos.close();
  });
});

describe('journey: backup and restore', () => {
  async function deviceWithTrip(session: string, placeId: string, start: number, voice?: number[]) {
    const repos = await DexieRepos.open(freshIdb());
    await repos.core.setMeta('deviceId', `dev-${session}`);
    await repos.core.putProfile({ id: 'p1', displayName: 'Me', repertoire: { languages: [] }, supportLangs: [], uiLang: 'x', goals: [], contexts: [], defaultMinutes: 5, createdAt: 1, updatedAt: start });
    const clock = clockAt(start);
    const j = new JourneyService(repos, clock);
    const { entry } = await j.finishVisit(visit(session, placeId));
    if (voice) await j.saveVoice({ profileId: 'p1', lang: 'xx', entryId: entry.id, audio: blob(voice), durMs: 3000 });
    return { repos, j, clock, entry };
  }

  it('export → delete all → import restores stamps, pages and the voice note byte for byte', async () => {
    const a = await deviceWithTrip('s1', 'xx.place.market', T0, [9, 8, 7, 0, 255]);
    const svc = new BackupService(a.repos, sched, sha, a.clock, '0.1.0');
    const text = JSON.stringify(await svc.export());
    const stamps = await a.j.stamps('p1', 'xx');
    const pages = await a.j.journal('p1', 'xx');
    await a.repos.deleteAll();

    const b = await DexieRepos.open(freshIdb());
    const parsed = await parseBundle(text, sha);
    if (!parsed.ok) throw new Error(`${parsed.error} ${parsed.detail ?? ''}`);
    expect(parsed.bundle.langs.xx!.tables.journalVoice![0]!.data).toBe('CQgHAP8='); // base64 text in the file
    await new BackupService(b, sched, sha, a.clock, '0.1.0').import(parsed.bundle);
    const jb = new JourneyService(b, a.clock);
    expect(await jb.stamps('p1', 'xx')).toEqual(stamps);
    expect(await jb.journal('p1', 'xx')).toEqual(pages);
    const v = await jb.voice('xx', a.entry.id);
    expect(v?.data).toBeInstanceOf(ArrayBuffer);
    expect([...new Uint8Array(v!.data!)]).toEqual([9, 8, 7, 0, 255]);
    b.close();
  });

  it('a formatVersion 1 backup (made before ADR-0056 raised it to 2) is still restored, journal tables included', async () => {
    const a = await deviceWithTrip('s1', 'xx.place.market', T0, [4, 2]);
    const bundle = await new BackupService(a.repos, sched, sha, a.clock, '0.1.0').export();
    expect(bundle.formatVersion).toBe(2);
    const text = JSON.stringify({ ...bundle, formatVersion: 1 });
    const pages = await a.j.journal('p1', 'xx');
    await a.repos.deleteAll();

    const b = await DexieRepos.open(freshIdb());
    const parsed = await parseBundle(text, sha);
    if (!parsed.ok) throw new Error(`${parsed.error} ${parsed.detail ?? ''}`);
    expect(parsed.bundle.formatVersion).toBe(2);
    await new BackupService(b, sched, sha, a.clock, '0.1.0').import(parsed.bundle);
    const jb = new JourneyService(b, a.clock);
    expect(await jb.journal('p1', 'xx')).toEqual(pages);
    expect((await jb.stamps('p1', 'xx')).stamps.length).toBe(1);
    b.close();
  });

  it('a copy-typed echo line is stored as such and keeps its kind through export and restore', async () => {
    const repos = await DexieRepos.open(freshIdb());
    const clock = clockAt(T0);
    const j = new JourneyService(repos, clock);
    const echo: OutputAttempt = { text: '¡Buenos días!', response: '¡Buenos días!', correct: true, exact: true, format: 'echo' };
    const { entry } = await j.finishVisit(visit('s1', 'xx.place.market', [echo]));
    expect([entry.line, entry.lineFormat]).toEqual(['¡Buenos días!', 'echo']);
    const text = JSON.stringify(await new BackupService(repos, sched, sha, clock, '0.1.0').export());
    await repos.deleteAll();

    const b = await DexieRepos.open(freshIdb());
    const parsed = await parseBundle(text, sha);
    if (!parsed.ok) throw new Error(`${parsed.error} ${parsed.detail ?? ''}`);
    await new BackupService(b, sched, sha, clock, '0.1.0').import(parsed.bundle);
    expect((await new JourneyService(b, clock).journal('p1', 'xx')).map((e) => [e.line, e.lineFormat])).toEqual([['¡Buenos días!', 'echo']]);
    b.close();
  });

  it('two devices merge: both trips stay in the passport; importing twice adds nothing', async () => {
    const a = await deviceWithTrip('sa', 'xx.place.market', T0);
    const b = await deviceWithTrip('sb', 'xx.place.station', T0 + DAY, [5, 5]);
    const fromB = await new BackupService(b.repos, sched, sha, b.clock, '0.1.0').export();
    const svcA = new BackupService(a.repos, sched, sha, a.clock, '0.1.0');
    await svcA.import(fromB);
    const stats = await svcA.import(fromB);
    expect(stats.xx!.stamps).toEqual({ added: 0, replaced: 0, kept: 1 });
    const p = await a.j.stamps('p1', 'xx');
    expect(p.places.map((x) => x.placeId)).toEqual(['xx.place.market', 'xx.place.station']);
    expect((await a.j.journal('p1', 'xx')).map((e) => [e.sessionId, e.hasVoice])).toEqual([['sb', true], ['sa', false]]);
    a.repos.close();
    b.repos.close();
  });

  it('a voice note removed on this device stays removed when an older backup with the note is restored', async () => {
    const a = await deviceWithTrip('s1', 'xx.place.market', T0, [1, 2, 3]);
    const old = await new BackupService(a.repos, sched, sha, a.clock, '0.1.0').export();
    a.clock.tick(60_000);
    await a.j.removeVoice({ profileId: 'p1', lang: 'xx', entryId: a.entry.id });
    await new BackupService(a.repos, sched, sha, a.clock, '0.1.0').import(old);
    expect(await a.j.voice('xx', a.entry.id)).toBeUndefined();
    expect((await a.j.stamps('p1', 'xx')).stamps.length).toBe(1);
    a.repos.close();
  });
});
