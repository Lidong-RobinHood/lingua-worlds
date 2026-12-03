// M6 Home wiring (ADR-0041): the weekly plateau step (§18) stored in plateauState, the quest board (§22: ≤ 3 per week,
// study packs only, silent expiry, progress from completed sessions), collectibles (§22, idempotent, never removed)
// and the culture shelf's `seen` rows. Language-agnostic: pack data arrives as `LanguagePack.fun`.
import type { CollectibleRow } from './Collectibles';
import { awardCollectibles } from './Collectibles';
import { chooseQuests, expireQuests, visibleQuests, type QuestRow } from './Quests';
import { collectibleDesigns, collectibleSignals, designFor, plateauDismissed, plateauInputOf, plateauStep, questDeficits, questUpdates } from './FunWiring';
import { MODEL_SKILLS, type ModelSkill } from '../engine/LearnerModel';
import { buildLearnerModel, levelSeed } from '../engine/LearnerReplay';
import type { CollectibleCategory } from './Collectibles';
import type { PlateauRow, ProfileLangRow, SeenRow } from '../model/rows';
import type { LanguagePack, PackQuestTemplate } from '../ports/pack';
import type { Clock, Rng } from '../ports/platform';
import type { Repos } from '../ports/repositories';
import { uuidv7 } from '../util/ids';
import { seedUnitOf } from '../session/SeedRunner';
import { isoWeekKey } from '../engine/AuditService';

const SESSIONS_SCAN = 5000;

export interface PlateauNotice {
  lang: string;
  skill: ModelSkill;
  actions: string[];
  drillTag?: string;
}

export interface QuestView {
  quest: QuestRow;
  template: PackQuestTemplate;
}

const CATEGORY_OF_KIND: Record<string, CollectibleCategory> = { lexeme: 'vocab', grammar: 'grammar', chunk: 'vocab', variant: 'vocab', pragmatics: 'culture', kanji: 'vocab' };

export class FunService {
  constructor(
    private readonly repos: Repos,
    private readonly clock: Clock,
    private readonly rng: Rng,
  ) {}

  private study(langs: readonly ProfileLangRow[]): ProfileLangRow[] {
    return langs.filter((l) => l.enabled && l.role === 'study' && !l.deletedAt);
  }

  /** §18: runs the weekly step once per ISO week per (study language, skill); returns the active messages. */
  async plateau(args: { profileId: string; langs: readonly ProfileLangRow[]; packs: readonly LanguagePack[] }): Promise<PlateauNotice[]> {
    const now = this.clock.now().getTime();
    const todayKey = this.clock.localDayKey(this.clock.now());
    const sessions = await this.repos.core.listSessions(args.profileId, SESSIONS_SCAN);
    const out: PlateauNotice[] = [];
    for (const l of this.study(args.langs)) {
      const pack = args.packs.find((p) => p.manifest.lang === l.lang);
      if (!pack) continue;
      const repo = await this.repos.lang(l.lang);
      const rows = await repo.listPlateau(args.profileId);
      const week = isoWeekKey(todayKey);
      const due = MODEL_SKILLS.filter((s) => rows.find((r) => r.skill === s)?.weekKey !== week);
      const updated: PlateauRow[] = [];
      if (due.length) {
        const [units, events, mastery] = await Promise.all([repo.listUnits(), repo.listEvents(args.profileId), repo.listMastery(args.profileId)]);
        const byId = new Map(units.map((u) => [u.id, seedUnitOf(u)]));
        const unitOf = (id: string) => {
          const u = byId.get(id);
          return u ? { id, difficulty: u.difficulty ?? 0, ...(u.clusterId ? { clusterId: u.clusterId } : {}) } : undefined;
        };
        const models = new Map<number, ReturnType<typeof buildLearnerModel>>();
        const modelAt = (ts: number) => {
          let m = models.get(ts);
          if (!m) {
            m = buildLearnerModel({ params: pack.manifest.frontier, d0: levelSeed(pack.manifest.levels, l.selfRatedLevel), receptionOnly: pack.manifest.levelsReceptionOnly, events: events.filter((e) => e.ts <= ts), unitOf });
            models.set(ts, m);
          }
          return m;
        };
        for (const skill of due) {
          const prev = rows.find((r) => r.skill === skill);
          const input = plateauInputOf({ skill, lang: l.lang, now, sessions, weeklyMinutesTarget: l.weeklyMinutesTarget, events, mastery, thetaAt: (ts) => modelAt(ts).theta(`skill:${skill}`) });
          const next = plateauStep(prev, input, { profileId: args.profileId, now, todayKey });
          if (next) updated.push(next);
        }
        await repo.putPlateau(updated);
      }
      const all = new Map(rows.map((r) => [r.skill, r]));
      for (const r of updated) all.set(r.skill, r);
      const active = [...all.values()].find((r) => r.status === 'active' && r.actions.length > 0);
      if (active) out.push({ lang: l.lang, skill: active.skill as ModelSkill, actions: active.actions.slice(0, 2), ...(active.drillTag ? { drillTag: active.drillTag } : {}) });
    }
    return out;
  }

