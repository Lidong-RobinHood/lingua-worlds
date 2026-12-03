// M1 session service (ROADMAP M1): wires SeedSession's pure functions to the repositories.
// Content load, plan, task queue, submit (event before card, one transaction), "I was right", session row.
import type { FacetCode, Profile } from '../model/enums';
import type { ReviewEvent } from '../model/events';
import type { CardRow, ContentContextRow, ContentUnitRow, SessionRow } from '../model/rows';
import type { CheckMode, CheckResult, LanguagePack } from '../ports/pack';
import type { Clock, Rng } from '../ports/platform';
import type { LangRepo, Repos } from '../ports/repositories';
import type { SchedulerService } from '../scheduler/SchedulerService';
import { ENGINE_PARAMS_VERSION } from '../config/defaults';
import { normaliseGloss } from '../engine/answerCheck';
import { uuidv7 } from '../util/ids';
import { unlockAfterApply } from '../scheduler/FacetService';
import { overconfidenceFrom } from '../scheduler/EvidenceService';
import {
  buildRecallTask,
  entryFacet,
  gradeRecall,
  introduceUnit,
  pickContext,
  planSeedSession,
  voidEvent,
  type AnswerInput,
  type RecallTask,
  type SeedUnit,
} from './SeedSession';

/** Content unit row → the M1 engine view. */
export function seedUnitOf(row: ContentUnitRow): SeedUnit {
  const j = (row.json ?? {}) as { record?: Record<string, unknown>; order?: number };
  const rec = j.record ?? {};
  const reg = rec.register as { recognitionOnly?: boolean } | undefined;
  return {
    id: row.id,
    kind: row.kind,
    order: typeof j.order === 'number' ? j.order : row.difficulty,
    ...(rec.glosses ? { glosses: rec.glosses as Record<string, string> } : {}),
    ...(typeof rec.form === 'string' ? { form: rec.form } : {}),
    ...(typeof rec.meaning === 'string' ? { meaning: rec.meaning } : {}),
    ...(typeof rec.active === 'boolean' ? { active: rec.active } : {}),
    ...(reg?.recognitionOnly ? { recognitionOnly: true } : {}),
  };
}

/** Text shown when a unit is met for the first time (grammar: form + meaning; lexeme: lemma + reading + gloss). */
export function introOf(row: ContentUnitRow, supportLangs: string[]): { headline: string; reading?: string; meaning: string; meaningLang: string } {
  const rec = ((row.json ?? {}) as { record?: Record<string, unknown> }).record ?? {};
  const glosses = (rec.glosses ?? {}) as Record<string, string>;
  const meaningLang = supportLangs.find((l) => glosses[l]) ?? Object.keys(glosses)[0] ?? '';
  const meaning = glosses[meaningLang] ?? (typeof rec.meaning === 'string' ? rec.meaning : '');
  const headline = String(rec.form ?? rec.lemma ?? row.id);
  const reading = typeof rec.reading === 'string' && rec.reading !== headline ? rec.reading : undefined;
  return { headline, ...(reading ? { reading } : {}), meaning, meaningLang };
}

/** Meaning recall (R): any gloss alternative, accents folded; a whole-word alternative inside the answer counts. */
export function checkGloss(response: string, alternatives: string[]): CheckResult {
  const r = normaliseGloss(response);
  if (!r.strict) return { correct: false, partial: null, errorTags: [] };
  const words = ` ${r.folded} `;
  for (const alt of alternatives) {
    const a = normaliseGloss(alt);
    if (!a.strict) continue;
    if (a.strict === r.strict) return { correct: true, partial: null, acceptedAs: alt, errorTags: [] };
    if (a.folded === r.folded || words.includes(` ${a.folded} `)) return { correct: true, partial: null, acceptedAs: alt, errorTags: [] };
  }
  return { correct: false, partial: null, errorTags: [] };
}

export interface SessionStep {
  task: RecallTask;
  /** Present when the unit is new: show the intro, then create its cards on the first submit. */
  intro?: SeedUnit;
}

export interface SubmitResult {
  check: CheckResult;
  event: ReviewEvent;
  cardBefore: CardRow;
  cardAfter: CardRow;
  expected: string;
}

