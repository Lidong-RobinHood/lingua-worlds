// ALGORITHMS §12 commute MVP (M2b): wires the pure EpisodePlanner to the repositories.
// Drills = reviewed cards whose facet has an audio prompt (§12 filter) and a practice context with a clip.
// Audio evidence: self_report 'again' / 'knew' (rating 1 / 2) or exposure (no rating); mode 'audio';
// never mastery-eligible; event before card in one transaction (golden rule 5).
import type { FacetCode, Profile } from '../model/enums';
import type { ReviewEvent } from '../model/events';
import type { CardRow, FloorReport } from '../model/rows';
import { ContentUnavailable, isContentUnavailable } from '../ports/content';
import type { Clock, Rng } from '../ports/platform';
import type { Repos } from '../ports/repositories';
import { evaluate, type Grade } from '../scheduler/EvidenceService';
import { snap, type SchedulerService } from '../scheduler/SchedulerService';
import { isHeldOutFor } from '../engine/ContextRotator';
import { ENGINE_PARAMS_VERSION } from '../config/defaults';
import { uuidv7 } from '../util/ids';
import { chapterOutcome, planEpisode, recapOutcome, type Cadence, type ChapterAction, type ChapterOutcome, type DrillSource, type EpisodeContext, type EpisodeMinutes, type EpisodePlan } from './EpisodePlanner';
import type { FloorContent } from './SessionBuilder';

/** §12: L/S/D/A/C, plus cards with an audio prompt (`hasAudioPrompt`): in the MVP's TL-only render, R and W
 *  qualify through their context's TL clip (listen → answer in your head → hear it again). */
export const AUDIO_FACETS: readonly FacetCode[] = ['L', 'S', 'D', 'A', 'C', 'R', 'W'];
const MAX_POOL = 400;

export interface Episode {
  sessionId: string;
  profileId: string;
  lang: string;
  startedAt: number;
  plan: EpisodePlan;
}
export interface RecapItem {
  unitId: string;
  facet: FacetCode;
  contextId: string;
}

export class CommuteService {
  constructor(
    private readonly repos: Repos,
    private readonly sched: SchedulerService,
    private readonly clock: Clock,
    private readonly rng: Rng,
  ) {}

  private async deviceId(): Promise<string> {
    let id = await this.repos.core.getMeta<string>('deviceId');
    if (!id) {
      id = uuidv7(this.clock, this.rng);
      await this.repos.core.setMeta('deviceId', id);
    }
    return id;
  }

  /** Drill sources: due first, then lowest stability; one practice context with audio each (least recently heard). */
  async sources(profileId: string, lang: string): Promise<DrillSource[]> {
    const repo = await this.repos.lang(lang);
    const now = this.clock.now().getTime();
    const cards = (await repo.listCards(profileId))
      .filter((c) => c.status === 'active' && c.reps > 0 && AUDIO_FACETS.includes(c.facet) && !(c.parkedUntil && c.parkedUntil > now))
      .sort((a, b) => Number(b.due <= now) - Number(a.due <= now) || a.due - b.due || a.stability - b.stability)
      .slice(0, MAX_POOL);
    const out: DrillSource[] = [];
    // ADR-0097: the pieces of the pool's units in one batch, quietly; offline the units on the device are used, and only when
    // none fits is the calm "needs internet" raised
    await repo.warmUnits(cards.map((c) => c.unitId)).catch(() => undefined);
    let blocked = false;
    for (const c of cards) {
      let all;
      try {
        all = await repo.contextsForUnit(c.unitId);
      } catch (e) {
        if (!isContentUnavailable(e)) throw e;
        blocked = true;
        continue;
      }
      const ctxs = all.filter((x) => x.audio && !isHeldOutFor(x, c.unitId));
      if (!ctxs.length) continue;
      const seen = new Map((await repo.listContextsSeen(profileId, c.unitId)).map((s) => [s.contextId, s.lastShownAt]));
      const pick = [...ctxs].sort((a, b) => (seen.get(a.id) ?? 0) - (seen.get(b.id) ?? 0))[0]!;
      out.push({ unitId: c.unitId, facet: c.facet, contextId: pick.id, clip: { hash: pick.audio!.clipHash, durMs: pick.audio!.durMs }, stability: c.stability, reps: c.reps });
    }
    if (!out.length && blocked) throw new ContentUnavailable('commute');
    return out;
  }

  async plan(i: { profileId: string; lang: string; minutes: EpisodeMinutes; ctx: EpisodeContext; cadence: Cadence; floor: FloorContent }): Promise<Episode> {
    const items = await this.sources(i.profileId, i.lang);
    const plan = planEpisode({ minutes: i.minutes, ctx: i.ctx, cadence: i.cadence, items, floor: i.floor, rng: this.rng.fork('episode') });
    return { sessionId: uuidv7(this.clock, this.rng), profileId: i.profileId, lang: i.lang, startedAt: this.clock.now().getTime(), plan };
  }

