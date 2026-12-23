// M1 session service (ROADMAP M1): wires SeedSession's pure functions to the repositories.
// Content load, plan, task queue, submit (event before card, one transaction), "I was right", session row.
import type { BacklogLevel, FacetCode, PickerContext, Profile } from '../model/enums';
import type { ReviewEvent } from '../model/events';
import type { CaptureRow, CardRow, ContentContextRow, ContentUnitRow, MasteryRow, MnemonicRow, SessionRow } from '../model/rows';
import type { CheckMode, CheckResult, LanguagePack, PackManifestLite, WordSegment } from '../ports/pack';
import type { Clock, Rng } from '../ports/platform';
import type { LangRepo, Repos } from '../ports/repositories';
import { schedulerVersion, type SchedulerService } from '../scheduler/SchedulerService';
import { ENGINE_PARAMS_VERSION, LISTEN, NOTICE_ITEMS, ONRAMP } from '../config/defaults';
import { LIGHT } from '../config/lightCache';
import type { ShardIndex } from '../ports/content';
import { onRampActive, onRampCeiling, onRampPick, sentenceTokens } from './OnRamp';
import { checkMeaning, glossAlternatives, typoMatch } from '../engine/answerCheck';
import { PIECES_MAX_NEEDED, buildPieces, piecesMeaningful, piecesOffered, piecesTokenizer, type PiecePoolEntry } from './Pieces';
import { helpLangs } from '../profile/appLanguage';
import { equivalentAnswers, isNotation, plainGloss, type PackTaskCues } from './TaskCues';
import { uuidv7 } from '../util/ids';
import { unlockAfterApply } from '../scheduler/FacetService';
import { buryAfterReview, isBuried, leakedUnits } from '../scheduler/SiblingService';
import { contextPoolStatus, isHeldOutFor, rotateContext } from '../engine/ContextRotator';
import { evidenceOnlyEvent, explanationCollapsed, firstEncounterEnabled, type NoticeTask } from './FirstEncounter';
import { needsUnseenContext } from '../engine/Misconception';
import { addError, focusCategories } from '../engine/ErrorBank';
import { practiceTrail, type TrailState } from '../fun/PracticeTrail';
import { forecastNewBudget } from '../engine/NewItemBudget';
import { auditCandidates, closeWeek, forSession, honestMasteryRate, isScreenContext, isoWeekKey, onAuditEvent, pickAuditContext, scheduleWeek, type AuditRow, type AuditStats } from '../engine/AuditService';
import { foldMastery, type FacetMastery, type UnitMasteryState } from '../engine/MasteryService';
import { levelUnitIds, libraryStatuses, type LevelPart, type LibraryLevelBand } from '../library/Library';
import { localDayStart } from '../util/day';
import { buildCleanRun, deeperPassAllowed, judgeCleanRun, needsCleanRun, probationReview, type CleanRunResult } from '../engine/ChallengeService';
import { applyKnowledgeWrites, type KnowledgeWrite } from '../engine/KnowledgeEffects';
import type { KnowledgeRow } from '../model/rows';
import { hookHidden, parkCard, rescueDecision, unparkDue } from '../engine/LapseRescue';
import { morningBonus, newWeightAt } from '../engine/EveningMorning';
import { chooseCue, cueLanguages } from '../engine/CueRotation';
import { selectNew, type FrontierUnit, type Picked } from '../engine/FrontierSelector';
import { MODEL_SKILLS, SKILL_OF, rulerFor, type ModelSkill } from '../engine/LearnerModel';
import { nextProbe, type ProbeAnswer } from '../engine/MiniPlacement';
import { progressSummary, rulerTicks, unitStates, type ProgressSummary } from '../engine/ProgressSummary';
import { buildLearnerModel, levelSeed } from '../engine/LearnerReplay';
import { backlogRatio, guardOrder, nextGuardState, remainingNewToday, type GuardState } from '../engine/Workload';
import { overconfidenceFrom } from '../scheduler/EvidenceService';
import {
  buildRecallTask,
  entryFacet,
  gradeRecall,
  introduceUnit,
  planSeedSession,
  voidEvent,
  type AnswerInput,
  type RecallTask,
  type SeedUnit,
  type SessionStep,
} from './SeedSession';
export type { SessionStep } from './SeedSession';
import { buildScreenPlan, type FloorContent, type FloorCulture, type PlanItem, type SessionPlan } from './SessionBuilder';
import { listenCard, listenEvent, openerQuestion, pickListening, withListening, type ListenContext, type ListenTask, type PackListen } from './Listening';
import { lessonTheme, type SessionTheme } from '../memory/MemoryHooks';
import { planAllocation, weekFractionOf, type Allocation } from './Allocator';
import { buildDeepPlan, deepPlanSeconds, type DeepSessionPlan } from './DeepSessionTemplate';
import { deepBudgetOf, explainCode, langStateOf } from './DeepSession';
import { OPENING_AT_START, openPlaceIds, opensAtOf, type PlaceOpening } from '../journey/Journey';
import { gateUnitOf, startEvents, unitsMet } from '../journey/Opening';
import { contentForOpenPlaces } from '../journey/placeContent';

const statsOf = (m: Pick<MasteryRow, 'lastAuditAt' | 'auditPasses' | 'auditFails'>): AuditStats => ({ auditPasses: m.auditPasses, auditFails: m.auditFails, ...(m.lastAuditAt !== undefined ? { lastAuditAt: m.lastAuditAt } : {}) });

/** DATA_MODEL mastery row from a §8 fold state and the §17 audit counters. */
export function masteryRowOf(profileId: string, unitId: string, facet: FacetCode, m: FacetMastery, st: AuditStats, now: number): MasteryRow {
  return {
    profileId,
    unitId,
    facet,
    track: facet === 'S' ? 'spoken' : 'unit',
    recalls: m.recalls,
    ...(m.transferEventId !== undefined ? { transferEventId: m.transferEventId } : {}),
    ...(m.masteredAt !== undefined ? { masteredAt: m.masteredAt } : {}),
    ...(m.needsRefreshSince !== undefined ? { needsRefreshSince: m.needsRefreshSince } : {}),
    ...(m.refreshedAt !== undefined ? { refreshedAt: m.refreshedAt } : {}),
    ...(m.revokedAt !== undefined ? { revokedAt: m.revokedAt } : {}),
    usedHeldOutIds: m.usedHeldOutIds,
    ...(st.lastAuditAt !== undefined ? { lastAuditAt: st.lastAuditAt } : {}),
    auditPasses: st.auditPasses,
    auditFails: st.auditFails,
    updatedAt: now,
  };
}

/** §17: audit steps go between the reviews at random places (never labelled; new units keep their slots). */
export function mixAudits(steps: SessionStep[], audits: SessionStep[], rng: Rng): SessionStep[] {
  const audited = new Set(audits.map((x) => `${x.task.unitId}|${x.task.facet}`));
  const out = steps.filter((x) => !audited.has(`${x.task.unitId}|${x.task.facet}`));
  for (const a of audits) {
    const reviewIdx = out.flatMap((x, k) => (x.intro ? [] : [k]));
    const pick = Math.floor(rng.next() * (reviewIdx.length + 1));
    const at = pick < reviewIdx.length ? reviewIdx[pick]! : reviewIdx.length ? reviewIdx[reviewIdx.length - 1]! + 1 : 0;
    out.splice(at, 0, a);
  }
  return out;
}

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
    ...(row.register ? { register: row.register } : {}),
    difficulty: row.difficulty,
    ...(row.clusterId ? { clusterId: row.clusterId } : {}),
    ...(Array.isArray(rec.prereqs) ? { prereqs: (rec.prereqs as unknown[]).filter((x): x is string => typeof x === 'string') } : {}),
    ...(typeof rec.spiralOf === 'string' ? { spiralOf: rec.spiralOf } : {}),
  };
}

/** Text shown when a unit is met for the first time (grammar: form + meaning; lexeme: lemma + reading + gloss). */
export interface UnitIntro {
  headline: string;
  /** Set when the headline is not target-language text (a grammar name, learner check round 6 N4): its language. */
  headlineLang?: string;
  /** Set when the headline stayed in another language than the app language for want of a short title there. */
  headlineOnlyIn?: string;
  reading?: string;
  meaning: string;
  meaningLang: string;
  /** The unit's own example sentence (curriculum `examplePattern`, target language). */
  example?: string;
  /** ADR-0092: the headline is a target-language grammar form written as notation (N1はN2です): lead with a gloss. */
  notation?: true;
  /** Its translation (curriculum `exampleTranslation`), written in the language of `meaning`. */
  exampleTranslation?: string;
  /** That language: the gloss key whose text equals `meaning` (no language literal needed); absent when none matches. */
  exampleTranslationLang?: string;
}

/**
 * The new-item card's facts. `grammarFormLang` (pack manifest): the language a grammar unit's `form` is written in when
 * it is a name, not a target-language pattern; then the short title in the app language (`supportLangs[0]`, the unit's
 * gloss) replaces it, and without one the name stays with `headlineOnlyIn` (learner check round 6 N4; the Library's rule).
 */
export function introOf(row: ContentUnitRow, supportLangs: string[], grammarFormLang?: string): UnitIntro {
  const rec = ((row.json ?? {}) as { record?: Record<string, unknown> }).record ?? {};
  const glosses = (rec.glosses ?? {}) as Record<string, string>;
  const meaningLang = supportLangs.find((l) => glosses[l]) ?? Object.keys(glosses)[0] ?? '';
  const meaning = glosses[meaningLang] ?? (typeof rec.meaning === 'string' ? rec.meaning : '');
  const named = row.kind === 'grammar' && !!grammarFormLang && typeof rec.form === 'string';
  const ui = supportLangs[0];
  const short = named && ui && ui !== grammarFormLang ? glosses[ui] : undefined;
  const headline = short ?? String(rec.form ?? rec.lemma ?? row.id);
  const headlineLang = named ? (short ? ui : grammarFormLang) : undefined;
  const headlineOnlyIn = named && !short && ui !== grammarFormLang ? grammarFormLang : undefined;
  const reading = typeof rec.reading === 'string' && rec.reading !== headline ? rec.reading : undefined;
  const example = typeof rec.examplePattern === 'string' && rec.examplePattern.trim() ? rec.examplePattern.trim() : undefined;
  const translation = example && typeof rec.exampleTranslation === 'string' && rec.exampleTranslation.trim() ? rec.exampleTranslation.trim() : undefined;
  const translationLang = translation && typeof rec.meaning === 'string' ? Object.keys(glosses).find((l) => glosses[l] === rec.meaning) : undefined;
  const notation = row.kind === 'grammar' && !named && typeof rec.form === 'string' && isNotation(rec.form);
  return {
    headline,
    ...(notation ? { notation: true as const } : {}),
    ...(headlineLang ? { headlineLang } : {}),
    ...(headlineOnlyIn ? { headlineOnlyIn } : {}),
    ...(reading && !headlineLang ? { reading } : {}),
    meaning,
    meaningLang,
    ...(example ? { example } : {}),
    ...(translation ? { exampleTranslation: translation } : {}),
    ...(translationLang ? { exampleTranslationLang: translationLang } : {}),
  };
}

/**
 * Meaning recall (R): the whole answer must be a listed meaning (case, punctuation, accents, leading articles and
 * inflection endings of `lang` tolerated; ADR-0063). Containing the word is not enough ("not green at all" is a miss).
 */
export function checkGloss(response: string, alternatives: readonly string[], lang?: string): CheckResult {
  return checkMeaning(response, alternatives, lang);
}


export interface SubmitResult {
  check: CheckResult;
  event: ReviewEvent;
  cardBefore: CardRow;
  cardAfter: CardRow;
  expected: string;
  /** §26.4: a sure-but-wrong answer is asked again 3–5 items later in a different context. */
  reask?: SessionStep;
  /** §14: show the rescue sheet ("keeps escaping") or the leech options. */
  rescue?: 'offer' | 'leech';
}

