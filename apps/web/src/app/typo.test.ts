// ADR-0070 with the real ES pack (Spanish is the proof): one slipped letter is right but weak; a slip that makes
// another word of the pack's word list (a wrong ending) stays wrong; the strict accent mode forgives nothing.
import { describe, expect, it } from 'vitest';
import { SchedulerService, SeedRunner, seededRng } from '@lw/core';
import type { Clock, RecallTask } from '@lw/core';
import { DexieRepos } from '@lw/providers';
import * as es from '@lw/pack-es';
import { freshIdb } from '../../../../packages/providers/test/helpers';

const clock: Clock = { now: () => new Date(Date.UTC(2026, 11, 10, 9)), localDayKey: (d) => d.toISOString().slice(0, 10), localHour: (d) => d.getUTCHours() };
const task = (expected: string[]): RecallTask => ({ unitId: 'es.test', facet: 'W', contextId: 'es.test#1', taskType: 'seed-cloze', text: 'x', cue: '', cueLang: 'en', situation: '', expected, checkWith: 'pack', unreviewed: true });

describe('typo tolerance with the ES word list (ADR-0070)', () => {
  it('slip → right with "mind the spelling"; another real word → wrong; strict mode → wrong', async () => {
    const runner = new SeedRunner(await DexieRepos.open(freshIdb()), new SchedulerService({ maxIntervalDays: 365, fuzz: false, shortTerm: true }), clock, seededRng(1));
    const pack = es.pack;
    await runner.loadCues(pack);
    expect(runner.check(task(['hablamos']), pack, 'hablamso')).toMatchObject({ correct: true, partial: 'minor', acceptedAs: 'hablamos', errorTags: ['TYPO'] });
    expect(runner.check(task(['habla']), pack, 'hablo')).toMatchObject({ correct: false });
    expect(runner.check(task(['habla']), pack, 'hbla')).toMatchObject({ correct: true, partial: 'minor' });
    expect(runner.check(task(['hablamos']), pack, 'hablamso', 'strict')).toMatchObject({ correct: false });
    expect(runner.check(task(['hablamos']), pack, 'hablamos')).toMatchObject({ correct: true, partial: null });
  });
});
