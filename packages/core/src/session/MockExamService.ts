// UI_SPEC §3.15 Mock-Exam room service (M6): builds the practice mock over the units the learner has met and records
// each answer as an append-only 'mock' event with NO card writes (FSRS and mastery untouched, ADR-0005).
import { LIGHT } from '../config/lightCache';
import { buildPracticeMock, mockEvent, type MockItem } from '../engine/MockExam';
import type { Clock, Rng } from '../ports/platform';
import type { Repos } from '../ports/repositories';
import { schedulerVersion } from '../scheduler/SchedulerService';
import { uuidv7 } from '../util/ids';

export class MockExamService {
  constructor(
    private readonly repos: Repos,
    private readonly clock: Clock,
    private readonly rng: Rng,
    private readonly deviceId: () => Promise<string>,
  ) {}

  async build(args: { profileId: string; lang: string; n?: number }): Promise<{ sessionId: string; items: MockItem[] }> {
    const repo = await this.repos.lang(args.lang);
    const [units, cards] = await Promise.all([repo.listUnits(), repo.listCards(args.profileId)]);
    const met = new Set(cards.map((c) => c.unitId));
    // ADR-0097: distractors come from the sentences on the device; met units that are not there yet are fetched (a bounded
    // number, quietly: offline the exam is built from what the device holds)
    const all = new Map((await repo.contextsLocal()).map((c) => [c.id, c]));
    const local = new Set([...all.values()].flatMap((c) => c.unitIds));
    const missing = [...met].filter((id) => !local.has(id)).slice(0, LIGHT.mockFetchUnits);
    if (missing.length) {
      try {
        await repo.warmUnits(missing);
        for (const c of await repo.contextsLocal()) all.set(c.id, c);
      } catch {
        /* offline: the exam uses what is here */
      }
    }
    const items = buildPracticeMock({ units, contexts: [...all.values()], metUnitIds: met, rng: this.rng.fork('mock'), ...(args.n ? { n: args.n } : {}) });
    return { sessionId: uuidv7(this.clock, this.rng), items };
  }

  /** One answer: a 'mock' event only (recordReview with no cards). Returns whether it was right. */
  async answer(args: { profileId: string; lang: string; sessionId: string; item: MockItem; choice: string; rtMs: number }): Promise<boolean> {
    const repo = await this.repos.lang(args.lang);
    const now = this.clock.now();
    const ev = mockEvent({ id: uuidv7(this.clock, this.rng), profileId: args.profileId, lang: args.lang, ts: now.getTime(), dayKey: this.clock.localDayKey(now), sessionId: args.sessionId, deviceId: await this.deviceId(), item: args.item, choice: args.choice, rtMs: args.rtMs, schedulerVersion: schedulerVersion() });
    await repo.recordReview(ev, []);
    return ev.correct === true;
  }
}
