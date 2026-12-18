// ADR-0058 Library corner at repository level: "Fetch new articles" stores the learner's own articles in the language
// database and nothing else (no review event, card or mastery row: golden rule 6); they travel in the backup and come
// back on restore; a deleted article is gone. The external-link adapter opens https links only, with noopener.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { BackupService, CornerService, SchedulerService, parseBundle } from '@lw/core';
import type { Clock, Rng } from '@lw/core';
import { DexieRepos, WebExternalLinks } from '../src';
import { freshIdb } from './helpers';
import { MockLLM } from '../../core/test/prompts/mockLlm';
import gold from '../../core/test/prompts/corner-article.gold.es.json';

const sha = async (s: string) => createHash('sha256').update(s).digest('hex');
const sched = new SchedulerService({ maxIntervalDays: 365, fuzz: true, shortTerm: true });
const T0 = Date.UTC(2026, 11, 7, 9);
const clock: Clock = { now: () => new Date(T0), localDayKey: (d) => d.toISOString().slice(0, 10) };
let n = 1;
const rng: Rng = { next: () => ((n = (n * 48271) % 2147483647) / 2147483647) } as Rng;
const NAMES = { targetLangName: 'Spanish', supportLangName: 'English' };
const input = { names: NAMES, variety: 'es-ES', levelLabel: 'A2', count: 3, topics: ['food'], supportLang: 'en' };

describe('corner: own articles', () => {
  it('stores only corner rows, survives export and restore, and delete removes for good', async () => {
    const repos = await DexieRepos.open(freshIdb());
    const svc = new CornerService(repos, clock, rng);
    const out = await svc.fetch([new MockLLM('mock', [gold.items[0]!.recorded])], 'xx', 'p1', input);
    if (!out.ok) throw new Error(out.reason);
    expect(out.rows).toHaveLength(2);
    const l = await repos.lang('xx');
    expect(await l.listEvents('p1')).toEqual([]);
    expect(await l.listCards('p1')).toEqual([]);
    expect(await l.listMastery('p1')).toEqual([]);
    const listed = await svc.list('xx', 'p1');
    expect(listed.map((r) => r.id).sort()).toEqual(out.rows.map((r) => r.id).sort());

    const text = JSON.stringify(await new BackupService(repos, sched, sha, clock, '0.1.0').export());
    await repos.deleteAll();
    const b = await DexieRepos.open(freshIdb());
    const parsed = await parseBundle(text, sha);
    if (!parsed.ok) throw new Error(`${parsed.error} ${parsed.detail ?? ''}`);
    expect(parsed.bundle.langs.xx?.tables.cornerArticles).toHaveLength(2);
    await new BackupService(b, sched, sha, clock, '0.1.0').import(parsed.bundle);
    const svcB = new CornerService(b, clock, rng);
    expect(await svcB.list('xx', 'p1')).toEqual(listed);
    await svcB.remove('xx', listed[0]!.id);
    expect((await svcB.list('xx', 'p1')).map((r) => r.id)).toEqual([listed[1]!.id]);
    b.close();
  });
});

describe('corner: external links adapter', () => {
  it('opens https links in a new context with noopener and no referrer; refuses anything else', () => {
    const calls: string[][] = [];
    const links = new WebExternalLinks((u, t, f) => calls.push([u, t, f]));
    expect(links.open('https://www.youtube.com/channel/UCouyFdE9-Lrjo3M_2idKq1A')).toBe(true);
    expect(calls).toEqual([['https://www.youtube.com/channel/UCouyFdE9-Lrjo3M_2idKq1A', '_blank', 'noopener,noreferrer']]);
    for (const bad of ['http://example.com', 'javascript:alert(1)', 'https://example.com/?utm_source=x']) expect(links.open(bad)).toBe(false);
    expect(calls).toHaveLength(1);
  });
});