  /** "Time for a new challenge?" dismissed (or an action taken): the cooldown starts now. */
  async dismissPlateau(args: { profileId: string; lang: string; skill: string }): Promise<void> {
    const repo = await this.repos.lang(args.lang);
    const row = (await repo.listPlateau(args.profileId)).find((r) => r.skill === args.skill);
    if (row) await repo.putPlateau([plateauDismissed(row, this.clock.now().getTime())]);
  }

  /** §18 'stretch-week' action: new items aim at 80 % success for 7 days (read by the session planner). */
  async startStretchWeek(args: { profileId: string; lang: string; days: number }): Promise<void> {
    const now = this.clock.now().getTime();
    await this.repos.core.putSetting({ profileId: args.profileId, key: `stretch:${args.lang}`, value: { until: now + args.days * 86_400_000 }, updatedAt: now });
  }

  /**
   * §22 quest board: expires earlier weeks silently, offers new quests for this week (≤ 3 in total, study packs only),
   * updates progress from completed sessions and returns this week's visible quests.
   */
  async quests(args: { profileId: string; langs: readonly ProfileLangRow[]; packs: readonly LanguagePack[] }): Promise<QuestView[]> {
    const now = this.clock.now().getTime();
    const todayKey = this.clock.localDayKey(this.clock.now());
    const templates = new Map<string, PackQuestTemplate>();
    for (const p of args.packs) for (const t of p.fun?.quests ?? []) templates.set(t.id, t);
    // only templates of the pack itself apply to its deficits
    const [rows, sessions] = await Promise.all([this.repos.core.listQuests(args.profileId), this.repos.core.listSessions(args.profileId, SESSIONS_SCAN)]);
    const expired = expireQuests(rows, todayKey, now);
    const current = rows.map((r) => expired.find((e) => e.id === r.id) ?? r);
    const offered: QuestRow[] = [];
    for (const l of this.study(args.langs)) {
      const pack = args.packs.find((p) => p.manifest.lang === l.lang);
      if (!pack?.fun?.quests.length) continue;
      const fresh = chooseQuests({
        profileId: args.profileId,
        todayKey,
        templates: pack.fun.quests,
        deficits: questDeficits([l], sessions, todayKey),
        existing: [...current, ...offered],
        rng: this.rng,
        now,
        newId: () => uuidv7(this.clock, this.rng),
      });
      offered.push(...fresh);
    }
    const withNew = [...current, ...offered];
    const progressed = questUpdates(withNew, (id) => templates.get(id), sessions, todayKey, now);
    await this.repos.core.putQuests([...expired, ...offered.map((q) => progressed.find((p) => p.id === q.id) ?? q), ...progressed.filter((p) => !offered.some((q) => q.id === p.id))]);
    const final = withNew.map((q) => progressed.find((p) => p.id === q.id) ?? q);
    return visibleQuests(final, todayKey).flatMap((q) => {
      const template = templates.get(q.templateId);
      return template ? [{ quest: q, template }] : [];
    });
  }

  /** Accept is optional (UI_SPEC §3.14: accept/ignore, no debt). */
  async acceptQuest(args: { profileId: string; id: string }): Promise<void> {
    const q = (await this.repos.core.listQuests(args.profileId)).find((r) => r.id === args.id);
    if (q && q.status === 'offered') await this.repos.core.putQuests([{ ...q, status: 'accepted', updatedAt: this.clock.now().getTime() }]);
  }