export class SeedRunner {
  constructor(
    private readonly repos: Repos,
    private readonly sched: SchedulerService,
    private readonly clock: Clock,
    private readonly rng: Rng,
  ) {}

  /** Replaces c_* when the bundled content version differs (DATA_MODEL §3.1). */
  async ensureContent(lang: string, version: string, load: () => Promise<{ units: ContentUnitRow[]; contexts: ContentContextRow[] }>): Promise<boolean> {
    const repo = await this.repos.lang(lang);
    const meta = await repo.contentMeta();
    if (meta?.packVersion === version) return false;
    const { units, contexts } = await load();
    await repo.replaceContent({ units, contexts, meta: { packVersion: version, loadedAt: this.clock.now().getTime() } });
    return true;
  }

  async deviceId(): Promise<string> {
    let id = await this.repos.core.getMeta<string>('deviceId');
    if (!id) {
      id = uuidv7(this.clock, this.rng);
      await this.repos.core.setMeta('deviceId', id);
    }
    return id;
  }

  /** Builds the queue for one language: due reviews first, then new units in curriculum order. */
  async plan(args: { profileId: string; lang: string; minutes: number; profile: Profile; supportLangs: string[]; calibrationLangs?: string[] }): Promise<{ steps: SessionStep[]; estSec: number; explicitConfidence: boolean }> {
    const repo = await this.repos.lang(args.lang);
    const now = this.clock.now();
    const today = this.clock.localDayKey(now);
    const [rows, cards] = await Promise.all([repo.listUnits(), repo.listCards(args.profileId)]);
    const units = rows.map(seedUnitOf);
    const byId = new Map(units.map((u) => [u.id, u]));
    const newToday = new Set(cards.filter((c) => c.introducedAt !== undefined && this.clock.localDayKey(new Date(c.introducedAt)) === today).map((c) => c.unitId)).size;
    const plan = planSeedSession({ units, cards, now, minutes: args.minutes, profile: args.profile, newToday });
    const steps: SessionStep[] = [];
    const rng = this.rng.fork('ctx');
    for (const c of plan.reviews) {
      const u = byId.get(c.unitId);
      const t = u && (await this.taskFor(repo, args.profileId, u, c.facet, args.supportLangs, rng));
      if (t) steps.push({ task: t });
    }
    for (const u of plan.newUnits) {
      const t = await this.taskFor(repo, args.profileId, u, entryFacet(u), args.supportLangs, rng);
      if (t) steps.push({ task: t, intro: u });
    }
    return { steps, estSec: plan.estSec, explicitConfidence: await this.explicitConfidence(args.profileId, args.calibrationLangs ?? [args.lang]) };
  }

  private async taskFor(repo: LangRepo, profileId: string, u: SeedUnit, facet: FacetCode, supportLangs: string[], rng: Rng): Promise<RecallTask | undefined> {
    const [contexts, seen] = await Promise.all([repo.contextsForUnit(u.id), repo.listContextsSeen(profileId, u.id)]);
    const ctx = pickContext(contexts, seen, facet, rng);
    return ctx ? buildRecallTask(u, facet, ctx, supportLangs) : undefined;
  }

  /** Checks the answer with the pack (TL) or the gloss normaliser (meaning recall). */
  check(task: RecallTask, pack: LanguagePack, response: string, mode: CheckMode = 'lenient'): CheckResult {
    if (task.checkWith === 'pack') return pack.check.check(response, { forms: task.expected, unitId: task.unitId, facet: task.facet }, { mode });
    return checkGloss(response, task.expected);
  }

