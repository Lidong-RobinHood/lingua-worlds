// ADR-0061 grammar quiz service (UI_SPEC §3.19): a round over the units the learner has met, and each answer as one
// `quiz` event written with the unit's entry card in one transaction (append-only, golden rule 5).
import type { Profile } from '../model/enums';
import type { Clock, Rng } from '../ports/platform';
import type { Repos } from '../ports/repositories';
import type { SchedulerService } from '../scheduler/SchedulerService';
import { uuidv7 } from '../util/ids';
import type { LibraryLevelBand } from '../library/Library';
import { levelUnitIds } from '../session/DrillService';
import { buildQuizRound, quizCard, quizEvent, type PackQuiz, type PackQuizItem, type QuizAnswer, type QuizQuestion } from './Quiz';

export class QuizService {
  constructor(
    private readonly repos: Repos,
    private readonly sched: SchedulerService,
    private readonly clock: Clock,
    private readonly rng: Rng,
    private readonly deviceId: () => Promise<string>,
  ) {}

  /** `level` (ADR-0064): only the met grammar units of that Library level (the Library's own level rule). */
  async build(a: { profileId: string; lang: string; quiz: PackQuiz; level?: { label: string; levels: readonly LibraryLevelBand[] } }): Promise<{ sessionId: string; questions: QuizQuestion[] }> {
    const repo = await this.repos.lang(a.lang);
    const cards = await repo.listCards(a.profileId);
    const inLevel = a.level ? new Set(levelUnitIds(await repo.listUnits(), a.level.levels, a.level.label)) : undefined;
    const met = new Set(a.quiz.items.map((it) => it.unitId).filter((u) => quizCard(cards, u) && (!inLevel || inLevel.has(u))));
    return { sessionId: uuidv7(this.clock, this.rng), questions: buildQuizRound({ quiz: a.quiz, metUnitIds: met, rng: this.rng.fork('quiz') }) };
  }

  /** One answer (the UI checks it itself with quizCorrect); without an active card any more nothing is written. */
  async answer(a: { profileId: string; lang: string; sessionId: string; profile: Profile; item: PackQuizItem; answer: QuizAnswer; rtMs: number }): Promise<void> {
    const repo = await this.repos.lang(a.lang);
    const card = quizCard(await repo.listCards(a.profileId), a.item.unitId);
    if (!card) return;
    const out = quizEvent({ item: a.item, answer: a.answer, card, sched: this.sched, clock: this.clock, rng: this.rng, lang: a.lang, deviceId: await this.deviceId(), sessionId: a.sessionId, profile: a.profile, rtMs: a.rtMs });
    await repo.recordReview(out.event, [out.card]);
  }
}
