// ROADMAP M1 ES proof at service level: es-fixture content → lang-es populated → a 2-minute session runs end
// to end; events precede cards; "I was right" voids and re-grades; replay reproduces the card cache.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ReplayService, SchedulerService, SeedRunner, makeChecker, piecesFit, piecesMeaningful, seededRng } from '@lw/core';
import type { Clock, FloorContent, ContentContextRow, ContentUnitRow, LanguagePack, NormaliseResult } from '@lw/core';
import { DexieRepos } from '../src';
import { freshIdb } from './helpers';

const dir = resolve(__dirname, '../../packs/es/content/seed');
const units = JSON.parse(readFileSync(resolve(dir, 'units.json'), 'utf8')) as ContentUnitRow[];
const contexts = JSON.parse(readFileSync(resolve(dir, 'contexts.json'), 'utf8')) as ContentContextRow[];
const LANG = units[0]!.id.split('.')[0]!;
const norm = (s: string): NormaliseResult => {
  const strict = s.normalize('NFC').toLowerCase().trim();
  return { strict, folded: strict.normalize('NFD').replace(/\p{M}/gu, '') };
};
const pack: LanguagePack = {
  manifest: { id: LANG, lang: LANG, bcp47: LANG, displayName: {}, tier: 'pilot', supportLanguages: ['x1'], lexemeEntry: 'read', releaseSlices: [], levels: [], levelsReceptionOnly: false, frontier: { targetSuccess: 0.85, band: [0.8, 0.9], widenTo: [0.7, 0.95], prereqThreshold: 0.7, thetaMax: 108, skillOffsets: { reading: 0, written_production: 6 }, skillOffsetOverrides: {} },  copy: { almost: '…' } },
  text: { typography: { display: (s) => s }, normalise: norm },
  check: makeChecker(norm),
};
let t = Date.UTC(2026, 2, 2, 9);
const clock: Clock = { now: () => new Date(t), localDayKey: (d) => d.toISOString().slice(0, 10) };
const sched = new SchedulerService({ maxIntervalDays: 365, fuzz: false, shortTerm: true });