  /** §22: awards the collectibles earned so far (idempotent) and returns every collectible of the profile and the new ones. */
  async collectibles(args: { profileId: string; langs: readonly ProfileLangRow[]; packs: readonly LanguagePack[] }): Promise<{ all: CollectibleRow[]; fresh: CollectibleRow[] }> {
    const now = this.clock.now().getTime();
    const [existing, sessions] = await Promise.all([this.repos.core.listCollectibles(args.profileId), this.repos.core.listSessions(args.profileId, SESSIONS_SCAN)]);
    const fresh: CollectibleRow[] = [];
    for (const l of this.study(args.langs)) {
      const pack = args.packs.find((p) => p.manifest.lang === l.lang);
      if (!pack?.fun) continue;
      const repo = await this.repos.lang(l.lang);
      const [units, mastery, seen] = await Promise.all([repo.listUnits(), repo.listMastery(args.profileId), repo.listSeen(args.profileId)]);
      const kindOf = new Map(units.map((u) => [u.id, u.kind]));
      const signals = collectibleSignals({
        lang: l.lang,
        sessions,
        mastery,
        lexemeIds: new Set(units.filter((u) => u.kind === 'lexeme').map((u) => u.id)),
        categoryOf: (id) => CATEGORY_OF_KIND[kindOf.get(id) ?? ''] ?? 'variety',
        cultureSeen: seen.filter((r) => !isStoryRow(r)).length,
      });
      const designs = collectibleDesigns(pack);
      fresh.push(...awardCollectibles({ signals, existing: [...existing, ...fresh], profileId: args.profileId, world: pack.fun.world, now, designFor: (c, k) => designFor(designs, c, k) }));
    }
    await this.repos.core.putCollectibles(fresh);
    return { all: [...existing, ...fresh].sort((a, b) => a.earnedAt - b.earnedAt), fresh };
  }

  /** Culture shelf: the learner met a culture item in a session (counted once per session screen). */
  async markSeen(args: { profileId: string; lang: string; contentId: string }): Promise<void> {
    const repo = await this.repos.lang(args.lang);
    const now = this.clock.now().getTime();
    const prev = (await repo.listSeen(args.profileId)).find((r) => r.contentId === args.contentId);
    const row: SeenRow = prev ? { ...prev, count: prev.count + 1, lastSeenAt: now } : { profileId: args.profileId, contentId: args.contentId, firstSeenAt: now, count: 1, lastSeenAt: now };
    await repo.putSeen(row);
  }

  async listSeen(args: { profileId: string; lang: string }): Promise<SeenRow[]> {
    return (await (await this.repos.lang(args.lang)).listSeen(args.profileId)).filter((r) => !isStoryRow(r));
  }

  /** UI_SPEC §3.13: a story chapter was finished or skipped (never locked, no evidence; the last mark wins). Kept in
   * the pack's `seen` store under a `story:` id so it travels with backups; culture counts ignore these rows. */
  async markChapter(args: { profileId: string; lang: string; chapterId: string; state: ChapterState }): Promise<void> {
    await this.markSeen({ profileId: args.profileId, lang: args.lang, contentId: `${STORY_PREFIX}${args.chapterId}:${args.state}` });
  }

  /** Chapter id → its latest mark; chapters never marked are open. */
  async storyProgress(args: { profileId: string; lang: string }): Promise<Record<string, ChapterState>> {
    const rows = (await (await this.repos.lang(args.lang)).listSeen(args.profileId)).filter(isStoryRow);
    rows.sort((a, b) => (a.lastSeenAt ?? a.firstSeenAt) - (b.lastSeenAt ?? b.firstSeenAt));
    const out: Record<string, ChapterState> = {};
    for (const r of rows) {
      const body = r.contentId.slice(STORY_PREFIX.length);
      const cut = body.lastIndexOf(':');
      out[body.slice(0, cut)] = body.slice(cut + 1) as ChapterState;
    }
    return out;
  }
}

export type ChapterState = 'done' | 'skipped';
const STORY_PREFIX = 'story:';
const isStoryRow = (r: SeenRow): boolean => r.contentId.startsWith(STORY_PREFIX);
