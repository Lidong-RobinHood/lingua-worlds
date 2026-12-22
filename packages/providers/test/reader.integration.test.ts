// M3 reader services on the ES seed content (Dexie, real seed content): reader texts, coverage from live cards, capture
// inbox → captured user unit ("learning" until 3 sentences), dictation logged as exposure only (ADR-0042).
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CAPTURE_LEARNING_CONTEXTS, ReaderService, SchedulerService, capturedStatus, introduceUnit, seededRng, seedUnitOf } from '@lw/core';
import type { CapturedUnitJson, CardRow, Clock, ContentContextRow, ContentUnitRow, FloorContent, LanguagePack } from '@lw/core';
import { DexieRepos } from '../src';
import { freshIdb } from './helpers';

const dir = resolve(__dirname, '../../packs/es/content');
const read = <T>(p: string) => JSON.parse(readFileSync(resolve(dir, p), 'utf8')) as T;
const units = read<ContentUnitRow[]>('seed/units.json');
const contexts = read<ContentContextRow[]>('seed/contexts.json');
const floor: FloorContent = { scenes: read('floor/scenes.json'), natural: read('floor/natural.json'), culture: read('floor/culture.json') };
const LANG = units[0]!.id.split('.')[0]!;
// providers may not import packs (depcruise): a stub with a closed-class list stands in for the ES pack's text caps
const CLOSED = new Set(['el', 'la', 'los', 'las', 'y', 'de', 'en', 'con', 'un', 'una', 'que', 'a']);
const pack = { manifest: { lang: LANG, bcp47: LANG }, text: { typography: { display: (x: string) => x }, normalise: (x: string) => ({ strict: x, folded: x }), alwaysKnown: (x: string) => CLOSED.has(x) } } as unknown as LanguagePack;
const t = Date.UTC(2026, 2, 2, 9);
const clock: Clock = { now: () => new Date(t), localDayKey: (d) => d.toISOString().slice(0, 10) };
const sched = new SchedulerService({ maxIntervalDays: 365, fuzz: false, shortTerm: true });

async function setup() {
  const repos = await DexieRepos.open(freshIdb());
  const repo = await repos.lang(LANG);
  await repo.replaceContent({ units, contexts, meta: {} });
  return { repos, repo, svc: new ReaderService(repos, sched, clock, seededRng(5), async () => 'dev1') };
}