interface TaskCtx {
  repo: LangRepo;
  profileId: string;
  supportLangs: string[];
  cueLangs: string[];
  rng: Rng;
  slang: 'off' | 'recognition' | 'on';
  events: ReviewEvent[];
  cards: CardRow[];
  simpler?: ReadonlySet<string>;
  /** ADR-0088 on-ramp: sentences of at most this many tokens when the unit has one. */
  maxTokens?: number;
  tokens?: (text: string) => number;
}

/** ADR-0047: what `attachPieces` needs to find distractors. */
interface PiecesCtx {
  repo: LangRepo;
  rows: ContentUnitRow[];
  steps: SessionStep[];
  supportLangs: string[];
  rng: Rng;
  tokenize?: (text: string) => WordSegment[];
  /** ADR-0088 on-ramp: a one-word answer gets whole-word pieces too. */
  onRamp?: boolean;
}
/** Units of the same cluster/kind looked at for near-miss distractors. */
const PIECES_NEAR_UNITS = 4;
function shuffled<T>(xs: readonly T[], rng: Rng): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng.next() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** §4 leakage: a step whose TL answer already appeared in an earlier shown sentence is left for a later session. */
export function dropLeaked(steps: SessionStep[]): SessionStep[] {
  const kept: SessionStep[] = [];
  const surface = (t: RecallTask) => {
    const span = t.blank ?? t.highlight;
    return span ? [t.text.slice(span[0], span[1])] : [];
  };
  for (const st of steps) {
    const leaked = kept.some((k) => leakedUnits(k.task.text, k.task.unitId, [{ unitId: st.task.unitId, surfaces: surface(st.task) }]).length > 0);
    if (!leaked) kept.push(st);
  }
  return kept;
}

export type FrontierPick = Picked & { unit: FrontierUnit & { seed: SeedUnit } };

/** Learner model from the self-rated seed + review log, then §6.3 selectNew over the units not yet introduced. */
export function frontierPick(i: { plateauStretch?: boolean; /** ADR-0064: new units only from these (prerequisites still see all) */ only?: ReadonlySet<string>; manifest: PackManifestLite; units: SeedUnit[]; cards: CardRow[]; events: ReviewEvent[]; selfRated: string | undefined; n: number; now: Date; rng: Rng; retrievability: (c: CardRow, now: Date) => number }): FrontierPick[] {
  const byId = new Map(i.units.map((u) => [u.id, u]));
  const model = buildLearnerModel({
    params: i.manifest.frontier,
    d0: levelSeed(i.manifest.levels, i.selfRated),
    receptionOnly: i.manifest.levelsReceptionOnly,
    events: i.events,
    unitOf: (id) => {
      const u = byId.get(id);
      return u ? { id, difficulty: u.difficulty ?? 0, ...(u.clusterId ? { clusterId: u.clusterId } : {}) } : undefined;
    },
  });
  const introduced = new Set(i.cards.map((c) => c.unitId));
  const K = (unitId: string, skill: string) => {
    const c = i.cards.find((x) => x.unitId === unitId && x.status === 'active' && SKILL_OF[x.facet] === skill);
    return c ? i.retrievability(c, i.now) : 0;
  };
  // §6.3a: a not-yet-introduced unit below the wide band is never taught by the frontier (placement or
  // "I know this" marks it known), so as a prerequisite it cannot hold back a unit at the learner's level.
  const belowReach = (id: string) => {
    if (introduced.has(id)) return false;
    const u = byId.get(id);
    if (!u) return false;
    const f = entryFacet(u);
    const mu = { id, difficulty: u.difficulty ?? 0, ...(u.clusterId ? { clusterId: u.clusterId } : {}) };
    return model.predict(mu, f, 'typed') > i.manifest.frontier.widenTo[1];
  };
  const fus = i.units
    .filter((u) => !introduced.has(u.id) && (!i.only || i.only.has(u.id)))
    .map((u) => ({
      id: u.id,
      difficulty: u.difficulty ?? 0,
      kind: u.kind,
      entryFacet: entryFacet(u),
      prereqs: (u.prereqs ?? []).filter((p) => byId.has(p) && !belowReach(p)), // prerequisites outside the installed slices cannot be studied here
      hasContent: true, // assembled seed content always has its contexts (QC Q22)
      ...(u.clusterId ? { clusterId: u.clusterId } : {}),
      ...(u.register ? { register: u.register } : {}),
      seed: u,
    }));
  return selectNew({ units: fus, model, n: i.n, K, rng: i.rng, ...(i.plateauStretch ? { plateauStretch: true } : {}) }) as FrontierPick[];
}


export class SeedRunner {
  /** §16 guard level per language from the last plan (applied to newly scheduled intervals). */
  private readonly guards = new Map<string, BacklogLevel>();
  constructor(
    private readonly repos: Repos,
    private readonly sched: SchedulerService,
    private readonly clock: Clock,
    private readonly rng: Rng,
  ) {}

  /**
   * Replaces c_* when the bundled content version differs (DATA_MODEL §3.1). ADR-0097 `hosted`: the course sentences are
   * hosted in pieces; only the small index is fetched (when its version is not the stored one) and the units are
   * installed. The sentences already on the device stay when the hosted version is unchanged. A first install without
   * the index cannot start (rejects with ContentUnavailable); an installed pack works from what it has.
   */
  async ensureContent(lang: string, version: string, load: () => Promise<{ units: ContentUnitRow[]; contexts: ContentContextRow[] }>, hosted?: { ver: string; index(): Promise<ShardIndex> }): Promise<boolean> {
    const repo = await this.repos.lang(lang);
    const meta = await repo.contentMeta();
    const same = meta?.packVersion === version;
    const had = hosted ? await repo.shardIndex() : undefined;
    const wantIndex = !!hosted && had?.ver !== hosted.ver;
    if (same && !wantIndex) return false;
    let index: ShardIndex | undefined;
    if (wantIndex) {
      try {
        index = await hosted!.index();
      } catch (e) {
        if (!had && !(await repo.contextsPage(undefined, 1)).length) throw e; // nothing to work from
      }
    }
    if (same) {
      if (index) await repo.setShardIndex(index);
      return false;
    }
    const { units, contexts } = await load();
    if (hosted) {
      // hosted pack: the units are installed, the sentences are fetched when a lesson needs them
      await repo.replaceContent({ units, contexts: [], meta: { packVersion: version, loadedAt: this.clock.now().getTime(), contexts: index?.contexts ?? meta?.contexts ?? 0, unreviewedContexts: index?.unreviewed ?? meta?.unreviewedContexts ?? 0 }, ...(index ? { shards: index } : {}), keepContexts: true });
      return true;
    }
    const unreviewedContexts = contexts.filter((c) => c.review !== 'approved').length;
    await repo.replaceContent({ units, contexts, meta: { packVersion: version, loadedAt: this.clock.now().getTime(), contexts: contexts.length, unreviewedContexts } });
    return true;
  }

  /**
   * ADR-0097: which units' sentences the device keeps: reviews due within `keepDueDays`, units practised within
   * `keepRecentDays`, and the units the next lesson may take: the planner's own selection (the beginner on-ramp's scan, or
   * `frontierPick` asked for `prefetchFrontier` units) so what is prepared is what the lesson reads.
   */
  /** ADR-0097: other services name units whose sentences the next screen opens with (the next Revise round). */
  private readonly keepSources: ((a: { profileId: string; lang: string }) => Promise<string[]>)[] = [];
  addKeepSource(fn: (a: { profileId: string; lang: string }) => Promise<string[]>): void {
    this.keepSources.push(fn);
  }

  async keepSet(args: { profileId: string; lang: string; manifest?: PackManifestLite }): Promise<{ keep: Set<string>; soon: string[] }> {
    const repo = await this.repos.lang(args.lang);
    const now = this.clock.now();
    const [cards, rows, events, langs] = await Promise.all([repo.listCards(args.profileId), repo.listUnits(), repo.listEvents(args.profileId), this.repos.core.listProfileLangs(args.profileId)]);
    const day = 86400000;
    const soon = new Set<string>();
    for (const c of cards) if (c.due <= now.getTime() + LIGHT.keepDueDays * day || (c.lastReview ?? 0) >= now.getTime() - LIGHT.keepRecentDays * day) soon.add(c.unitId);
    const units = rows.map(seedUnitOf);
    const introduced = new Set(cards.map((c) => c.unitId));
    const selfRated = langs.find((l) => l.lang === args.lang)?.selfRatedLevel;
    const next = new Set<string>();
    if (args.manifest) {
      const m = args.manifest;
      if (onRampActive({ d0: levelSeed(m.levels, selfRated), introduced: introduced.size, probed: events.some((e) => e.kind === 'probe') })) {
        const first = m.firstUnits ? { first: m.firstUnits } : {};
        for (const u of onRampPick({ units, introduced, ceiling: onRampCeiling(m.levels), n: ONRAMP.scanUnits, shortest: () => undefined, maxTokens: ONRAMP.maxTokens, ...first })) next.add(u.id);
      } else {
        for (const f of frontierPick({ manifest: m, units, cards, events, selfRated, n: LIGHT.prefetchFrontier, now, rng: this.rng.fork('prefetch'), retrievability: (c, t) => this.sched.retrievability(c, t) })) next.add(f.unit.id);
      }
    } else {
      for (const u of [...units].sort((a, b) => (a.difficulty ?? 0) - (b.difficulty ?? 0) || a.id.localeCompare(b.id)).filter((u) => !introduced.has(u.id)).slice(0, LIGHT.prefetchFrontier)) next.add(u.id);
    }
    const extra = (await Promise.all(this.keepSources.map((f) => f(args).catch(() => [] as string[])))).flat();
    return { keep: new Set([...soon, ...next, ...extra]), soon: [...soon] };
  }

  /**
   * ADR-0097 "prepare the next lesson quietly": drops the sentences nobody needs soon, then fetches those the next lesson
   * and the reviews due soon need. Quiet: a failed fetch (offline) changes nothing. `drop: false` while an exercise is
   * open: its sentences stay on the device until the learner is back on a tab.
   */
  async prepareNext(args: { profileId: string; lang: string; manifest?: PackManifestLite; fetch?: boolean; drop?: boolean }): Promise<{ dropped: number; warmed: boolean }> {
    const repo = await this.repos.lang(args.lang);
    const { keep } = await this.keepSet(args);
    const dropped = args.drop === false ? 0 : await repo.pruneContexts(keep);
    if (args.fetch === false) return { dropped, warmed: false };
    try {
      await repo.warmUnits([...keep]);
      return { dropped, warmed: true };
    } catch {
      return { dropped, warmed: false };
    }
  }

  async deviceId(): Promise<string> {
    let id = await this.repos.core.getMeta<string>('deviceId');
    if (!id) {
      id = uuidv7(this.clock, this.rng);
      await this.repos.core.setMeta('deviceId', id);
    }
    return id;
  }

  /** Progress (§17, §13): the honest-mastery rate of the recent weekly audits (with n) and the top error-bank tags. */
  async insights(args: { profileId: string; lang: string }): Promise<{ honest: { rate: number | null; passes: number; fails: number; n: number }; focus: { tag: string; category: string }[] }> {
    const repo = await this.repos.lang(args.lang);
    const now = this.clock.now();
    const [audits, bank] = await Promise.all([repo.listAudits(args.profileId), repo.listErrorBank(args.profileId)]);
    const honest = honestMasteryRate(audits, isoWeekKey(this.clock.localDayKey(now)));
    const focus = focusCategories(bank, now.getTime()).map((tag) => ({ tag, category: bank.find((r) => r.tag === tag)?.category ?? tag }));
    return { honest, focus };
  }