  async submit(args: {
    step: SessionStep;
    pack: LanguagePack;
    profileId: string;
    sessionId: string;
    profile: Profile;
    response: string;
    confidence: 'sure' | 'unsure';
    rtMs: number;
    hintsUsed: number;
    mode?: CheckMode;
  }): Promise<SubmitResult> {
    const { step, pack } = args;
    const lang = pack.manifest.lang;
    const repo = await this.repos.lang(lang);
    const now = this.clock.now();
    let introduced: CardRow[] = [];
    let card = await repo.getCard(args.profileId, step.task.unitId, step.task.facet);
    if (!card && step.intro) {
      introduced = introduceUnit(step.intro, args.profileId, now);
      card = introduced.find((c) => c.facet === step.task.facet)!;
    }
    if (!card) throw new Error(`no card for ${step.task.unitId}/${step.task.facet}`);
    const check = this.check(step.task, pack, args.response, args.mode);
    const answer: AnswerInput = {
      correct: check.correct,
      partial: check.partial,
      confidence: args.confidence,
      rtMs: args.rtMs,
      hintsUsed: args.hintsUsed,
      overridden: false,
      responseText: args.response,
      errorTags: check.errorTags,
    };
    const deviceId = await this.deviceId();
    const g = gradeRecall({ task: step.task, card, answer, sched: this.sched, clock: this.clock, rng: this.rng, lang, deviceId, sessionId: args.sessionId, profile: args.profile });
    const others = introduced.filter((c) => c.facet !== step.task.facet);
    // §2.3: a card that reached the unlock stability makes its locked target facets `ready` (same transaction).
    const unitCards = introduced.length ? introduced : (await repo.listCards(args.profileId)).filter((c) => c.unitId === step.task.unitId);
    const unit = step.intro ?? (await this.unitOf(repo, step.task.unitId));
    const unlocked = unit ? unlockAfterApply(unit, g.card, unitCards, now, {}) : [];
    const merged = [...others.filter((o) => !unlocked.some((u) => u.facet === o.facet)), ...unlocked];
    await repo.recordReview(g.event, [g.card, ...merged]);
    const prevSeen = (await repo.listContextsSeen(args.profileId, step.task.unitId)).find((s) => s.contextId === step.task.contextId && s.facet === step.task.facet);
    await repo.putContextSeen({
      profileId: args.profileId,
      unitId: step.task.unitId,
      contextId: step.task.contextId,
      facet: step.task.facet,
      lastShownAt: now.getTime(),
      count: (prevSeen?.count ?? 0) + 1,
      lastResult: check.correct ? 'ok' : 'fail',
    });
    return { check, event: g.event, cardBefore: card, cardAfter: g.card, expected: step.task.expected[0] ?? '' };
  }

  /** "I was right" (UI_SPEC §3.3): void the event, re-grade from the earlier card as an override. */
  async override(args: { step: SessionStep; result: SubmitResult; pack: LanguagePack; sessionId: string; profile: Profile }): Promise<SubmitResult> {
    const lang = args.pack.manifest.lang;
    const repo = await this.repos.lang(lang);
    const v = voidEvent(args.result.event, this.clock, this.rng);
    await repo.recordReview(v, []);
    const answer: AnswerInput = {
      correct: true,
      partial: null,
      confidence: args.result.event.confidence ?? 'sure',
      rtMs: args.result.event.rtMs ?? 0,
      hintsUsed: args.result.event.hintsUsed ?? 0,
      overridden: true,
      responseText: args.result.event.response?.text ?? '',
      errorTags: [],
    };
    const g = gradeRecall({
      task: args.step.task,
      card: args.result.cardBefore,
      answer,
      sched: this.sched,
      clock: this.clock,
      rng: this.rng,
      lang,
      deviceId: args.result.event.deviceId,
      sessionId: args.sessionId,
      profile: args.profile,
    });
    await repo.recordReview(g.event, [g.card]);
    return { ...args.result, check: { ...args.result.check, correct: true }, event: g.event, cardAfter: g.card };
  }

  private async unitOf(repo: LangRepo, unitId: string): Promise<SeedUnit | undefined> {
    const row = await repo.getUnit(unitId);
    return row ? seedUnitOf(row) : undefined;
  }

  /** §3.4: explicit sure/unsure choice required (rolling calibration over the learner's study languages). */
  async explicitConfidence(profileId: string, langs: string[]): Promise<boolean> {
    const events = (await Promise.all(langs.map(async (l) => (await this.repos.lang(l)).listEvents(profileId)))).flat();
    return overconfidenceFrom(events).explicitRequired();
  }

  async finish(row: Omit<SessionRow, 'engineParamsVersion'>): Promise<void> {
    await this.repos.core.putSession({ ...row, engineParamsVersion: ENGINE_PARAMS_VERSION });
  }
}