// full ES content (words 1–4,000): loading 25k sentences into the test DB takes seconds
describe('ReaderService (ES seed content)', { timeout: 30_000 }, () => {
  it('lists floor passages and seed contexts, never held-outs', async () => {
    const { svc } = await setup();
    const texts = await svc.texts(LANG, floor, undefined, { upTo: 1e9 });
    expect(texts.filter((x) => x.source === 'natural')).toHaveLength(floor.natural.length);
    expect(texts.filter((x) => x.source === 'context').length).toBe(contexts.filter((c) => !c.heldOut).length);
    expect(texts.some((x) => contexts.find((c) => c.id === x.id)?.heldOut)).toBe(false);
  });

  it('coverage rises when the learner holds strong R cards for the text units', async () => {
    const { svc, repo } = await setup();
    const texts = await svc.texts(LANG, floor, undefined, { upTo: 1e9 });
    const target = texts.find((x) => x.source === 'context' && x.text.toLowerCase().includes('agua'))!;
    const before = (await svc.coverageFor('p1', pack, [target]))[target.id]!;
    const now = clock.now();
    const cards: CardRow[] = units.flatMap((u) =>
      introduceUnit(seedUnitOf(u), 'p1', now).map((c) => ({ ...c, status: 'active' as const, facet: c.facet, state: 2 as const, reps: 4, stability: 60, difficulty: 4, lastReview: now.getTime() - 86_400_000, due: now.getTime() + 30 * 86_400_000 })),
    );
    await repo.putCards(cards);
    await svc.invalidate();
    const after = (await svc.coverageFor('p1', pack, [target]))[target.id]!;
    expect(after.lexical).toBeGreaterThan(before.lexical);
    expect(after.newPer100).toBeCloseTo(100 * (1 - after.lexical));
  });

  it('a self-rated level gives a prior for units below it (no evidence yet): coverage rises, the cache keeps profiles apart', async () => {
    const { svc, repos } = await setup();
    const leveled = { ...pack, manifest: { ...pack.manifest, levels: [{ label: 'low', cefrApprox: 'A1', d0: 0 }, { label: 'top', cefrApprox: 'C2', d0: 1000 }] } } as unknown as LanguagePack;
    const texts = await svc.texts(LANG, floor, undefined, { upTo: 1e9 });
    const target = texts.find((x) => x.source === 'context' && x.text.toLowerCase().includes('agua'))!;
    const before = (await svc.coverageFor('p1', leveled, [target]))[target.id]!;
    await repos.core.putProfileLang({ profileId: 'p2', lang: LANG, role: 'study', enabled: true, profile: 'grow', weeklyMinutesTarget: 70, selfRatedLevel: 'top' } as never);
    const after = (await svc.coverageFor('p2', leveled, [target]))[target.id]!;
    expect(after.lexical).toBeGreaterThan(before.lexical);
    // the lowest level: nothing lies below it, so no change
    await repos.core.putProfileLang({ profileId: 'p3', lang: LANG, role: 'study', enabled: true, profile: 'grow', weeklyMinutesTarget: 70, selfRatedLevel: 'low' } as never);
    expect((await svc.coverageFor('p3', leveled, [target]))[target.id]!.lexical).toBe(before.lexical);
  });

  it('capture → add → captured user unit stays "learning" until it has 3 sentences', async () => {
    const { svc, repo } = await setup();
    const caps = [];
    for (let k = 0; k < CAPTURE_LEARNING_CONTEXTS; k++) caps.push((await svc.capture({ profileId: 'p1', lang: LANG, text: 'agua', lemmaKey: 'agua||n', context: `Frase ${k} con agua.`, source: 'reader', sourceRef: `t${k}` }))!);
    expect((await svc.inbox('p1', LANG)).map((c) => c.context).sort()).toEqual(['Frase 0 con agua.', 'Frase 1 con agua.', 'Frase 2 con agua.']);
    const first = await svc.addCapture('p1', LANG, caps[0]!, 'es.lexeme.agua');
    expect(first.kind).toBe('captured');
    expect(capturedStatus(first.json as CapturedUnitJson)).toBe('learning');
    expect((first.json as CapturedUnitJson).contexts[0]!.text).toBe('Frase 0 con agua.');
    await svc.addCapture('p1', LANG, caps[1]!);
    const third = await svc.addCapture('p1', LANG, caps[2]!);
    expect(third.id).toBe(first.id);
    expect(capturedStatus(third.json as CapturedUnitJson)).toBe('ready');
    expect(await svc.inbox('p1', LANG)).toEqual([]);
    expect(await svc.capturedUnits('p1', LANG)).toHaveLength(1);
    expect(await repo.listCards('p1')).toEqual([]); // a capture never creates cards or mastery by itself
  });

  it('dismiss keeps the row as dismissed and out of the inbox', async () => {
    const { svc, repo } = await setup();
    const c = (await svc.capture({ profileId: 'p1', lang: LANG, text: 'mercado', source: 'reader' }))!;
    await svc.dismissCapture(LANG, c);
    expect(await svc.inbox('p1', LANG)).toEqual([]);
    expect((await repo.listCaptures('p1'))[0]!.status).toBe('dismissed');
  });

  it('dictation logs one exposure per unit (L, weight 0.15, no rating, never mastery); floor passages log none', async () => {
    const { svc, repo } = await setup();
    const texts = await svc.texts(LANG, floor, undefined, { upTo: 1e9 });
    const ctx = texts.find((x) => x.source === 'context')!;
    expect(await svc.dictationExposure({ profileId: 'p1', lang: LANG, text: ctx, correct: true, response: ctx.text, rtMs: 9000 })).toBe(ctx.unitIds.length);
    const nat = texts.find((x) => x.source === 'natural')!;
    expect(await svc.dictationExposure({ profileId: 'p1', lang: LANG, text: nat, correct: true, response: '', rtMs: 1 })).toBe(0);
    const ev = await repo.listEvents('p1');
    expect(ev).toHaveLength(ctx.unitIds.length);
    expect(ev[0]).toMatchObject({ kind: 'exposure', facet: 'L', taskType: 'dictation', evidenceWeight: 0.15, masteryEligible: false, taskFormat: 'typedSentence' });
    expect(ev[0]!.rating).toBeUndefined();
    expect(await repo.listCards('p1')).toEqual([]);
  });
});