  /** §22 practice trail over all completed sessions; the cumulative day count is kept monotone in a setting. */
  async trail(profileId: string): Promise<TrailState> {
    const today = this.clock.localDayKey(this.clock.now());
    const sessions = await this.repos.core.listSessions(profileId, 5000);
    const prev = await this.repos.core.getSetting<{ totalDays: number }>(profileId, 'practiceTrail');
    const st = practiceTrail(
      sessions.filter((r) => r.completed).map((r) => r.dayKey),
      today,
      prev,
    );
    if (!prev || prev.totalDays !== st.totalDays) await this.repos.core.putSetting({ profileId, key: 'practiceTrail', value: { totalDays: st.totalDays }, updatedAt: this.clock.now().getTime() });
    return st;
  }

  /** §11 close block: a captured word or phrase goes into the capture inbox (turning it into a card comes later). */
  async capture(args: { profileId: string; lang: string; text: string; sessionId: string }): Promise<CaptureRow | undefined> {
    const text = args.text.trim();
    if (!text) return undefined;
    const row: CaptureRow = { id: uuidv7(this.clock, this.rng), profileId: args.profileId, ts: this.clock.now().getTime(), text, source: 'manual', sourceRef: `session:${args.sessionId}`, status: 'inbox' };
    await (await this.repos.lang(args.lang)).putCapture(row);
    return row;
  }

  /** Builds the queue for one language: due reviews first, then new units in curriculum order. */
  /** 30/60-min screen budgets (§10, §11): `allocation` + `explanation` (codes, see `explainCode`); with a floor, `deep`. */
  async plan(args: { profileId: string; lang: string; minutes: number; profile: Profile; supportLangs: string[]; calibrationLangs?: string[]; manifest?: PackManifestLite; floor?: FloorContent; themes?: readonly SessionTheme[]; /** the pack's trip places (level + visits, ADR-0062 §5): a place's own scenes and culture wait until it opens */ places?: readonly { id: string; themeIds: readonly string[]; opensAt?: number }[]; soundOff?: boolean; context?: PickerContext; llmAvailable?: boolean; tokenize?: (text: string) => WordSegment[]; /** continues a lesson left earlier today: scenes its opener already showed */ resumed?: { sceneIds: readonly string[] }; /** ADR-0064 "start new ones of this level": reviews and new units of one Library level only (no audits) */ focus?: { levels: readonly LibraryLevelBand[]; label: string; part?: LevelPart }; /** ADR-0076: the culture card of the place this lesson visits (its food stop); it is the culture touch */ placeCulture?: FloorCulture; /** ADR-0088: the trip place this lesson visits (its themes lead the scene rotation) */ place?: string; /** ADR-0072: the pack's listening exercises, in the app language */ listen?: { content: PackListen; lang: string; tlLang: string; /** the first lesson: options only */ tapsOnly?: boolean } }): Promise<{ steps: SessionStep[]; estSec: number; explicitConfidence: boolean; screen?: SessionPlan; deep?: DeepSessionPlan; allocation?: Allocation; explanation?: string[]; /** ADR-0088: the learner is on the beginner on-ramp (pieces first, short sentences) */ onRamp?: boolean; /** §9.1 displayed reading position (with a floor) */ readingPosition?: number }> {
    const repo = await this.repos.lang(args.lang);
    const now = this.clock.now();
    const today = this.clock.localDayKey(now);
    const [rows, stored] = await Promise.all([repo.listUnits(), repo.listCards(args.profileId)]);
    // §14 parked cards come back with their FSRS state after PARK_DAYS
    const back = unparkDue(stored, now);
    if (back.length) await repo.putCards(back);
    const cards = stored.map((c) => back.find((b) => b.unitId === c.unitId && b.facet === c.facet) ?? c);
    const units = rows.map(seedUnitOf);
    const byId = new Map(units.map((u) => [u.id, u]));
    const focusIds = args.focus ? new Set(levelUnitIds(rows, args.focus.levels, args.focus.label, args.focus.part)) : undefined;
    const newToday = new Set(cards.filter((c) => c.introducedAt !== undefined && this.clock.localDayKey(new Date(c.introducedAt)) === today).map((c) => c.unitId)).size;
    const pl = (await this.repos.core.listProfileLangs(args.profileId)).find((l) => l.lang === args.lang);
    const events = await repo.listEvents(args.profileId);
    // ALGORITHMS §6: new units come from the frontier of the learner model (curriculum order without a manifest).
    // §16 backlog guard (state kept per language, exit after 3 ok days) and §15 new-item budget.
    const guardKey = `backlogGuard:${args.lang}`;
    const prevGuard = await this.repos.core.getSetting<GuardState>(args.profileId, guardKey);
    const guard = nextGuardState(prevGuard, backlogRatio(cards.filter((c) => !isBuried(c, today)), now.getTime(), pl?.weeklyMinutesTarget ?? 140), today);
    if (!prevGuard || prevGuard.level !== guard.level || prevGuard.okDays !== guard.okDays || prevGuard.lastDay !== guard.lastDay) await this.repos.core.putSetting({ profileId: args.profileId, key: guardKey, value: guard, updatedAt: now.getTime() });
    this.guards.set(args.lang, guard.level);
    // §15: the daily budget comes from the 30-day forecast of the review load (existing cards + N new per day).
    const forecast = forecastNewBudget({ profile: args.profile, weeklyMinutesTarget: pl?.weeklyMinutesTarget ?? 140, guard: guard.level, cards, todayStart: localDayStart((d) => this.clock.localDayKey(d), now), scheduler: this.sched });
    const newBudget = remainingNewToday(forecast, newToday, 0);
    let candidates = focusIds ? units.filter((u) => focusIds.has(u.id)) : units;
    const nearestIds = new Set<string>();
    // ADR-0088 beginner on-ramp (ALGORITHMS §6.3b): seed 0, no placement yet, fewer than ONRAMP.units units met
    const introducedIds = new Set(cards.map((c) => c.unitId));
    const onRamp = !!args.manifest && !focusIds && onRampActive({ d0: levelSeed(args.manifest.levels, pl?.selfRatedLevel), introduced: introducedIds.size, probed: events.some((e) => e.kind === 'probe') });
    const tokens = (text: string) => sentenceTokens(text, args.tokenize);
    if (args.manifest && onRamp) {
      const ceiling = onRampCeiling(args.manifest.levels);
      // ADR-0088 addendum: the pack's first units (greetings, courtesy, yes/no) lead
      const first = args.manifest.firstUnits ? { first: args.manifest.firstUnits } : {};
      const scan = onRampPick({ units, introduced: introducedIds, ceiling, n: ONRAMP.scanUnits, shortest: () => undefined, maxTokens: ONRAMP.maxTokens, ...first });
      const shortest = new Map<string, number>();
      for (const u of scan) {
        // a first production answer uses the unit's own register only (§5), so only those sentences count for it
        const own = entryFacet(u) === 'W' ? (u.register ?? 'neutral') : undefined;
        const practice = (await repo.contextsForUnit(u.id)).filter((c) => !isHeldOutFor(c, u.id) && (!own || c.register === own));
        if (practice.length) shortest.set(u.id, Math.min(...practice.map((c) => tokens(c.text))));
      }
      candidates = onRampPick({ units: scan, introduced: introducedIds, ceiling, n: newBudget, shortest: (id) => shortest.get(id), maxTokens: ONRAMP.maxTokens, ...first }).map((u, k) => ({ ...u, order: k }));
    } else if (args.manifest) {
      // §18 'stretch-week' plateau action: new items aim at 80 % success while it lasts (ADR-0041)
      const stretch = await this.repos.core.getSetting<{ until: number }>(args.profileId, `stretch:${args.lang}`);
      // ADR-0097: new units come from those whose sentences are already on the device (the next lesson was prepared for
      // exactly this); only when they are too few is the whole course open (their pieces are then fetched)
      const pick = (only?: ReadonlySet<string>) => frontierPick({ plateauStretch: !!stretch && now.getTime() < stretch.until, ...(only ? { only } : {}), manifest: args.manifest!, units, cards, events, selfRated: pl?.selfRatedLevel, n: newBudget, now, rng: this.rng.fork('frontier'), retrievability: (c, t) => this.sched.retrievability(c, t) });
      let frontier: FrontierPick[];
      if (focusIds) frontier = pick(focusIds);
      else {
        const onDevice = await repo.localUnitIds();
        const near = onDevice.size ? pick(onDevice) : [];
        frontier = onDevice.size >= units.length || near.length >= newBudget ? near : pick(undefined);
      }

      candidates = frontier.map((x, k) => ({ ...x.unit.seed, order: k }));
      for (const x of frontier) if (x.reason === 'nearest-content') nearestIds.add(x.unit.id);
    }
    const priority = guard.level === 'ok' ? undefined : (c: CardRow) => guardOrder(c, now.getTime(), (x) => this.sched.retrievability(x, now));
    // §26.5 evening new / morning review (setting "eveningNew", default on)
    const evening = (await this.repos.core.getSetting<boolean>(args.profileId, 'eveningNew')) ?? true;
    const plan = planSeedSession({ units: candidates, cards: focusIds ? cards.filter((c) => focusIds.has(c.unitId)) : cards, now, minutes: args.minutes, profile: args.profile, newToday, todayKey: today, newBudget, ...(priority ? { priority } : {}), bonus: (c) => morningBonus(this.clock, now, c, evening), newWeight: newWeightAt(this.clock, now, evening) });
    const steps: SessionStep[] = [];
    const prof = await this.repos.core.getProfile(args.profileId);
    const cueLangs = cueLanguages(args.supportLangs, prof?.repertoire.languages ?? []);
    const tc: TaskCtx = { repo, profileId: args.profileId, supportLangs: args.supportLangs, cueLangs: cueLangs.length ? cueLangs : args.supportLangs, rng: this.rng.fork('ctx'), slang: pl?.slang ?? 'recognition', events, cards, simpler: new Set((await this.repos.core.getSetting<string[]>(args.profileId, `simplerContext:${args.lang}`)) ?? []), ...(onRamp ? { maxTokens: ONRAMP.maxTokens, tokens } : {}) };
    for (const c of plan.reviews) {
      const u = byId.get(c.unitId);
      const t = u && (await this.taskFor(tc, u, c.facet));
      if (!t) continue;
      const hook = await this.hookFor(repo, args.profileId, c.unitId, c.facet, events);
      steps.push({ task: t, ...(hook ? { hook } : {}) });
    }
    const postponed = (await this.repos.core.getSetting<Record<string, number>>(args.profileId, `cleanRun:${args.lang}`)) ?? {};
    for (const u of plan.newUnits) {
      const t = await this.taskFor(tc, u, entryFacet(u));
      if (!t) continue;
      const step: SessionStep = { task: nearestIds.has(u.id) ? { ...t, nearest: true } : t, intro: u };
      // §26.3: a deeper spiral pass waits while its postponement runs; otherwise a clean run may come first
      const cr = await this.cleanRunFor(tc, u, cards, byId, postponed, now.getTime());
      if (cr === 'postponed') continue;
      if (cr) step.cleanRun = cr;
      if (firstEncounterEnabled(u)) Object.assign(step, await this.firstEncounter(tc, u, t));
      steps.push(step);
    }
    let kept = dropLeaked(steps);
    // §17: the week's audits are scheduled on plan; up to AUDIT_PER_SESSION go into a screen session (never audio).
    const audits = await this.scheduleAudits(repo, args.profileId, rows, events, now);
    const context = args.context ?? 'home';
    if (args.floor && !focusIds && isScreenContext({ mode: 'screen', context })) {
      const items = forSession({ audits, weekKey: isoWeekKey(today), gate: { mode: 'screen', context }, sttCheckPassed: false });
      const auditSteps: SessionStep[] = [];
      for (const a of items) {
        const u = byId.get(a.unitId);
        if (!u || (a.facet !== 'W' && a.facet !== 'R')) continue; // seed tasks render W and R only
        const t = await this.taskFor(tc, u, a.facet, undefined, true);
        if (t) auditSteps.push({ task: t, audit: { auditId: a.auditId } });
      }
      if (auditSteps.length) kept = mixAudits(kept, auditSteps, this.rng.fork('audit-place'));
    }
    // ADR-0047: word pieces for new items and fragile reviews on screen (never audits, never audio/car)
    if (await this.piecesEnabled(args.profileId)) {
      const pc: PiecesCtx = { repo, rows, steps: kept, supportLangs: args.supportLangs, rng: this.rng.fork('pieces'), ...(args.tokenize ? { tokenize: args.tokenize } : {}), ...(onRamp ? { onRamp } : {}) };
      for (const st of kept) {
        if (st.audit) continue;
        const card = cards.find((c) => c.unitId === st.task.unitId && c.facet === st.task.facet);
        // ADR-0088: on the on-ramp every recall offers pieces (screen only, as always)
        if (piecesOffered({ enabled: true, mode: 'screen', context, kind: st.intro || onRamp ? 'new' : 'review', stability: card?.stability ?? 0 })) await this.attachPieces(pc, st);
      }
    }
    const explicitConfidence = await this.explicitConfidence(args.profileId, args.calibrationLangs ?? [args.lang]);
    // §10 allocator for the deep budgets: Home starts one language at a time (explicitLang), so the shape is 'deep'
    const budget = deepBudgetOf(args.minutes);
    let allocation: Allocation | undefined;
    if (budget && isScreenContext({ mode: 'screen', context })) {
      const sessions = await this.repos.core.listSessions(args.profileId, 200);
      const state = langStateOf({ lang: args.lang, pl, cards, sessions, now, todayKey: today, retrievability: (c, t) => this.sched.retrievability(c, t), backlog: guard.level });
      allocation = planAllocation({ budgetMin: budget, context, mode: 'screen', explicitLang: args.lang, now, langs: [state], weekFraction: weekFractionOf(this.clock, now) });
    }
    const explain = allocation ? { allocation, explanation: allocation.explanation.map(explainCode) } : {};
    const rampOut = onRamp ? { onRamp: true } : {};
    if (!args.floor || kept.length === 0) return { steps: kept, estSec: allocation && kept.length ? budget! * 60 : plan.estSec, explicitConfidence, ...explain, ...rampOut };
    // §9: screen plan with the immersion floor; reading position = θ_reading − reading offset (§9.1 coverage labels)
    const readingPosition = args.manifest ? this.readingPosition(args.manifest, units, events, pl?.selfRatedLevel) : 0;
    const firstOfDay = !(await this.repos.core.listSessions(args.profileId, 50)).some((r) => r.dayKey === today);
    // §9.7 (ADR-0053): one theme per local day from the pack's list; the builder applies it inside the floor rules
    // ADR-0062 §5 / ADR-0094 (owner 22 Dec 2026, cities open after a fixed count): the scenes, culture items and themes of
    // places not open yet (by the same opening as the Journal) wait; the floor stays fillable (contentForOpenPlaces falls back per section)
    const gated = !!args.places && args.places.some((p, k) => k > 0 && opensAtOf(p) > 0);
    const openIds = gated ? openPlaceIds(args.places!, args.manifest ? this.openingFrom(args.manifest, rows, events, pl?.selfRatedLevel) : OPENING_AT_START, await repo.listStamps(args.profileId)) : undefined;
    const placed = openIds ? contentForOpenPlaces({ floor: args.floor, themes: args.themes ?? [], places: args.places!, open: openIds }) : undefined;
    const floor0 = placed?.floor ?? args.floor;
    const pc = args.placeCulture;
    const floor = pc && floor0 ? { ...floor0, culture: [...floor0.culture.filter((c) => c.id !== pc.id), pc] } : floor0;
    // ADR-0088: no scene twice a day — the theme rotates past scenes earlier lessons opened with today (the visited
    // place's themes first), the opener avoids those scenes and asks its question only about a scene new today
    const seenToday = await this.openersToday(args.profileId, args.lang, today);
    const themes = placed ? placed.themes : args.themes;
    let placeThemes = args.place ? args.places?.find((p) => p.id === args.place)?.themeIds : undefined;
    // ADR-0088 addendum (owner 18 Dec 2026): on the on-ramp the first lesson (no place passed) still opens at the trip's
    // open places, and their shortest scene comes first (the market opens with a market scene)
    const ramp = onRamp ? { tokens, maxTokens: ONRAMP.maxTokens } : undefined;
    if (ramp && !placeThemes && args.places) placeThemes = args.places.filter((p) => !openIds || openIds.has(p.id)).flatMap((p) => p.themeIds);
    if (ramp && placeThemes) {
      const len = (id: string) => {
        const sc = floor.scenes.find((x) => x.id === themes?.find((t) => t.id === id)?.sceneId);
        return sc ? tokens(sc.text) : Infinity;
      };
      placeThemes = placeThemes.map((id, k) => ({ id, k, n: len(id) })).sort((a, b) => a.n - b.n || a.k - b.k).map((x) => x.id);
    }
    const theme = lessonTheme(themes, today, { seenScenes: seenToday, ...(placeThemes ? { preferIds: placeThemes, ...(ramp ? { ordered: true } : {}) } : {}) });
    if (budget && allocation?.shape === 'deep') {
      // §11: no pack ships deep input texts or output prompts yet, so the input block uses natural-speed clips
      const deep = buildDeepPlan({
        minutes: budget,
        reviews: kept.filter((x) => !x.intro),
        newSteps: kept.filter((x) => x.intro),
        floor,
        soundOff: args.soundOff ?? false,
        firstOfDay,
        readingPosition,
        canSpeak: context === 'home' || context === 'desk',
        llmAvailable: args.llmAvailable ?? false,
        ...(budget === 60 ? { extension: { kind: 'secondInput' as const } } : {}),
        ...(theme ? { theme } : {}),
        ...(args.resumed ? { resumed: args.resumed } : {}),
        rng: this.rng.fork('deep'),
      });
      const inDeep = deep.items.flatMap((x) => (x.kind === 'review' || x.kind === 'new' ? [x.step] : []));
      return { steps: inDeep, estSec: deepPlanSeconds(deep), explicitConfidence, deep, ...explain, ...rampOut, readingPosition };
    }
    const screen = buildScreenPlan({
      minutes: args.minutes,
      reviews: kept.filter((x) => !x.intro),
      newSteps: kept.filter((x) => x.intro),
      floor,
      soundOff: args.soundOff ?? false,
      firstOfDay,
      readingPosition,
      ...(theme ? { theme } : {}),
      ...(pc ? { cultureFirst: pc.id } : {}),
      ...(args.resumed ? { resumed: args.resumed } : {}),
      ...(seenToday.length ? { seenToday } : {}),
      ...(ramp ? { onRamp: ramp } : {}),
      rng: this.rng.fork('screen'),
    });
    // ADR-0072 addendum: with sound on, the opener becomes "listen, then answer" when the pack has a question for its scene
    let openerAsks = false;
    if (args.listen && !args.soundOff) {
      const content = args.listen.content;
      const lang = args.listen.lang;
      // ADR-0088 addendum: a beginner on the on-ramp always answers by tapping options
      const tapsOnly = !!args.listen.tapsOnly || onRamp;
      const qrng = this.rng.fork('opener-question');
      screen.items = screen.items.map((x) => {
        if (x.kind !== 'opener' || x.textFirst || x.scenes.length !== 1 || seenToday.includes(x.scenes[0]!.id)) return x;
        const sc = x.scenes[0]!;
        const question = openerQuestion({ content, scene: { id: sc.id, text: sc.text, ...(sc.audio ? { audio: { clipHash: sc.audio.clipHash, durMs: sc.audio.durMs } } : {}) }, lang, tapsOnly, rng: qrng });
        if (!question) return x;
        openerAsks = true;
        return { ...x, question };
      });
    }
    // ADR-0072: one listening exercise per lesson of ≥ LISTEN.minMinutes with sound on (outside the floor slots)
    if (args.listen && !args.soundOff && args.minutes >= LISTEN.minMinutes) {
      const met = new Set(cards.filter((c) => c.status === 'active').map((c) => c.unitId));
      const lrng = this.rng.fork('listen');
      const cand = args.listen.content.meaning.filter((m) => met.has(m.unitId)).map((m) => m.contextId);
      const contexts = new Map<string, ListenContext>();
      // on the on-ramp every candidate is looked at (few units are met), so the shortest sentence can be found
      for (const [, id] of cand.map((id) => [lrng.next(), id] as const).sort((a, b) => a[0] - b[0]).slice(0, ramp ? undefined : 8)) {
        const unitId = args.listen.content.meaning.find((m) => m.contextId === id)!.unitId;
        const c = (await repo.contextsForUnit(unitId)).find((x) => x.id === id);
        if (c) contexts.set(id, { text: c.text, gloss: c.gloss, ...(c.audio ? { audio: { clipHash: c.audio.clipHash, durMs: c.audio.durMs } } : {}) });
      }
      const opener = screen.items.flatMap((x) => (x.kind === 'opener' ? x.scenes.map((sc) => sc.id) : []));
      const task = pickListening({ content: args.listen.content, contexts, scenes: floor.scenes, metUnits: met, avoidSceneIds: [...opener, ...(args.resumed?.sceneIds ?? [])], lang: args.listen.lang, tlLang: args.listen.tlLang, ...(openerAsks ? { prefer: 'meaning' as const } : {}), ...(ramp ? { onRamp: ramp } : {}), rng: lrng });
      if (task) screen.items = withListening(screen.items, task, LISTEN.estSec) as PlanItem[];
    }
    const inPlan = screen.items.flatMap((x) => (x.kind === 'review' || x.kind === 'new' ? [x.step] : []));
    return { steps: inPlan, estSec: screen.items.reduce((a, x) => a + x.seconds, 0), explicitConfidence, screen, ...rampOut, readingPosition };
  }