// full ES content (words 1–4,000): loading 25k sentences into the test DB takes seconds
describe('SeedRunner on the ES fixture', { timeout: 30_000 }, () => {
  it('loads content once per version', async () => {
    const repos = await DexieRepos.open(freshIdb());
    const r = new SeedRunner(repos, sched, clock, seededRng(1));
    expect(await r.ensureContent(LANG, 'v1', async () => ({ units, contexts }))).toBe(true);
    expect(await r.ensureContent(LANG, 'v1', async () => ({ units, contexts }))).toBe(false);
    expect((await (await repos.lang(LANG)).listUnits()).length).toBe(units.length);
    // About shows the share of AI-drafted sentences: counted once at install, not per unit on every visit
    const meta = await (await repos.lang(LANG)).contentMeta();
    expect(meta).toMatchObject({ contexts: contexts.length, unreviewedContexts: contexts.filter((c) => c.review !== 'approved').length });
  });

  it('runs a 2-minute session: new units in order, events logged, replay equals cache, override voids', async () => {
    const repos = await DexieRepos.open(freshIdb());
    const r = new SeedRunner(repos, sched, clock, seededRng(2));
    await r.ensureContent(LANG, 'v1', async () => ({ units, contexts }));
    const { steps } = await r.plan({ profileId: 'p1', lang: LANG, minutes: 2, profile: 'grow', supportLangs: ['en'] });
    expect(steps.length).toBeGreaterThan(0);
    expect(steps.every((s) => s.intro)).toBe(true);
    const order = units.map((u) => u.id);
    expect(steps.map((s) => order.indexOf(s.task.unitId))).toEqual([...steps.map((s) => order.indexOf(s.task.unitId))].sort((a, b) => a - b));
    for (const s of steps) expect(contexts.find((c) => c.id === s.task.contextId)!.heldOut).toBe(false);

    const results = [];
    for (const s of steps) {
      t += 20_000;
      results.push(await r.submit({ step: s, pack, profileId: 'p1', sessionId: 's1', profile: 'grow', response: s.task.expected[0] ?? '', confidence: 'sure', rtMs: 7000, hintsUsed: 0 }));
    }
    expect(results.every((x) => x.check.correct)).toBe(true);
    t += 20_000;
    const wrong = await r.submit({ step: steps[0]!, pack, profileId: 'p1', sessionId: 's1', profile: 'grow', response: 'zzz', confidence: 'sure', rtMs: 7000, hintsUsed: 0 });
    expect(wrong.check.correct).toBe(false);
    expect(wrong.event.misconception).toBe(true);
    const fixed = await r.override({ step: steps[0]!, result: wrong, pack, sessionId: 's1', profile: 'grow' });
    expect(fixed.event.overridden).toBe(true);
    expect(fixed.event.evidenceWeight).toBeCloseTo(0.6);

    const repo = await repos.lang(LANG);
    const events = await repo.listEvents('p1');
    expect(events.filter((e) => e.kind === 'void').map((e) => e.voidsEventId)).toEqual([wrong.event.id]);
    const cards = await repo.listCards('p1');
    const rebuilt = new ReplayService(sched).rebuild(cards, events);
    for (const c of cards) {
      const b = rebuilt.find((x) => x.unitId === c.unitId && x.facet === c.facet)!;
      expect([b.due, b.stability, b.reps]).toEqual([c.due, c.stability, c.reps]);
    }
    expect(cards.filter((c) => c.status === 'locked').length).toBeGreaterThan(0);
    expect((await repo.listContextsSeen('p1', steps[0]!.task.unitId))[0]!.count).toBe(2);

    // the next plan the same day has no new units beyond the cap and nothing due yet besides learning steps
    const again = await r.plan({ profileId: 'p1', lang: LANG, minutes: 2, profile: 'grow', supportLangs: ['en'] });
    expect(again.steps.every((s) => !steps.slice(1).some((p) => p.task.unitId === s.task.unitId && s.intro))).toBe(true);
  });

  it('S2-4: a unit whose forms the pack marks interchangeable accepts either form in the same slot; others do not', async () => {
    const repos = await DexieRepos.open(freshIdb());
    const r = new SeedRunner(repos, sched, clock, seededRng(5));
    await r.ensureContent(LANG, 'v1', async () => ({ units, contexts }));
    const { steps } = await r.plan({ profileId: 'p5', lang: LANG, minutes: 2, profile: 'grow', supportLangs: ['en'] });
    const s = steps.find((x) => x.task.checkWith === 'pack')!;
    const exp = s.task.expected[0]!;
    const cued = (same: boolean): LanguagePack => ({ ...pack, cues: { load: async () => ({ kind: 'means', items: { [s.task.unitId]: { p: exp, m: { en: 'x' }, ...(same ? { same: true as const } : {}), forms: [{ p: exp, keys: [exp] }, { p: 'qqalt', keys: ['qqalt'] }] } } }) } });
    t += 20_000;
    expect((await r.submit({ step: s, pack: cued(false), profileId: 'p5', sessionId: 's5', profile: 'grow', response: 'qqalt', confidence: 'sure', rtMs: 7000, hintsUsed: 0 })).check.correct).toBe(false);
    const r2 = new SeedRunner(repos, sched, clock, seededRng(6));
    t += 20_000;
    expect((await r2.submit({ step: s, pack: cued(true), profileId: 'p5', sessionId: 's5', profile: 'grow', response: 'qqalt', confidence: 'sure', rtMs: 7000, hintsUsed: 0 })).check.correct).toBe(true);
  });

  it('with floor content the plan carries a §9 screen plan whose floor report is complete (text fallback without clips, voice first with them)', async () => {
    const repos = await DexieRepos.open(freshIdb());
    const r = new SeedRunner(repos, sched, clock, seededRng(4));
    await r.ensureContent(LANG, 'v1', async () => ({ units, contexts }));
    const fdir = resolve(__dirname, '../../packs/es/content/floor');
    // without bundled clips (audio stripped) the floor falls back to text first; with them it is voice first
    const read = (f: string) => (JSON.parse(readFileSync(resolve(fdir, f), 'utf8')) as Record<string, unknown>[]).map(({ audio: _a, ...rest }) => rest);
    const floor = { scenes: read('scenes.json'), natural: read('natural.json'), culture: read('culture.json') } as unknown as FloorContent;
    const withAudio = { scenes: JSON.parse(readFileSync(resolve(fdir, 'scenes.json'), 'utf8')), natural: JSON.parse(readFileSync(resolve(fdir, 'natural.json'), 'utf8')), culture: JSON.parse(readFileSync(resolve(fdir, 'culture.json'), 'utf8')) };
    const pa = await new SeedRunner(repos, sched, clock, seededRng(4)).plan({ profileId: 'p1', lang: LANG, minutes: 5, profile: 'grow', supportLangs: ['en'], floor: withAudio, soundOff: false });
    expect(pa.screen!.floor.voiceFirst).toBe('audio');
    const p = await r.plan({ profileId: 'p1', lang: LANG, minutes: 5, profile: 'grow', supportLangs: ['en'], floor, soundOff: false });
    expect(p.screen).toBeDefined();
    const sp = p.screen!;
    expect(sp.items[0]!.kind).toBe('opener');
    expect(sp.floor.voiceFirst).toBe('text-fallback');
    for (const k of ['voiceFirst', 'scene', 'natural', 'culture', 'output'] as const) expect(sp.floor.slots[k]).toBeTruthy();
    expect(sp.items.filter((i) => i.kind === 'new').length).toBeGreaterThanOrEqual(1);
    expect(sp.items.filter((i) => i.kind === 'new').length).toBeLessThanOrEqual(2);
  });

  it('sure + wrong → error-bank row and a re-ask step in a different context (§26.4)', async () => {
    const repos = await DexieRepos.open(freshIdb());
    const r = new SeedRunner(repos, sched, clock, seededRng(5));
    await r.ensureContent(LANG, 'v1', async () => ({ units, contexts }));
    const { steps } = await r.plan({ profileId: 'p1', lang: LANG, minutes: 5, profile: 'grow', supportLangs: ['en'] });
    const multi = steps.find((s) => contexts.filter((c) => c.unitIds[0] === s.task.unitId && !c.heldOut).length >= 2)!;
    t += 20_000;
    const wrong = await r.submit({ step: multi, pack, profileId: 'p1', sessionId: 's9', profile: 'grow', response: 'zzz', confidence: 'sure', rtMs: 7000, hintsUsed: 0 });
    expect(wrong.event.misconception).toBe(true);
    expect(wrong.reask).toBeDefined();
    expect(wrong.reask!.task.unitId).toBe(multi.task.unitId);
    expect(wrong.reask!.task.contextId).not.toBe(multi.task.contextId);
    expect(wrong.reask!.intro).toBeUndefined();
    const bank = await (await repos.lang(LANG)).listErrorBank('p1');
    expect(bank).toEqual([expect.objectContaining({ unitId: multi.task.unitId, source: 'review', original: 'zzz', occurrences: 1 })]);
    t += 20_000;
    const unsure = await r.submit({ step: wrong.reask!, pack, profileId: 'p1', sessionId: 's9', profile: 'grow', response: 'zzz', confidence: 'unsure', rtMs: 7000, hintsUsed: 0 });
    expect(unsure.reask).toBeUndefined();
    expect(await (await repos.lang(LANG)).listErrorBank('p1')).toHaveLength(1);
    // "I don't know" stays available on the re-ask: an empty, unsure answer is a plain miss (Again), no further re-ask
    expect(wrong.reask!.reask).toBe(true);
    t += 20_000;
    const dontKnow = await r.submit({ step: wrong.reask!, pack, profileId: 'p1', sessionId: 's9', profile: 'grow', response: '', confidence: 'unsure', rtMs: 3000, hintsUsed: 0 });
    expect(dontKnow.check.correct).toBe(false);
    expect(dontKnow.event.rating).toBe(1);
    expect(dontKnow.reask).toBeUndefined();
  });

  it('§26.1: new grammar gets a pretest and 2 notice items in other contexts; their events never schedule', async () => {
    const repos = await DexieRepos.open(freshIdb());
    const r = new SeedRunner(repos, sched, clock, seededRng(6));
    await r.ensureContent(LANG, 'v1', async () => ({ units, contexts }));
    const { steps } = await r.plan({ profileId: 'p1', lang: LANG, minutes: 5, profile: 'grow', supportLangs: ['en'] });
    const g = steps.find((s) => s.intro?.kind === 'grammar')!;
    expect(g.pretest).toBeDefined();
    expect(g.pretest!.contextId).not.toBe(g.task.contextId);
    expect(g.notice).toHaveLength(2);
    for (const n of g.notice!) {
      expect(n.contextId).not.toBe(g.task.contextId);
      expect(n.span[1]).toBeGreaterThan(n.span[0]);
      expect(n.meaning).not.toBe('');
    }
    t += 10_000;
    const pre = await r.pretest({ step: g, pack, profileId: 'p1', sessionId: 's7', response: g.pretest!.expected[0]!, confidence: 'sure', rtMs: 5000 });
    expect(pre).toMatchObject({ correct: true, collapse: true, check: { correct: true }, expected: g.pretest!.expected });
    t += 1000;
    await r.notice({ step: g, pack, notice: g.notice![0]!, hit: true, profileId: 'p1', sessionId: 's7', rtMs: 3000 });
    t += 1000;
    // learner check 9 Dec 2026: the verdict line needs the right answer even after "I don't know"
    const dunno = await r.pretest({ step: g, pack, profileId: 'p1', sessionId: 's7', response: null, rtMs: 1000 });
    expect(dunno).toMatchObject({ correct: false, expected: g.pretest!.expected });
    expect(dunno.check).toBeUndefined();
    const repo = await repos.lang(LANG);
    const ev = await repo.listEvents('p1');
    expect(ev.map((e) => [e.kind, e.facet, e.evidenceWeight])).toEqual([['pretest', 'W', 0.3], ['exposure', 'R', 0.15], ['pretest', 'W', 0.3]]);
    expect(await repo.listCards('p1')).toEqual([]);
    // ADR-0059 help ladder on the guess-first card: a guess after "Show the pattern" records the hint, stays
    // evidence-only (weight 0.3, no card) and never collapses the explanation
    t += 1000;
    const hinted = await r.pretest({ step: g, pack, profileId: 'p1', sessionId: 's7', response: g.pretest!.expected[0]!, confidence: 'sure', rtMs: 4000, hintsUsed: 1 });
    expect(hinted).toMatchObject({ correct: true, collapse: false });
    const last = (await repo.listEvents('p1')).at(-1)!;
    expect([last.kind, last.hintsUsed, last.evidenceWeight, last.masteryEligible]).toEqual(['pretest', 1, 0.3, false]);
    expect(await repo.listCards('p1')).toEqual([]);
  });

  it('§14: second fail in a session offers a rescue once; a saved hook returns a re-test and shows on later tasks; park', async () => {
    const repos = await DexieRepos.open(freshIdb());
    const r = new SeedRunner(repos, sched, clock, seededRng(8));
    await r.ensureContent(LANG, 'v1', async () => ({ units, contexts }));
    const { steps } = await r.plan({ profileId: 'p1', lang: LANG, minutes: 5, profile: 'grow', supportLangs: ['en'] });
    const st = steps[0]!;
    const sub = (resp: string) => {
      t += 20_000;
      return r.submit({ step: st, pack, profileId: 'p1', sessionId: 's10', profile: 'grow', response: resp, confidence: 'unsure', rtMs: 7000, hintsUsed: 0 });
    };
    expect((await sub('zzz')).rescue).toBeUndefined();
    expect((await sub('zzz')).rescue).toBe('offer');
    expect((await sub('zzz')).rescue).toBeUndefined();
    const repo = await repos.lang(LANG);
    expect((await repo.getCard('p1', st.task.unitId, st.task.facet))!.lapseRescueOffered).toBe(1);
    const re = await r.saveHook({ pack, profileId: 'p1', unitId: st.task.unitId, facet: st.task.facet, type: 'own', text: 'my hook', source: 'user', supportLangs: ['en'] });
    expect(re?.task.unitId).toBe(st.task.unitId);
    expect(re?.hook).toEqual({ text: 'my hook', hidden: false });
    expect(await repo.listMnemonics('p1', st.task.unitId)).toEqual([expect.objectContaining({ status: 'mine', type: 'own', source: 'user', hiddenBehindHint: false })]);
    await r.leechChoice({ pack, profileId: 'p1', unitId: st.task.unitId, facet: st.task.facet, choice: 'park', sessionId: 's10' });
    const parked = (await repo.getCard('p1', st.task.unitId, st.task.facet))!;
    expect(parked.status).toBe('parked');
    expect((await repo.listEvents('p1')).some((e) => e.kind === 'manual')).toBe(true);
    t += 8 * 86_400_000;
    await r.plan({ profileId: 'p1', lang: LANG, minutes: 5, profile: 'grow', supportLangs: ['en'] });
    expect((await repo.getCard('p1', st.task.unitId, st.task.facet))!.status).toBe('active');
  });

  it('§6.4a mini placement: ≤ 6 probe items per skill, probe events only, no cards; the level moves', async () => {
    const repos = await DexieRepos.open(freshIdb());
    const r = new SeedRunner(repos, sched, clock, seededRng(9));
    await r.ensureContent(LANG, 'v1', async () => ({ units, contexts }));
    const manifest = { ...pack.manifest, levels: [{ label: 'A1', cefrApprox: 'A1', d0: 12 }, { label: 'A2', cefrApprox: 'A2', d0: 35 }, { label: 'B1', cefrApprox: 'B1', d0: 53 }] };
    const before = await r.levels({ profileId: 'p1', lang: LANG, manifest });
    for (const skill of ['written_production', 'reading'] as const) {
      let n = 0;
      for (;;) {
        const step = await r.probeNext({ profileId: 'p1', lang: LANG, manifest, skill, sessionId: 'pl1', supportLangs: ['en'] });
        if (!step) break;
        n++;
        expect(step.task.facet).toBe(skill === 'reading' ? 'R' : 'W');
        t += 5000;
        await r.probeSubmit({ task: step.task, pack, profileId: 'p1', sessionId: 'pl1', response: step.task.expected[0]!, confidence: 'sure', rtMs: 4000 });
      }
      expect(n).toBeGreaterThan(0);
      expect(n).toBeLessThanOrEqual(6);
    }
    const repo = await repos.lang(LANG);
    const ev = await repo.listEvents('p1');
    expect(ev.every((e) => e.kind === 'probe' && e.rating === undefined && !e.masteryEligible)).toBe(true);
    expect(await repo.listCards('p1')).toEqual([]);
    const after = await r.levels({ profileId: 'p1', lang: LANG, manifest });
    expect(after.written_production.position).toBeGreaterThan(before.written_production.position);
    expect(after.reading.label).toMatch(/^≈ /);
  });

  it('Progress v1: rulers with ticks and counters; a fresh session leaves everything "learning", nothing mastered', async () => {
    const repos = await DexieRepos.open(freshIdb());
    const r = new SeedRunner(repos, sched, clock, seededRng(10));
    await r.ensureContent(LANG, 'v1', async () => ({ units, contexts }));
    const manifest = { ...pack.manifest, levels: [{ label: 'A2', cefrApprox: 'A2', d0: 35 }, { label: 'A1', cefrApprox: 'A1', d0: 12 }] };
    const empty = await r.progress({ profileId: 'p1', lang: LANG, manifest });
    expect(empty.ticks.map((x) => x.label)).toEqual(['≈ A1', '≈ A2']);
    expect(empty.summary).toEqual({ productive: { mastered: 0, needsRefresh: 0 }, receptive: { mastered: 0, needsRefresh: 0 }, learning: 0, spoken: { selfChecked: 0, verified: 0 } });
    const { steps } = await r.plan({ profileId: 'p1', lang: LANG, minutes: 2, profile: 'grow', supportLangs: ['en'] });
    for (const s of steps) {
      t += 20_000;
      await r.submit({ step: s, pack, profileId: 'p1', sessionId: 'sp', profile: 'grow', response: s.task.expected[0] ?? '', confidence: 'sure', rtMs: 7000, hintsUsed: 0 });
    }
    const after = await r.progress({ profileId: 'p1', lang: LANG, manifest });
    expect(after.summary.learning).toBe(new Set(steps.map((s) => s.task.unitId)).size);
    expect(after.summary.productive.mastered + after.summary.receptive.mastered).toBe(0);
    expect(await r.masterySummary({ profileId: 'p1', lang: LANG })).toEqual(after.summary); // ADR-0081 milestones read the same counters
    expect(after.rulers.reading.label).toMatch(/≈ A1|< /);
    // UI_SPEC §3.18 path map: every unit in curriculum order, states agree with the counters
    const path = await r.pathUnits({ profileId: 'p1', lang: LANG });
    expect(path.length).toBe(units.length);
    expect(path.map((p) => p.order)).toEqual([...path.map((p) => p.order)].sort((a, b) => a - b));
    expect(path.filter((p) => p.state === 'learning').length).toBe(after.summary.learning);
    expect(path.filter((p) => p.state === 'mastered').length).toBe(0);
  });

  it('ADR-0047 word pieces: offered for new items on screen, never in audio contexts or with the setting off; a right build is Hard 0.5, not eligible', async () => {
    const repos = await DexieRepos.open(freshIdb());
    const r = new SeedRunner(repos, sched, clock, seededRng(11));
    await r.ensureContent(LANG, 'v1', async () => ({ units, contexts }));
    const { steps } = await r.plan({ profileId: 'p1', lang: LANG, minutes: 5, profile: 'grow', supportLangs: ['en'] });
    expect(steps.length).toBeGreaterThan(0);
    for (const s of steps) {
      // comfort cap: answers needing more than PIECES_MAX_NEEDED pieces stay typed; one short word is never cut into
      // letter fragments (addendum 2) — it stays typed too
      if (!piecesFit(s.task.expected[0] ?? '') || !piecesMeaningful(s.task.expected[0] ?? '')) {
        expect(s.pieces).toBeUndefined();
        continue;
      }
      expect(s.pieces).toBeDefined();
      expect(s.pieces!.options.length).toBeGreaterThanOrEqual(3);
    }
    expect(steps.some((s) => s.pieces)).toBe(true);
    // deterministic for a seed
    const repos2 = await DexieRepos.open(freshIdb());
    const r2 = new SeedRunner(repos2, sched, clock, seededRng(11));
    await r2.ensureContent(LANG, 'v1', async () => ({ units, contexts }));
    expect((await r2.plan({ profileId: 'p1', lang: LANG, minutes: 5, profile: 'grow', supportLangs: ['en'] })).steps.map((s) => s.pieces)).toEqual(steps.map((s) => s.pieces));
    expect((await r2.plan({ profileId: 'p1', lang: LANG, minutes: 5, profile: 'grow', supportLangs: ['en'], context: 'car' })).steps.every((s) => !s.pieces)).toBe(true);
    await repos2.core.putSetting({ profileId: 'p1', key: 'offerPieces', value: false, updatedAt: t });
    expect((await r2.plan({ profileId: 'p1', lang: LANG, minutes: 5, profile: 'grow', supportLangs: ['en'] })).steps.every((s) => !s.pieces)).toBe(true);

    const s0 = steps.find((s) => s.pieces)!;
    t += 20_000;
    const ok = await r.submit({ step: s0, pack, profileId: 'p1', sessionId: 'sp1', profile: 'grow', response: s0.task.expected[0]!, confidence: 'sure', rtMs: 3000, hintsUsed: 0, format: 'pieces' });
    expect(ok.check.correct).toBe(true);
    expect(ok.event).toMatchObject({ taskFormat: 'pieces', rating: 2, evidenceWeight: 0.5, masteryEligible: false });
    // a sure-but-wrong build is a misconception; its re-ask is offered pieces again (when it fits the comfort cap)
    let s1 = s0;
    let wrong: Awaited<ReturnType<typeof r.submit>> | undefined;
    for (const cand of steps.filter((s) => s !== s0 && s.pieces)) {
      t += 20_000;
      const res = await r.submit({ step: cand, pack, profileId: 'p1', sessionId: 'sp1', profile: 'grow', response: 'zzz', confidence: 'sure', rtMs: 3000, hintsUsed: 0, format: 'pieces' });
      expect(res.event).toMatchObject({ taskFormat: 'pieces', rating: 1, evidenceWeight: 1, misconception: true });
      const seg = res.reask?.task.checkWith === 'pack' ? pack.text.segmentWords : undefined;
      if (res.reask && piecesFit(res.reask.task.expected[0] ?? '') && piecesMeaningful(res.reask.task.expected[0] ?? '', seg)) {
        s1 = cand;
        wrong = res;
        break;
      }
    }
    expect(wrong?.reask?.pieces).toBeDefined();
    const fixed = await r.override({ step: s1, result: wrong!, pack, sessionId: 'sp1', profile: 'grow' });
    expect(fixed.event).toMatchObject({ taskFormat: 'pieces', rating: 2, masteryEligible: false });
    // typing stays the default: a typed answer on a step with pieces is a normal typed recall
    const s2 = steps.find((s) => s !== s0 && s !== s1);
    if (s2) {
      t += 20_000;
      const typed = await r.submit({ step: s2, pack, profileId: 'p1', sessionId: 'sp1', profile: 'grow', response: s2.task.expected[0]!, confidence: 'sure', rtMs: 7000, hintsUsed: 0 });
      expect(typed.event.taskFormat).toBe('typedShort');
    }
    // reviews: pieces only while stability < 2 days
    const repo = await repos.lang(LANG);
    const cards = await repo.listCards('p1');
    t += 3 * 86_400_000;
    const later = await r.plan({ profileId: 'p1', lang: LANG, minutes: 5, profile: 'grow', supportLangs: ['en'] });
    const reviews = later.steps.filter((x) => !x.intro && !x.audit);
    expect(reviews.length).toBeGreaterThan(0);
    for (const st of reviews) {
      const c = cards.find((x) => x.unitId === st.task.unitId && x.facet === st.task.facet)!;
      expect(!!st.pieces).toBe(c.stability < 2);
    }
  });

  it('Library statuses: every course unit "new" before practice; after a session the same units as Progress are "learning"', async () => {
    const repos = await DexieRepos.open(freshIdb());
    const r = new SeedRunner(repos, sched, clock, seededRng(11));
    await r.ensureContent(LANG, 'v1', async () => ({ units, contexts }));
    const before = await r.unitStatuses({ profileId: 'p1', lang: LANG });
    expect(Object.keys(before).length).toBe(units.length);
    expect(new Set(Object.values(before))).toEqual(new Set(['new']));
    const { steps } = await r.plan({ profileId: 'p1', lang: LANG, minutes: 2, profile: 'grow', supportLangs: ['en'] });
    for (const s of steps) {
      t += 20_000;
      await r.submit({ step: s, pack, profileId: 'p1', sessionId: 'sl', profile: 'grow', response: s.task.expected[0] ?? '', confidence: 'sure', rtMs: 7000, hintsUsed: 0 });
    }
    const after = await r.unitStatuses({ profileId: 'p1', lang: LANG });
    const learning = Object.entries(after).filter(([, v]) => v === 'learning').map(([k]) => k);
    expect(new Set(learning)).toEqual(new Set(steps.map((s) => s.task.unitId)));
    const prog = await r.progress({ profileId: 'p1', lang: LANG, manifest: pack.manifest });
    expect(prog.summary.learning).toBe(learning.length);
  });

  it('ADR-0094 cities open after a fixed count: the start is the first placement, the count is the course units met since; a moving level estimate changes neither', async () => {
    const repos = await DexieRepos.open(freshIdb());
    const r = new SeedRunner(repos, sched, clock, seededRng(12));
    await r.ensureContent(LANG, 'v1', async () => ({ units, contexts }));
    t = Date.UTC(2027, 0, 5, 9); // after the day the rule began (CITY_RULE_FROM)
    const manifest = { ...pack.manifest, levels: [{ label: 'A1', cefrApprox: 'A1', d0: 12 }, { label: 'A2', cefrApprox: 'A2', d0: 35 }, { label: 'B1', cefrApprox: 'B1', d0: 53 }] };
    const open = (beforeSession?: string) => r.cityOpening({ profileId: 'p1', lang: LANG, manifest, ...(beforeSession !== undefined ? { beforeSession } : {}) });
    const fresh = await open();
    expect(fresh).toEqual({ startLevel: (await r.levels({ profileId: 'p1', lang: LANG, manifest })).reading.position, progress: 0, unit: 'mixed' });
    // the first placement is the learner's start: it moves the starting level, never the count
    for (const skill of ['written_production', 'reading'] as const) {
      for (;;) {
        const step = await r.probeNext({ profileId: 'p1', lang: LANG, manifest, skill, sessionId: 'pl1', supportLangs: ['en'] });
        if (!step) break;
        t += 5000;
        await r.probeSubmit({ task: step.task, pack, profileId: 'p1', sessionId: 'pl1', response: step.task.expected[0]!, confidence: 'sure', rtMs: 4000 });
      }
    }
    const placed = await open();
    expect(placed.startLevel).toBeGreaterThan(fresh.startLevel);
    expect(placed.progress).toBe(0);
    // a lesson: every unit it touches is counted once; the stamp moment's "before" leaves this session out
    const { steps } = await r.plan({ profileId: 'p1', lang: LANG, minutes: 2, profile: 'grow', supportLangs: ['en'] });
    for (const s of steps) {
      t += 20_000;
      await r.submit({ step: s, pack, profileId: 'p1', sessionId: 'sg', profile: 'grow', response: s.task.expected[0] ?? '', confidence: 'sure', rtMs: 7000, hintsUsed: 0 });
    }
    const touched = new Set(steps.map((s) => s.task.unitId));
    const after = await open();
    expect(after.progress).toBe(touched.size);
    expect(after.progress).toBeGreaterThan(0);
    expect(after.startLevel).toBe(placed.startLevel);
    expect(await open('sg')).toEqual(placed);
    // a bad lesson (the level estimate may move either way): the opening's start does not move and the count never falls
    t += 86_400_000;
    const bad = await r.plan({ profileId: 'p1', lang: LANG, minutes: 2, profile: 'grow', supportLangs: ['en'] });
    for (const s of bad.steps) {
      t += 20_000;
      await r.submit({ step: s, pack, profileId: 'p1', sessionId: 'sb', profile: 'grow', response: 'zzz', confidence: 'sure', rtMs: 7000, hintsUsed: 0 });
    }
    const later = await open();
    expect(bad.steps.length).toBeGreaterThan(0);
    expect(later.startLevel).toBe(placed.startLevel);
    expect(later.progress).toBeGreaterThanOrEqual(after.progress);
    // the same estimate as before this session is what the old "before" read
    const noEvidence = await new SeedRunner(await DexieRepos.open(freshIdb()), sched, clock, seededRng(13)).levels({ profileId: 'p1', lang: LANG, manifest: pack.manifest });
    expect((await r.levels({ profileId: 'p1', lang: LANG, manifest: pack.manifest, beforeSession: 'sg' })).reading.position).toBeLessThanOrEqual(noEvidence.reading.position + 200);
  });

  it('ADR-0094 an existing tester keeps what their level opened: evidence from before the rule began is the start, nothing is counted twice', async () => {
    const repos = await DexieRepos.open(freshIdb());
    const r = new SeedRunner(repos, sched, clock, seededRng(14));
    await r.ensureContent(LANG, 'v1', async () => ({ units, contexts }));
    t = Date.UTC(2026, 11, 10, 9); // before CITY_RULE_FROM
    const { steps } = await r.plan({ profileId: 'p1', lang: LANG, minutes: 2, profile: 'grow', supportLangs: ['en'] });
    for (const s of steps) {
      t += 20_000;
      await r.submit({ step: s, pack, profileId: 'p1', sessionId: 'old', profile: 'grow', response: s.task.expected[0] ?? '', confidence: 'sure', rtMs: 7000, hintsUsed: 0 });
    }
    const oldUnits = new Set(steps.map((s) => s.task.unitId));
    t = Date.UTC(2027, 0, 5, 9);
    const o = await r.cityOpening({ profileId: 'p1', lang: LANG, manifest: pack.manifest });
    expect(o.progress).toBe(0);
    // their start level is the estimate their old evidence gave: exactly what the old rule would have used
    expect(o.startLevel).toBe((await r.levels({ profileId: 'p1', lang: LANG, manifest: pack.manifest })).reading.position);
    const next = await r.plan({ profileId: 'p1', lang: LANG, minutes: 2, profile: 'grow', supportLangs: ['en'] });
    for (const s of next.steps) {
      t += 20_000;
      await r.submit({ step: s, pack, profileId: 'p1', sessionId: 'new', profile: 'grow', response: s.task.expected[0] ?? '', confidence: 'sure', rtMs: 7000, hintsUsed: 0 });
    }
    expect((await r.cityOpening({ profileId: 'p1', lang: LANG, manifest: pack.manifest })).progress).toBe(new Set(next.steps.map((s) => s.task.unitId).filter((id) => !oldUnits.has(id))).size);
  });
});