  /** A Media Session / on-screen action on a chapter → its outcome; the evidence is recorded before returning. */
  async action(i: { episode: Episode; chapterId: string; action: ChapterAction; atMs: number; profile: Profile }): Promise<ChapterOutcome> {
    const ch = i.episode.plan.chapters.find((c) => c.id === i.chapterId);
    if (!ch) return {};
    const out = chapterOutcome({ chapter: ch, action: i.action, atMs: i.atMs, grading: i.episode.plan.grading });
    if (out.event && ch.unitId && ch.facet && ch.contextId) {
      await this.record(i.episode, { unitId: ch.unitId, facet: ch.facet, contextId: ch.contextId }, out.event.kind === 'exposure' ? undefined : out.event.selfReport, i.profile);
    }
    return out;
  }

  /** §12 recap: the episode's drilled items, once each, in first-heard order. */
  async recapItems(ep: Episode): Promise<RecapItem[]> {
    const seen = new Set<string>();
    const out: RecapItem[] = [];
    for (const c of ep.plan.chapters) {
      if (c.kind !== 'drill' || !c.unitId || !c.facet || !c.contextId) continue;
      const k = `${c.unitId}|${c.facet}`;
      if (seen.has(k)) continue;
      seen.add(k);
      out.push({ unitId: c.unitId, facet: c.facet, contextId: c.contextId });
    }
    return out;
  }

  async recap(i: { episode: Episode; choices: { item: RecapItem; choice: 'knew' | 'notYet' | undefined }[]; profile: Profile }): Promise<void> {
    for (const { item, choice } of i.choices) {
      const ev = recapOutcome(choice);
      if (ev) await this.record(i.episode, item, ev.selfReport, i.profile);
    }
  }

  async finish(i: { episode: Episode; endedEarly: boolean; floor?: FloorReport }): Promise<void> {
    const now = this.clock.now();
    const planned = i.episode.plan.minutes;
    await this.repos.core.putSession({
      id: i.episode.sessionId,
      profileId: i.episode.profileId,
      dayKey: this.clock.localDayKey(new Date(i.episode.startedAt)),
      startedAt: i.episode.startedAt,
      endedAt: now.getTime(),
      plannedMinutes: planned,
      actualMinutes: Math.round((now.getTime() - i.episode.startedAt) / 60_000),
      context: i.episode.plan.ctx === 'home' ? 'home' : i.episode.plan.ctx,
      mode: 'audio',
      langs: [i.episode.lang],
      soundOff: false,
      blocks: [],
      floor: i.floor ?? i.episode.plan.floor,
      explanation: [],
      completed: !i.endedEarly,
      endedEarly: i.endedEarly,
      engineParamsVersion: ENGINE_PARAMS_VERSION,
    });
  }

  private async record(ep: Episode, it: RecapItem, selfReport: 'again' | 'knew' | undefined, profile: Profile): Promise<void> {
    const repo = await this.repos.lang(ep.lang);
    const card = await repo.getCard(ep.profileId, it.unitId, it.facet);
    if (!card) return;
    const now = this.clock.now();
    const grade: Grade = selfReport
      ? { kind: 'self_report', facet: it.facet, taskFormat: 'spoken', selfReport, correct: selfReport === 'knew', partial: null, confidence: 'unsure', rtMs: 0, hintsUsed: 0, replays: 0, overridden: false, mode: 'audio' }
      : { kind: 'exposure', facet: it.facet, taskFormat: 'spoken', correct: false, partial: null, confidence: 'unsure', rtMs: 0, hintsUsed: 0, replays: 0, overridden: false, mode: 'audio' };
    const ev = evaluate(grade, 'normal', { sttCheckPassed: false });
    const dr = this.sched.retentionFor(profile, it.facet, 'ok');
    const applied = ev.rating !== undefined ? this.sched.apply(card, ev.rating, now, dr) : undefined;
    const event: ReviewEvent = {
      id: uuidv7(this.clock, this.rng),
      profileId: ep.profileId,
      lang: ep.lang,
      ts: now.getTime(),
      dayKey: this.clock.localDayKey(now),
      sessionId: ep.sessionId,
      deviceId: await this.deviceId(),
      kind: selfReport ? 'self_report' : 'exposure',
      unitId: it.unitId,
      facet: it.facet,
      taskType: 'audio-drill',
      contextId: it.contextId,
      heldOut: false,
      mode: 'audio',
      pickerContext: ep.plan.ctx,
      cueMode: 'audio',
      ...(selfReport ? { response: { selfReport } } : {}),
      ...(ev.rating !== undefined ? { rating: ev.rating } : {}),
      evidenceWeight: ev.weight,
      masteryEligible: false,
      ...(applied ? { fsrsBefore: snap(card), fsrsAfter: snap(applied.next), retrievabilityAtReview: applied.r } : {}),
      schedulerVersion: card.schedulerVersion,
      ...(applied ? { desiredRetention: dr } : {}),
    };
    const cards: CardRow[] = applied ? [applied.next] : [];
    await repo.recordReview(event, cards);
    const prev = (await repo.listContextsSeen(ep.profileId, it.unitId)).find((s) => s.contextId === it.contextId && s.facet === it.facet);
    await repo.putContextSeen({ profileId: ep.profileId, unitId: it.unitId, contextId: it.contextId, facet: it.facet, lastShownAt: now.getTime(), count: (prev?.count ?? 0) + 1, lastResult: selfReport === 'again' ? 'fail' : 'ok' });
  }
}