  /** ADR-0088: the scenes lessons opened with today (`noteOpeners`), newest last. */
  private async openersToday(profileId: string, lang: string, today: string): Promise<string[]> {
    const v = await this.repos.core.getSetting<{ day: string; sceneIds: string[] }>(profileId, `openers:${lang}`);
    return v?.day === today ? v.sceneIds : [];
  }

  /** ADR-0088: a lesson opened with these scenes (called when the lesson starts, not when a ticket only counts steps). */
  async noteOpeners(args: { profileId: string; lang: string; sceneIds: readonly string[] }): Promise<void> {
    if (!args.sceneIds.length) return;
    const now = this.clock.now();
    const today = this.clock.localDayKey(now);
    const prev = await this.openersToday(args.profileId, args.lang, today);
    const sceneIds = [...prev, ...args.sceneIds.filter((id) => !prev.includes(id))];
    await this.repos.core.putSetting({ profileId: args.profileId, key: `openers:${args.lang}`, value: { day: today, sceneIds }, updatedAt: now.getTime() });
  }

  private readingPosition(manifest: PackManifestLite, units: SeedUnit[], events: ReviewEvent[], selfRated: string | undefined): number {
    const byId = new Map(units.map((u) => [u.id, u]));
    const model = buildLearnerModel({
      params: manifest.frontier,
      d0: levelSeed(manifest.levels, selfRated),
      receptionOnly: manifest.levelsReceptionOnly,
      events,
      unitOf: (id) => {
        const u = byId.get(id);
        return u ? { id, difficulty: u.difficulty ?? 0, ...(u.clusterId ? { clusterId: u.clusterId } : {}) } : undefined;
      },
    });
    return model.theta('skill:reading') - (manifest.frontier.skillOffsets.reading ?? 0);
  }

  /**
   * §17 on plan: earlier weeks' open audits become `skipped` (no penalty); the current ISO week is sampled once
   * from the mastered facets (fold of the review log + stored audit counters). Returns all audit rows.
   */
  private async scheduleAudits(repo: LangRepo, profileId: string, rows: ContentUnitRow[], events: ReviewEvent[], now: Date): Promise<AuditRow[]> {
    const weekKey = isoWeekKey(this.clock.localDayKey(now));
    const [stored, masteryRows, open] = await Promise.all([repo.listAudits(profileId), repo.listMastery(profileId), repo.listAudits(profileId, 'scheduled')]);
    const closed = closeWeek(open, weekKey);
    let fresh: AuditRow[] = [];
    if (!stored.some((a) => a.weekKey === weekKey)) {
      const kinds = new Map(rows.map((r) => [r.id, r.kind]));
      const stats = new Map(masteryRows.map((m) => [`${m.unitId}|${m.facet}`, statsOf(m)]));
      const candidates = auditCandidates(foldMastery(events, (ts) => this.clock.localDayKey(new Date(ts))), stats, (id) => kinds.get(id));
      // interference weighting (§23.5) joins once the transfer profile is wired; until then no item is weighted up
      fresh = scheduleWeek({ profileId, weekKey, existing: stored, candidates, now: now.getTime(), rng: this.rng.fork('audit'), isInterferenceItem: () => false });
    }
    if (closed.length || fresh.length) await repo.putAudits([...closed, ...fresh]);
    const changed = new Map(closed.map((a) => [a.id, a]));
    return [...stored.map((a) => changed.get(a.id) ?? a), ...fresh];
  }

  /** §17 onAuditEvent for a graded audit item: the audit row and the mastery counters to write with the event. */
  private async auditWrites(repo: LangRepo, profileId: string, auditId: string, event: ReviewEvent, priorEvents: ReviewEvent[], revert?: ReviewEvent): Promise<{ audits: AuditRow[]; mastery: MasteryRow[] } | undefined> {
    const audit = (await repo.listAudits(profileId)).find((a) => a.id === auditId);
    if (!audit) return undefined;
    const stored = (await repo.listMastery(profileId)).find((m) => m.unitId === audit.unitId && m.facet === audit.facet);
    let stats: AuditStats = stored ? statsOf(stored) : { auditPasses: 0, auditFails: 0 };
    // "I was right" on a failed audit: the voided failure no longer counts
    if (revert && audit.eventId === revert.id && audit.status === 'failed') stats = { ...stats, auditFails: Math.max(0, stats.auditFails - 1) };
    else if (audit.status !== 'scheduled') return undefined;
    const facetEvents = priorEvents.filter((e) => e.unitId === audit.unitId && e.facet === audit.facet);
    const r = onAuditEvent({ audit: { ...audit, status: 'scheduled' }, stats, event, facetEvents, dayOf: (ts) => this.clock.localDayKey(new Date(ts)) });
    return { audits: [r.audit], mastery: [masteryRowOf(profileId, audit.unitId, audit.facet, r.mastery, r.stats, event.ts)] };
  }

  /**
   * §26.3 for a new unit with an earlier spiral pass that is already introduced: 'postponed' while a failed clean run
   * holds it back, else the clean-run tasks (4–6 typed items over the earlier pass, different contexts).
   */
  private async cleanRunFor(tc: TaskCtx, u: SeedUnit, cards: CardRow[], byId: Map<string, SeedUnit>, postponed: Record<string, number>, now: number): Promise<RecallTask[] | 'postponed' | undefined> {
    const earlier = u.spiralOf ? byId.get(u.spiralOf) : undefined;
    if (!earlier || !cards.some((c) => c.unitId === earlier.id)) return undefined;
    if (!needsCleanRun({ unit: u, introduced: cards.some((c) => c.unitId === u.id) })) return undefined;
    const until = postponed[u.id];
    if (!deeperPassAllowed({ now, ...(until !== undefined ? { postponedUntil: until } : {}) })) return 'postponed';
    const facet: FacetCode = earlier.recognitionOnly || earlier.kind === 'chunk' ? entryFacet(earlier) : 'W';
    const block = buildCleanRun({ earlier: [{ unitId: earlier.id }], rng: tc.rng });
    const tasks: RecallTask[] = [];
    for (const _ of block.items) {
      const t = await this.taskFor(tc, earlier, facet, tasks[tasks.length - 1]?.contextId);
      if (t) tasks.push(t);
    }
    return tasks.length ? tasks : undefined;
  }

  /**
   * §26.3 after the clean-run items: clean (every item correct, sure, not slow → rating ≥ Good) introduces the deeper
   * pass now; otherwise it is postponed 2 days (stored per unit) and the caller leaves it out of this session.
   */
  async cleanRunDone(args: { profileId: string; lang: string; unitId: string; results: SubmitResult[] }): Promise<CleanRunResult> {
    const now = this.clock.now().getTime();
    const r = judgeCleanRun(
      args.results.map((x) => ({ unitId: x.event.unitId, correct: !!x.check.correct, sure: x.event.confidence === 'sure', rt: (x.event.rating ?? 0) >= 3 ? 'normal' : 'slow' })),
      now,
    );
    if (!r.clean) {
      const key = `cleanRun:${args.lang}`;
      const cur = (await this.repos.core.getSetting<Record<string, number>>(args.profileId, key)) ?? {};
      await this.repos.core.putSetting({ profileId: args.profileId, key, value: { ...cur, [args.unitId]: r.postponedUntil }, updatedAt: now });
    }
    return r;
  }

  /** Writes §6.4/§26 knowledge effects (raise / cap / set) onto the stored K values. */
  async applyKnowledge(repo: LangRepo, profileId: string, writes: readonly KnowledgeWrite[]): Promise<void> {
    if (!writes.length) return;
    const now = this.clock.now().getTime();
    const stored = new Map((await repo.listKnowledge(profileId)).map((k) => [`${k.unitId}|${k.skill}`, k]));
    const next = applyKnowledgeWrites(new Map([...stored].map(([key, k]) => [key, k.K])), writes);
    const rows: KnowledgeRow[] = [];
    for (const w of writes) {
      const key = `${w.unitId}|${w.skill}`;
      if (rows.some((r) => `${r.unitId}|${r.skill}` === key)) continue;
      rows.push({ profileId, unitId: w.unitId, skill: w.skill, K: next.get(key) ?? w.K, source: w.source, inferred: w.inferred, confidence: w.confidence, updatedAt: now });
    }
    await repo.putKnowledge(rows);
  }

  /** ADR-0047 profile setting "Offer word pieces" (default on). */
  /** ADR-0059: the word splitter for pieces (the pack's splitter, else its build-time tokens), as an args fragment. */
  private async tokenizerOf(pack: LanguagePack): Promise<{ tokenize?: (text: string) => WordSegment[] }> {
    const tokenize = await piecesTokenizer(pack);
    return tokenize ? { tokenize } : {};
  }

  async piecesEnabled(profileId: string): Promise<boolean> {
    return (await this.repos.core.getSetting<boolean>(profileId, 'offerPieces')) ?? true;
  }

  /**
   * ADR-0047 §1: pieces for the step's first expected answer; distractors from other answers of the same pack —
   * near-miss first (same cluster, then same kind), then the other answers of this session.
   */
  private async attachPieces(pc: PiecesCtx, st: SessionStep): Promise<void> {
    const set = await this.piecesFor(pc, st, st.task);
    if (set) st.pieces = set;
    // ADR-0059: the guess-first card has the same help ladder (its pieces are no evidence either way: pretest events)
    if (st.pretest) {
      const pre = await this.piecesFor(pc, st, st.pretest);
      if (pre) st.pretestPieces = pre;
    }
  }

  private async piecesFor(pc: PiecesCtx, st: SessionStep, task: RecallTask): Promise<SessionStep['pieces']> {
    const answer = task.expected[0];
    if (!answer) return undefined;
    const tokenize = task.checkWith === 'pack' ? pc.tokenize : undefined;
    // addenda 2/3: one word the pack does not split would only give letter fragments — it stays typed; ADR-0088 on the
    // on-ramp it is offered whole among whole-word distractors (never letter fragments)
    if (!piecesMeaningful(answer, tokenize) && !pc.onRamp) return undefined;
    const self = pc.rows.find((r) => r.id === task.unitId);
    const others = pc.rows.filter((r) => r.id !== task.unitId);
    // meaning answers: only units of the same kind — a grammar unit's gloss describes the point ("accent marks by
    // stress type"), so its words are no translation and make junk distractors
    const sameCluster = self?.clusterId ? others.filter((r) => r.clusterId === self.clusterId && (task.checkWith === 'pack' || r.kind === self.kind)) : [];
    const sameKind = others.filter((r) => r.kind === self?.kind && !sameCluster.includes(r));
    const nearCandidates = [...shuffled(sameCluster, pc.rng), ...shuffled(sameKind, pc.rng)];
    const nearRows = nearCandidates.slice(0, PIECES_NEAR_UNITS);
    const pool: PiecePoolEntry[] = [];
    if (task.checkWith === 'pack') {
      // ADR-0097: distractors come from sentences already on the device (a lesson never fetches a piece just for a
      // distractor); the first PIECES_NEAR_UNITS candidates that have theirs. Everything on the device = the same choice as before.
      let used = 0;
      for (const r of nearCandidates) {
        if (used >= PIECES_NEAR_UNITS) break;
        const ctx = (await pc.repo.contextsForUnit(r.id, { fetch: false }))[0];
        if (!ctx) continue;
        used++;
        const span = (ctx.json as { targetSpan?: [number, number] } | null)?.targetSpan;
        if (span) pool.push({ text: ctx.text.slice(span[0], span[1]), near: true });
      }
    } else {
      for (const r of nearRows) {
        const glosses = (((r.json ?? {}) as { record?: { glosses?: Record<string, string> } }).record?.glosses ?? {}) as Record<string, string>;
        const lang = pc.supportLangs.find((l) => glosses[l]) ?? task.cueLang;
        const g = glossAlternatives(glosses[lang] ?? '')[0];
        if (g) pool.push({ text: g, near: true });
      }
    }
    for (const o of pc.steps) if (o !== st && o.task.checkWith === task.checkWith && o.task.expected[0]) pool.push({ text: o.task.expected[0] });
    const set = buildPieces({ answer, pool, rng: pc.rng, ...(tokenize ? { tokenize } : {}) });
    return set.options.length >= 2 && set.answer.length <= PIECES_MAX_NEEDED ? { options: set.options, join: set.join } : undefined;
  }

  /** ADR-0096: word pieces (ADR-0047) for steps of a focused round, under the existing rule (screen only, reviews of
   * fragile items below PIECES_MAX_STABILITY_DAYS, a re-ask after a miss always). */
  async offerPieces(args: { pack: LanguagePack; profileId: string; supportLangs: string[]; steps: SessionStep[]; kind: 'review' | 'reask'; context?: PickerContext }): Promise<void> {
    if (!(await this.piecesEnabled(args.profileId))) return;
    const repo = await this.repos.lang(args.pack.manifest.lang);
    const [rows, cards] = await Promise.all([repo.listUnits(), repo.listCards(args.profileId)]);
    const pc: PiecesCtx = { repo, rows, steps: args.steps, supportLangs: args.supportLangs, rng: this.rng.fork('pieces'), ...(await this.tokenizerOf(args.pack)) };
    for (const st of args.steps) {
      const card = cards.find((c) => c.unitId === st.task.unitId && c.facet === st.task.facet);
      if (piecesOffered({ enabled: true, mode: 'screen', context: args.context ?? 'home', kind: args.kind, stability: card?.stability ?? 0 })) await this.attachPieces(pc, st);
    }
  }

  /** A recall task for one unit/facet (practice context rotation); used by placement and challenges. */
  async taskForUnit(args: { profileId: string; lang: string; unit: SeedUnit; facet: FacetCode; supportLangs: string[]; avoid?: string | readonly string[]; preferUnseen?: boolean }): Promise<RecallTask | undefined> {
    const repo = await this.repos.lang(args.lang);
    const tc: TaskCtx = { repo, profileId: args.profileId, supportLangs: args.supportLangs, cueLangs: args.supportLangs, rng: this.rng.fork('unit-task'), slang: 'recognition', events: await repo.listEvents(args.profileId), cards: await repo.listCards(args.profileId) };
    return this.taskFor(tc, args.unit, args.facet, args.avoid, false, args.preferUnseen);
  }

  private async taskFor(tc: TaskCtx, u: SeedUnit, facet: FacetCode, avoidAny?: string | readonly string[], audit = false, preferUnseen = false): Promise<RecallTask | undefined> {
    // one id: the §26.4 re-ask (relaxed when the unit has no other context); a list: ADR-0064 "Practise these" (strict)
    const avoid = typeof avoidAny === 'string' ? avoidAny : undefined;
    const avoidIds = typeof avoidAny === 'string' ? undefined : avoidAny;
    const [contexts, seen] = await Promise.all([tc.repo.contextsForUnit(u.id), tc.repo.listContextsSeen(tc.profileId, u.id)]);
    const byCtx = new Map(contexts.map((c) => [c.id, c]));
    const voided = new Set(tc.events.filter((e) => e.voidsEventId).map((e) => e.voidsEventId));
    const ownRegisterSuccesses = tc.events.filter((e) => e.unitId === u.id && e.facet === facet && e.correct && !e.voidsEventId && !voided.has(e.id) && (e.register ?? byCtx.get(e.contextId ?? '')?.register) === (u.register ?? 'neutral')).length;
    const variantActive = tc.cards.some((c) => c.unitId === u.id && c.facet === 'V' && c.status === 'active');
    const requireUnseen = preferUnseen || needsUnseenContext(tc.events, u.id, facet);
    const rot = { unit: { id: u.id, ...(u.register ? { register: u.register } : {}) }, facet, slang: tc.slang, contexts, seen, ownRegisterSuccesses, variantActive, rng: tc.rng, requireUnseen, ...(avoid ? { avoidId: avoid } : {}), ...(avoidIds?.length ? { avoidIds } : {}), ...(tc.simpler?.has(`${u.id}|${facet}`) ? { preferSimple: true } : {}), ...(tc.maxTokens !== undefined && tc.tokens ? { maxTokens: tc.maxTokens, tokens: tc.tokens } : {}) };
    // §17: an audit uses a held-out context when the unit has one, else one not shown recently
    const picked = audit ? pickAuditContext({ ...rot, now: this.clock.now().getTime() }) : { context: rotateContext({ ...rot, purpose: 'practice' }), heldOut: false };
    const ctx = picked?.context;
    if (!picked || !ctx || ctx.id === avoid || avoidIds?.includes(ctx.id)) return undefined;
    // §26.6: rotate the cue language away from the unit's last cue (text mode only until paraphrases/pictures exist).
    const lastEv = tc.events.filter((e) => e.unitId === u.id && e.cueLang).sort((a, b) => b.ts - a.ts)[0];
    const cue = chooseCue({ langs: tc.cueLangs.filter((l) => ctx.gloss[l]), modes: ['text'], ...(lastEv?.cueLang ? { last: { lang: lastEv.cueLang, mode: 'text' as const } } : {}), rng: tc.rng });
    const task = buildRecallTask(u, facet, ctx, tc.supportLangs, cue.lang || undefined);
    return picked.heldOut ? { ...task, heldOut: true } : task;
  }

  private readonly sessionRescues = new Map<string, number>();

  /** §14 decision after an Again; an offer marks the card (lapseRescueOffered = 1) and counts against the caps. */
  private async rescueFor(repo: LangRepo, profileId: string, lang: string, sessionId: string, card: CardRow, today: string): Promise<'offer' | 'leech' | undefined> {
    const events = await repo.listEvents(profileId);
    const voided = new Set(events.filter((e) => e.voidsEventId).map((e) => e.voidsEventId));
    const sessionFails = events.filter((e) => e.sessionId === sessionId && e.unitId === card.unitId && e.facet === card.facet && e.kind === 'review' && e.correct === false && !voided.has(e.id)).length;
    const dayKey = `rescues:${lang}`;
    const day = (await this.repos.core.getSetting<{ day: string; n: number }>(profileId, dayKey)) ?? { day: today, n: 0 };
    const dayRescues = day.day === today ? day.n : 0;
    const never = ((await this.repos.core.getSetting<string[]>(profileId, `noRescue:${lang}`)) ?? []).includes(`${card.unitId}|${card.facet}`);
    const d = rescueDecision({ card, rating: 1, sessionFails, sessionRescues: this.sessionRescues.get(sessionId) ?? 0, dayRescues, never, mode: 'screen' });
    if (d === 'offer') {
      await repo.putCards([{ ...card, lapseRescueOffered: 1 }]);
      this.sessionRescues.set(sessionId, (this.sessionRescues.get(sessionId) ?? 0) + 1);
      await this.repos.core.putSetting({ profileId, key: dayKey, value: { day: today, n: dayRescues + 1 }, updatedAt: this.clock.now().getTime() });
      return 'offer';
    }
    return d === 'leech' ? 'leech' : undefined;
  }

  private async hookFor(repo: LangRepo, profileId: string, unitId: string, facet: FacetCode, events: ReviewEvent[]): Promise<SessionStep['hook']> {
    const mine = (await repo.listMnemonics(profileId, unitId)).filter((m) => m.status === 'mine').sort((a, b) => b.updatedAt - a.updatedAt)[0];
    if (!mine) return undefined;
    const hidden = mine.hiddenBehindHint || hookHidden(mine, events.filter((e) => e.unitId === unitId), facet);
    if (hidden && !mine.hiddenBehindHint) await repo.putMnemonic({ ...mine, hiddenBehindHint: true, updatedAt: this.clock.now().getTime() });
    return { text: mine.text, hidden };
  }

  /** §14 rescue choice: saves the hook (status 'mine') and returns the re-test step (caller places it 3–5 items later). */
  async saveHook(args: { pack: LanguagePack; profileId: string; unitId: string; facet: FacetCode; type: MnemonicRow['type']; text: string; source: MnemonicRow['source']; supportLangs: string[] }): Promise<SessionStep | undefined> {
    const repo = await this.repos.lang(args.pack.manifest.lang);
    const now = this.clock.now().getTime();
    await repo.putMnemonic({ id: uuidv7(this.clock, this.rng), profileId: args.profileId, unitId: args.unitId, type: args.type, text: args.text.trim(), status: 'mine', source: args.source, hiddenBehindHint: false, createdAt: now, updatedAt: now });
    const unit = await this.unitOf(repo, args.unitId);
    if (!unit) return undefined;
    const tc: TaskCtx = { repo, profileId: args.profileId, supportLangs: args.supportLangs, cueLangs: args.supportLangs, rng: this.rng.fork('retest'), slang: 'recognition', events: await repo.listEvents(args.profileId), cards: await repo.listCards(args.profileId) };
    const t = await this.taskFor(tc, unit, args.facet);
    if (!t) return undefined;
    const step: SessionStep = { task: t, hook: { text: args.text.trim(), hidden: false } };
    // ADR-0047: the re-test after a miss may be built from pieces (screen session)
    if (await this.piecesEnabled(args.profileId)) await this.attachPieces({ repo, rows: await repo.listUnits(), steps: [], supportLangs: args.supportLangs, rng: this.rng.fork('pieces'), ...(await this.tokenizerOf(args.pack)) }, step);
    return step;
  }

  /** "Not now" keeps the one-time offer used; "Never for this item" also stops future offers. */
  async declineRescue(args: { lang: string; profileId: string; unitId: string; facet: FacetCode; never: boolean }): Promise<void> {
    if (!args.never) return;
    const key = `noRescue:${args.lang}`;
    const list = (await this.repos.core.getSetting<string[]>(args.profileId, key)) ?? [];
    await this.repos.core.putSetting({ profileId: args.profileId, key, value: [...new Set([...list, `${args.unitId}|${args.facet}`])], updatedAt: this.clock.now().getTime() });
  }

  /** §14 leech options: park PARK_DAYS (manual event, FSRS intact), simpler context, or keep as is. */
  async leechChoice(args: { pack: LanguagePack; profileId: string; unitId: string; facet: FacetCode; choice: 'park' | 'simpler' | 'keep'; sessionId: string }): Promise<void> {
    const lang = args.pack.manifest.lang;
    const repo = await this.repos.lang(lang);
    const now = this.clock.now();
    if (args.choice === 'park') {
      const card = await repo.getCard(args.profileId, args.unitId, args.facet);
      if (!card) return;
      const ev: ReviewEvent = { id: uuidv7(this.clock, this.rng), profileId: args.profileId, lang, ts: now.getTime(), dayKey: this.clock.localDayKey(now), sessionId: args.sessionId, deviceId: await this.deviceId(), kind: 'manual', unitId: args.unitId, facet: args.facet, taskType: 'park', mode: 'screen', evidenceWeight: 0, masteryEligible: false, schedulerVersion: card.schedulerVersion };
      await repo.recordReview(ev, [parkCard(card, now)]);
    } else if (args.choice === 'simpler') {
      const key = `simplerContext:${lang}`;
      const list = (await this.repos.core.getSetting<string[]>(args.profileId, key)) ?? [];
      await this.repos.core.putSetting({ profileId: args.profileId, key, value: [...new Set([...list, `${args.unitId}|${args.facet}`])], updatedAt: now.getTime() });
    }
  }

  async modelFor(repo: LangRepo, profileId: string, lang: string, manifest: PackManifestLite, beforeSession?: string) {
    const [rows, all, langs] = await Promise.all([repo.listUnits(), repo.listEvents(profileId), this.repos.core.listProfileLangs(profileId)]);
    // ADR-0091: the estimate as it stood before one session (the stamp moment's drive starts there)
    const events = beforeSession === undefined ? all : all.filter((e) => e.sessionId !== beforeSession);
    const units = rows.map(seedUnitOf);
    const byId = new Map(units.map((u) => [u.id, u]));
    const unitOf = (id: string) => {
      const u = byId.get(id);
      return u ? { id, difficulty: u.difficulty ?? 0, ...(u.clusterId ? { clusterId: u.clusterId } : {}) } : undefined;
    };
    const selfRated = langs.find((l) => l.lang === lang)?.selfRatedLevel;
    const model = buildLearnerModel({ params: manifest.frontier, d0: levelSeed(manifest.levels, selfRated), receptionOnly: manifest.levelsReceptionOnly, events, unitOf });
    return { units, events, model, unitOf };
  }

  /** §6.5 rulers: θ, displayed position (θ − offset) and the tick label per skill. */
  async levels(args: { profileId: string; lang: string; manifest: PackManifestLite; /** ADR-0091: leave this session's evidence out */ beforeSession?: string }): Promise<Record<ModelSkill, { theta: number; position: number; label: string }>> {
    const repo = await this.repos.lang(args.lang);
    const { model } = await this.modelFor(repo, args.profileId, args.lang, args.manifest, args.beforeSession);
    const out = {} as Record<ModelSkill, { theta: number; position: number; label: string }>;
    for (const s of MODEL_SKILLS) {
      const theta = model.theta(`skill:${s}`);
      const position = theta - (args.manifest.frontier.skillOffsets[s] ?? 0);
      out[s] = { theta, position, label: rulerFor(position, args.manifest.levels).label };
    }
    return out;
  }

  /** UI_SPEC §3.11 Progress v1: rulers (position, label, ticks) and the honest-mastery counters. */
  async progress(args: { profileId: string; lang: string; manifest: PackManifestLite }): Promise<{
    rulers: Record<ModelSkill, { theta: number; position: number; label: string }>;
    ticks: { position: number; label: string }[];
    summary: ProgressSummary;
  }> {
    const [rulers, summary] = await Promise.all([this.levels(args), this.masterySummary(args)]);
    return { rulers, ticks: rulerTicks(args.manifest.levels), summary };
  }

  /** The honest-mastery counters of Progress alone (no rulers): also read by the ADR-0081 milestones on the home screen. */
  async masterySummary(args: { profileId: string; lang: string }): Promise<ProgressSummary> {
    const repo = await this.repos.lang(args.lang);
    const [rows, events] = await Promise.all([repo.listUnits(), repo.listEvents(args.profileId)]);
    const pool = await this.poolStatuses(repo, rows, events);
    return progressSummary({ units: rows.map(seedUnitOf), events, dayOf: (ts) => this.clock.localDayKey(new Date(ts)), poolStatus: (id) => pool.get(id) ?? 'ok' });
  }

  /** Path map (UI_SPEC §3.18): the units in curriculum order with their honest-mastery state (read-only). */
  async pathUnits(args: { profileId: string; lang: string }): Promise<{ row: ContentUnitRow; order: number; state: UnitMasteryState }[]> {
    const repo = await this.repos.lang(args.lang);
    const [rows, events] = await Promise.all([repo.listUnits(), repo.listEvents(args.profileId)]);
    const pool = await this.poolStatuses(repo, rows, events);
    const units = rows.map(seedUnitOf);
    const states = unitStates({ units, events, dayOf: (ts) => this.clock.localDayKey(new Date(ts)), poolStatus: (id) => pool.get(id) ?? 'ok' });
    return rows.map((row, k) => ({ row, order: units[k]!.order, state: states[row.id] ?? 'new' })).sort((a, b) => a.order - b.order || (a.row.id < b.row.id ? -1 : 1));
  }

  /** UI_SPEC §3.17a Library (read-only): the §8.4 state of every course unit, by the same fold and pool rule as Progress. */
  async unitStatuses(args: { profileId: string; lang: string }): Promise<Record<string, UnitMasteryState>> {
    const repo = await this.repos.lang(args.lang);
    const [rows, events] = await Promise.all([repo.listUnits(), repo.listEvents(args.profileId)]);
    const pool = await this.poolStatuses(repo, rows, events);
    const st = libraryStatuses({ units: rows.map(seedUnitOf), events, dayOf: (ts) => this.clock.localDayKey(new Date(ts)), poolStatus: (id) => pool.get(id) ?? 'ok' });
    return Object.fromEntries(st);
  }

  /**
   * ADR-0094 what opens the trip's places: the level the learner STARTED at and the course words and patterns met since
   * (all course units, units with evidence), optionally as they stood before one session (the stamp moment's drive
   * starts there). Derived from the append-only review log, nothing stored; a level estimate that moves later plays no part.
   */
  async cityOpening(args: { profileId: string; lang: string; manifest: PackManifestLite; beforeSession?: string }): Promise<PlaceOpening> {
    const repo = await this.repos.lang(args.lang);
    const [rows, all, langs] = await Promise.all([repo.listUnits(), repo.listEvents(args.profileId), this.repos.core.listProfileLangs(args.profileId)]);
    const events = args.beforeSession === undefined ? all : all.filter((e) => e.sessionId !== args.beforeSession);
    return this.openingFrom(args.manifest, rows, events, langs.find((l) => l.lang === args.lang)?.selfRatedLevel);
  }

  private openingFrom(manifest: PackManifestLite, rows: readonly ContentUnitRow[], events: readonly ReviewEvent[], selfRated: string | undefined): PlaceOpening {
    const start = startEvents(events);
    const ids = new Set(rows.map((r) => r.id));
    const startLevel = this.readingPosition(manifest, rows.map(seedUnitOf), start as ReviewEvent[], selfRated);
    return { startLevel, progress: Math.max(0, unitsMet(events, ids) - unitsMet(start, ids)), unit: gateUnitOf(rows) };
  }

  /** §5 tiers: pack flag `contextPoolShort`, or a user unit (< 3 contexts / no held-out) → "learning" (units with evidence only). */
  private async poolStatuses(repo: LangRepo, rows: readonly ContentUnitRow[], events: readonly ReviewEvent[]): Promise<Map<string, 'learning' | 'ok'>> {
    const pool = new Map<string, 'learning' | 'ok'>();
    const seen = new Set(events.map((e) => e.unitId));
    for (const r of rows) {
      if (!seen.has(r.id)) continue;
      const j = (r.json ?? {}) as { contextPoolShort?: boolean; record?: { contextPoolShort?: boolean } };
      const unit = { id: r.id, kind: r.kind, contextPoolShort: !!(j.contextPoolShort ?? j.record?.contextPoolShort) };
      const probe = contextPoolStatus(unit, []);
      pool.set(r.id, probe === 'learning' && !unit.contextPoolShort ? contextPoolStatus(unit, await repo.contextsForUnit(r.id, { fetch: false })) : probe);
    }
    return pool;
  }

  /** §6.4a next probe item for one global skill cell (ADR-0037); undefined = this skill is done. */
  async probeNext(args: { profileId: string; lang: string; manifest: PackManifestLite; skill: 'written_production' | 'reading'; sessionId: string; supportLangs: string[]; asked?: string[]; budget?: number }): Promise<{ task: RecallTask } | undefined> {
    const repo = await this.repos.lang(args.lang);
    const { units, events, model, unitOf } = await this.modelFor(repo, args.profileId, args.lang, args.manifest);
    const facet: FacetCode = args.skill === 'reading' ? 'R' : 'W';
    // §6.4 cells (`asked` given): only this cell's answers form its history; units probed in other cells are left out
    const inSession = events.filter((e) => e.kind === 'probe' && e.sessionId === args.sessionId);
    const elsewhere = args.asked ? new Set(inSession.filter((e) => !args.asked!.includes(e.unitId)).map((e) => e.unitId)) : new Set<string>();
    const eligible = units.filter((u) => !elsewhere.has(u.id) && (facet === 'W' ? !u.recognitionOnly && u.kind !== 'chunk' : Object.keys(u.glosses ?? {}).length > 0));
    const probeUnits = eligible.map((u) => ({ id: u.id, dEff: model.dEff(unitOf(u.id)!, facet) }));
    const history: ProbeAnswer[] = inSession
      .filter((e) => e.facet === facet && (!args.asked || args.asked.includes(e.unitId)))
      .sort((a, b) => a.ts - b.ts)
      .map((e) => ({ unitId: e.unitId, dEff: model.dEff(unitOf(e.unitId) ?? { id: e.unitId, difficulty: 0 }, facet), correct: !!e.correct, sure: e.confidence === 'sure' }));
    const theta = model.theta(`skill:${args.skill}`);
    const tc: TaskCtx = { repo, profileId: args.profileId, supportLangs: args.supportLangs, cueLangs: args.supportLangs, rng: this.rng.fork('probe'), slang: 'recognition', events, cards: [] };
    const skipped = new Set<string>();
    for (let guard = 0; guard < 5; guard++) {
      const next = nextProbe({ units: probeUnits.filter((u) => !skipped.has(u.id)), history, p0: (u) => model.predictAt(theta, unitOf(u.id)!, facet, 'typed'), ...(args.budget ? { budget: args.budget } : {}) });
      if (!next) return undefined;
      const t = await this.taskFor(tc, eligible.find((u) => u.id === next.id)!, facet);
      if (t) return { task: t };
      skipped.add(next.id); // no usable context: skip the unit
    }
    return undefined;
  }

  /** §6.4a probe answer: `probe` event, weight 1, never FSRS or mastery; `response` null = "I don't know". */
  async probeSubmit(args: { task: RecallTask; pack: LanguagePack; profileId: string; sessionId: string; response: string | null; confidence?: 'sure' | 'unsure'; rtMs: number; mode?: CheckMode }): Promise<{ correct: boolean }> {
    const lang = args.pack.manifest.lang;
    const repo = await this.repos.lang(lang);
    await this.loadCues(args.pack);
    const correct = args.response !== null && this.check(args.task, args.pack, args.response, args.mode).correct;
    const now = this.clock.now();
    const ev: ReviewEvent = {
      id: uuidv7(this.clock, this.rng),
      profileId: args.profileId,
      lang,
      ts: now.getTime(),
      dayKey: this.clock.localDayKey(now),
      sessionId: args.sessionId,
      deviceId: await this.deviceId(),
      kind: 'probe',
      unitId: args.task.unitId,
      facet: args.task.facet,
      taskType: args.task.taskType,
      contextId: args.task.contextId,
      mode: 'screen',
      taskFormat: 'typedShort',
      response: { text: args.response ?? '' },
      correct,
      ...(args.response !== null && args.confidence ? { confidence: args.confidence } : {}),
      rtMs: args.rtMs,
      evidenceWeight: 1,
      masteryEligible: false,
      schedulerVersion: schedulerVersion(),
    };
    await repo.recordReview(ev, []);
    return { correct };
  }

  /** §26.1: pretest in another practice context + NOTICE_ITEMS span-tap items (other contexts when available). */
  private async firstEncounter(tc: TaskCtx, u: SeedUnit, entry: RecallTask): Promise<Pick<SessionStep, 'pretest' | 'notice'>> {
    const pretest = await this.taskFor(tc, u, entry.facet, entry.contextId);
    const glossLang = tc.supportLangs.find((l) => u.glosses?.[l]);
    // ADR-0059: plain words, never a meta label (the UI prefers the pack's task cue when it has one)
    const meaning = plainGloss(glossLang ? u.glosses![glossLang]! : (u.meaning ?? ''));
    const meaningLang = glossLang ?? Object.keys(u.glosses ?? {})[0] ?? '';
    if (!meaning) return pretest ? { pretest } : {};
    const contexts = (await tc.repo.contextsForUnit(u.id)).filter((c) => !isHeldOutFor(c, u.id) && c.id !== entry.contextId && (c.json as { targetSpan?: unknown } | null)?.targetSpan);
    const order = [...contexts].map((c) => ({ c, k: tc.rng.next() + (c.id === pretest?.contextId ? 1 : 0) })).sort((a, b) => a.k - b.k);
    const notice: NoticeTask[] = order.slice(0, NOTICE_ITEMS).map(({ c }) => ({
      unitId: u.id,
      contextId: c.id,
      text: c.text,
      span: (c.json as { targetSpan: [number, number] }).targetSpan,
      meaning,
      meaningLang,
      ...(c.audio ? { clipHash: c.audio.clipHash } : {}),
    }));
    return { ...(pretest ? { pretest } : {}), ...(notice.length ? { notice } : {}) };
  }

  /** §26.1 step 1: logs the guess (`response` null = "I don't know"); FSRS untouched, no card created. */
  async pretest(args: { step: SessionStep; pack: LanguagePack; profileId: string; sessionId: string; response: string | null; confidence?: 'sure' | 'unsure'; rtMs: number; mode?: CheckMode; /** ADR-0059 help ladder: the pattern hint was shown */ hintsUsed?: number; format?: 'typed' | 'pieces' }): Promise<{ correct: boolean; collapse: boolean; check?: CheckResult; expected: string[] }> {
    const task = args.step.pretest;
    if (!task) throw new Error('step has no pretest');
    const pieces = args.format === 'pieces' && !!args.step.pretestPieces;
    await this.loadCues(args.pack);
    // learner check 9 Dec 2026: the guess gets a verdict line, so the check result goes back to the card
    const check = args.response !== null ? this.check(task, args.pack, args.response, pieces ? 'lenient' : args.mode) : undefined;
    const correct = !!check?.correct;
    const confidence = args.response !== null ? args.confidence : undefined;
    const repo = await this.repos.lang(args.pack.manifest.lang);
    const ev = evidenceOnlyEvent({ kind: 'pretest', clock: this.clock, rng: this.rng, profileId: args.profileId, lang: args.pack.manifest.lang, deviceId: await this.deviceId(), sessionId: args.sessionId, unitId: task.unitId, facet: task.facet, contextId: task.contextId, taskType: task.taskType, correct, ...(confidence ? { confidence } : {}), response: args.response ?? '', rtMs: args.rtMs, ...(args.hintsUsed ? { hintsUsed: args.hintsUsed } : {}), ...(pieces ? { taskFormat: 'pieces' as const } : {}) });
    await repo.recordReview(ev, []);
    // a guess helped by the pattern or built from pieces never collapses the explanation
    const expected = equivalentAnswers(task.expected, this.cueCache.get(args.pack)?.items[task.unitId] ?? undefined);
    return { correct, collapse: !args.hintsUsed && !pieces && explanationCollapsed({ correct, ...(confidence ? { confidence } : {}) }), ...(check ? { check } : {}), expected };
  }

  /** §26.1 step 3: a span tap is exposure on R (not recall evidence; any span may be tapped). */
  async notice(args: { step: SessionStep; pack: LanguagePack; notice: NoticeTask; hit: boolean; profileId: string; sessionId: string; rtMs: number }): Promise<void> {
    const lang = args.pack.manifest.lang;
    const repo = await this.repos.lang(lang);
    const ev = evidenceOnlyEvent({ kind: 'exposure', clock: this.clock, rng: this.rng, profileId: args.profileId, lang, deviceId: await this.deviceId(), sessionId: args.sessionId, unitId: args.notice.unitId, facet: 'R', contextId: args.notice.contextId, taskType: 'notice', correct: args.hit, rtMs: args.rtMs });
    await repo.recordReview(ev, []);
  }

  /** ADR-0072: a "pick the meaning" answer → weak evidence on the unit (Hard / Again at 0.5, never mastery-eligible),
   * event and card written together; nothing without an active card. Scene questions write nothing. */
  async listenAnswer(a: { profileId: string; lang: string; sessionId: string; profile: Profile; task: ListenTask; choice: number; rtMs: number; replays: number }): Promise<void> {
    if (a.task.kind !== 'meaning') return;
    const repo = await this.repos.lang(a.lang);
    const card = listenCard(await repo.listCards(a.profileId), a.task.unitId);
    if (!card) return;
    const out = listenEvent({ task: a.task, choice: a.choice, card, sched: this.sched, clock: this.clock, rng: this.rng, lang: a.lang, deviceId: await this.deviceId(), sessionId: a.sessionId, profile: a.profile, rtMs: a.rtMs, replays: a.replays });
    await repo.recordReview(out.event, [out.card]);
  }

  /** Learner check S2-4: the pack's task cues, loaded once per pack, so `check` knows a unit's interchangeable forms. */
  private readonly cueCache = new WeakMap<LanguagePack, PackTaskCues | null>();
  async loadCues(pack: LanguagePack): Promise<void> {
    if (!this.knownCache.has(pack)) {
      // ADR-0070: the pack's word list tells a typo from another real word (a wrong ending)
      const g = pack.glossary ? await Promise.all([pack.glossary.load(), import('../reader/Glossary')]).then(([d, m]) => m.indexGlossary(d, (x: string) => x.normalize('NFC').toLocaleLowerCase(pack.manifest.bcp47)), () => null) : null;
      this.knownCache.set(pack, g ? (w: string) => g.find([w]).length > 0 : null);
    }
    if (this.cueCache.has(pack)) return;
    this.cueCache.set(pack, pack.cues ? await pack.cues.load().catch(() => null) : null);
  }
  private readonly knownCache = new WeakMap<LanguagePack, ((word: string) => boolean) | null>();

  /** Checks the answer with the pack (TL) or the gloss normaliser (meaning recall). A TL answer may use any form the
   * pack marks interchangeable for the unit (cues `same`; call `loadCues` first — the submit paths do). */
  check(task: RecallTask, pack: LanguagePack, response: string, mode: CheckMode = 'lenient'): CheckResult {
    if (task.checkWith === 'pack') {
      const forms = equivalentAnswers(task.expected, this.cueCache.get(pack)?.items[task.unitId] ?? undefined);
      const r = pack.check.check(response, { forms, unitId: task.unitId, facet: task.facet }, { mode });
      if (r.correct || r.partial || mode !== 'lenient') return r;
      // ADR-0070: one slipped letter is right but weak (Hard, never mastery-eligible), unless it makes another real word
      const slip = typoMatch(response, forms, (x) => pack.text.normalise(x), this.knownCache.get(pack) ?? undefined);
      return slip ? { correct: true, partial: 'minor', acceptedAs: slip, errorTags: ['TYPO'] } : r;
    }
    return checkGloss(response, task.expected, task.expectedLang);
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
    /** §26.3 clean-run item (normal review, never mastery-eligible). */
    cleanRun?: boolean;
    /** ADR-0047: 'pieces' = `response` was built from the step's word pieces (checked leniently, never eligible). */
    format?: 'typed' | 'pieces';
    /** Picker context of the session (word pieces on the re-ask only on screen). */
    context?: PickerContext;
    /** ADR-0064: a round from one cluster only is not a mixed block (§8.1 rule 6): normal review, never eligible. */
    singleCluster?: boolean;
    /** ADR-0096 Revise: a normal review that is never mastery-eligible; word pieces still count as pieces (Hard at 0.5). */
    neverEligible?: boolean;
    /** ADR-0108: the mode the answer was given in, written on the event. */
    origin?: 'revise';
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
    const pieces = args.format === 'pieces' && !!step.pieces && !args.cleanRun;
    await this.loadCues(pack);
    const check = this.check(step.task, pack, args.response, pieces ? 'lenient' : args.mode);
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
    // §17: an audit item still open this week is logged as kind 'audit' and updates the audit row and counters
    const auditOpen = step.audit ? (await repo.listAudits(args.profileId, 'scheduled')).some((a) => a.id === step.audit!.auditId) : false;
    const priorEvents = auditOpen ? await repo.listEvents(args.profileId) : [];
    const g = gradeRecall({ task: step.task, card, answer, sched: this.sched, clock: this.clock, rng: this.rng, lang, deviceId, sessionId: args.sessionId, profile: args.profile, guard: this.guards.get(lang) ?? 'ok', ...(auditOpen ? { kind: 'audit' as const } : {}), ...(args.cleanRun || args.singleCluster || args.neverEligible ? { cleanRun: true } : {}), ...(pieces ? { taskFormat: 'pieces' as const } : {}), ...(args.origin ? { origin: args.origin } : {}) });
    // §26.2 probation: an Again before probationUntil on a challenge-seeded card resets it to New (ADR-0039 item 4)
    const probation = g.event.rating !== undefined ? probationReview({ card, rating: g.event.rating, ts: g.event.ts }) : undefined;
    if (probation?.reset && probation.card) g.card = probation.card;
    const side = auditOpen && step.audit ? await this.auditWrites(repo, args.profileId, step.audit.auditId, g.event, priorEvents) : undefined;
    const others = introduced.filter((c) => c.facet !== step.task.facet);
    // §2.3: a card that reached the unlock stability makes its locked target facets `ready` (same transaction).
    const allCards = await repo.listCards(args.profileId);
    const unitCards = introduced.length ? introduced : allCards.filter((c) => c.unitId === step.task.unitId);
    const unit = step.intro ?? (await this.unitOf(repo, step.task.unitId));
    const unlocked = unit ? unlockAfterApply(unit, g.card, unitCards, now, {}) : [];
    const merged = [...others.filter((o) => !unlocked.some((u) => u.facet === o.facet)), ...unlocked];
    // §4: siblings due today wait until tomorrow (written in the same transaction; FSRS state unchanged).
    const today = this.clock.localDayKey(now);
    const reviewedToday = new Set((await repo.listEvents(args.profileId)).filter((e) => e.dayKey === today).map((e) => `${e.unitId}|${e.facet}`));
    const siblingUnits = (await repo.listUnits()).map((r) => ({ id: r.id, ...(r.variantGroupId ? { variantGroupId: r.variantGroupId } : {}) }));
    const buried = buryAfterReview(g.card, allCards, siblingUnits, this.clock, reviewedToday).filter((b) => !merged.some((m) => m.facet === b.facet && m.unitId === b.unitId));
    await repo.recordReview(g.event, [g.card, ...merged, ...buried], side ?? {});
    if (probation?.knowledge.length) await this.applyKnowledge(repo, args.profileId, probation.knowledge);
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
    let out: SubmitResult = { check, event: g.event, cardBefore: card, cardAfter: g.card, expected: step.task.expected[0] ?? '' };
    if (g.event.rating === 1) {
      const rescue = await this.rescueFor(repo, args.profileId, lang, args.sessionId, g.card, today);
      if (rescue) out = { ...out, rescue, cardAfter: rescue === 'offer' ? { ...g.card, lapseRescueOffered: 1 } : g.card };
    }
    if (!g.event.misconception || !unit) return out;
    // §26.4 (4) error bank, (2) re-ask in a different context (the caller places it 3–5 items later)
    // §13: one row per (tag, normalised answer); review rows propose no error cloze (writing/conversation/speaking do)
    const fallback = unit.kind === 'lexeme' ? 'LX' : 'GR';
    const bank = addError({ tag: g.event.errorTags?.[0] ?? fallback, original: g.event.response?.text ?? '', corrected: out.expected, explanation: '', source: 'review', unitId: unit.id }, await repo.listErrorBank(args.profileId), { now: g.event.ts, id: uuidv7(this.clock, this.rng), profileId: args.profileId, fallbackGroup: fallback });
    await repo.putErrorEntry(bank.row);
    const prof = await this.repos.core.getProfile(args.profileId);
    const pl = (await this.repos.core.listProfileLangs(args.profileId)).find((l) => l.lang === lang);
    const events = await repo.listEvents(args.profileId);
    const cueLangs = cueLanguages(step.task.cueLang ? [step.task.cueLang] : [], prof?.repertoire.languages ?? []);
    const tc: TaskCtx = { repo, profileId: args.profileId, supportLangs: prof ? helpLangs(prof) : [step.task.cueLang], cueLangs: cueLangs.length ? cueLangs : [step.task.cueLang], rng: this.rng.fork('reask'), slang: pl?.slang ?? 'recognition', events, cards: await repo.listCards(args.profileId) };
    const t = await this.taskFor(tc, unit, step.task.facet, step.task.contextId);
    if (!t) return out;
    const reask: SessionStep = { task: t, reask: true };
    // ADR-0047: the re-ask after a miss may be built from pieces (screen only)
    if ((await this.piecesEnabled(args.profileId)) && piecesOffered({ enabled: true, mode: 'screen', context: args.context ?? 'home', kind: 'reask' }))
      await this.attachPieces({ repo, rows: await repo.listUnits(), steps: [], supportLangs: tc.supportLangs, rng: this.rng.fork('pieces'), ...(await this.tokenizerOf(pack)) }, reask);
    return { ...out, reask };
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
      ...(args.result.event.kind === 'audit' ? { kind: 'audit' as const } : {}),
      ...(args.result.event.taskFormat === 'pieces' ? { taskFormat: 'pieces' as const } : {}),
      ...(args.result.event.origin ? { origin: args.result.event.origin } : {}),
    });
    const pid = args.result.event.profileId;
    const side = args.step.audit && args.result.event.kind === 'audit' ? await this.auditWrites(repo, pid, args.step.audit.auditId, g.event, await repo.listEvents(pid), args.result.event) : undefined;
    await repo.recordReview(g.event, [g.card], side ?? {});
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
