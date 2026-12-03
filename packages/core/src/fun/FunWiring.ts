// M6 wiring of ALGORITHMS §18 and §22 from stored rows (ADR-0041): the plateau detector's 28-day window aggregates,
// quest deficits and progress, and the collectible signals of a pack. Pure: the caller loads the rows.
import { PLATEAU_WINDOW_DAYS } from '../config/defaults';
import type { ReviewEvent } from '../model/events';
import type { MasteryRow, PlateauRow, ProfileLangRow, SessionRow } from '../model/rows';
import type { LanguagePack, PackCollectibleDesign, PackQuestTemplate } from '../ports/pack';
import { plateauWindows, plateauWeekly, dismissPlateau, type PlateauInput, type PlateauState } from '../engine/PlateauDetector';
import type { ModelSkill } from '../engine/LearnerModel';
import { isoWeekKey } from '../engine/AuditService';
import { STRANDS, type Strand } from '../session/Allocator';
import { blockStrand } from '../session/DeepSession';
import type { CollectibleCategory, CollectibleSignal } from './Collectibles';
import type { PackDeficit, QuestRow } from './Quests';

const inWin = (ts: number, [a, b]: [number, number]) => ts > a && ts <= b;
const sessionLang = (r: SessionRow) => r.explicitLang ?? r.langs[0];

/**
 * §18 inputs of one (language, skill) from stored rows. Minutes: completed sessions of this language in window A
 * (the per-skill minutes ledger is not written yet, so every skill uses the language's minutes; ADR-0041 item 1).
 * Target: 4 × the weekly minutes target. θ at the window edges by replaying the events up to each edge.
 */
export function plateauInputOf(i: {
  skill: ModelSkill;
  lang: string;
  now: number;
  sessions: readonly SessionRow[];
  weeklyMinutesTarget: number;
  events: readonly ReviewEvent[];
  mastery: readonly MasteryRow[];
  thetaAt: (ts: number) => number;
}): PlateauInput {
  const { A, B } = plateauWindows(i.now);
  const minutesA = i.sessions.filter((r) => r.completed && sessionLang(r) === i.lang && inWin(r.startedAt, A)).reduce((n, r) => n + r.actualMinutes, 0);
  const tags = (w: [number, number]) => {
    const out: Record<string, number> = {};
    for (const e of i.events) if (inWin(e.ts, w) && e.correct === false) for (const t of e.errorTags ?? []) out[t] = (out[t] ?? 0) + 1;
    return out;
  };
  const mastered = (w: [number, number]) => i.mastery.filter((m) => m.masteredAt !== undefined && inWin(m.masteredAt, w)).length;
  return {
    skill: i.skill,
    minutesA,
    targetMinutesA: (i.weeklyMinutesTarget * PLATEAU_WINDOW_DAYS) / 7,
    thetaStartA: i.thetaAt(A[0]),
    thetaEndA: i.thetaAt(A[1]),
    tagCountsA: tags(A),
    tagCountsB: tags(B),
    masteredA: mastered(A),
    masteredB: mastered(B),
    // §7 coverage of the input met is not logged yet (inputLog arrives with the reader): s4 stays off.
  };
}

export function plateauStateOf(row: PlateauRow | undefined): PlateauState {
  if (!row) return { state: 'none', actionCursor: 0 };
  return { state: row.status, actionCursor: row.actionCursor, ...(row.cooldownUntil !== undefined ? { cooldownUntil: row.cooldownUntil } : {}) };
}

/** One weekly step (at most once per ISO week): undefined when this week was already evaluated. */
export function plateauStep(prev: PlateauRow | undefined, input: PlateauInput, i: { profileId: string; now: number; todayKey: string }): PlateauRow | undefined {
  const weekKey = isoWeekKey(i.todayKey);
  if (prev?.weekKey === weekKey) return undefined;
  const r = plateauWeekly(plateauStateOf(prev), input, i.now);
  const drill = r.actions?.find((a) => a.kind === 'error-drill');
  const active = r.state.state === 'active';
  return {
    profileId: i.profileId,
    skill: input.skill,
    status: r.state.state,
    ...(active ? { since: i.now } : prev?.since !== undefined && r.state.state === prev.status ? { since: prev.since } : {}),
    actions: active ? (r.actions ?? []).map((a) => a.kind) : [],
    ...(drill && drill.kind === 'error-drill' ? { drillTag: drill.tag } : {}),
    ...(r.state.cooldownUntil !== undefined ? { cooldownUntil: r.state.cooldownUntil } : {}),
    actionCursor: r.state.actionCursor,
    weekKey,
    updatedAt: i.now,
  };
}

/** The learner dismissed the message: cooldown starts now (§18). */
export function plateauDismissed(row: PlateauRow, now: number): PlateauRow {
  const st = dismissPlateau(plateauStateOf(row), now);
  return { ...row, status: st.state, actions: [], actionCursor: st.actionCursor, ...(st.cooldownUntil !== undefined ? { cooldownUntil: st.cooldownUntil } : {}), updatedAt: now };
}

/** Minutes per strand this ISO week: stored session blocks plus audio episodes (input, §12) — quest deficits only. */
export function strandMinutesThisWeek(sessions: readonly SessionRow[], lang: string, todayKey: string): Record<Strand, number> {
  const week = isoWeekKey(todayKey);
  const out: Record<Strand, number> = { input: 0, output: 0, language: 0, fluency: 0 };
  for (const r of sessions) {
    if (!r.completed || isoWeekKey(r.dayKey) !== week) continue;
    if (r.mode === 'audio') {
      if (sessionLang(r) === lang) out.input += r.actualMinutes;
      continue;
    }
    for (const b of r.blocks) {
      const s = blockStrand(b.kind);
      if (s && (b.lang ?? r.langs[0]) === lang) out[s] += b.minutes;
    }
  }
  return out;
}

/**
 * §22 deficits of every enabled pack: per strand, how far this week's minutes are behind the weekly target share
 * (score = 1 − achieved / target; ≤ 0 = no deficit). Trial packs keep their role so `chooseQuests` drops them;
 * pause packs are disabled (no new-input quests).
 */
export function questDeficits(langs: readonly Pick<ProfileLangRow, 'lang' | 'role' | 'enabled' | 'profile' | 'weeklyMinutesTarget' | 'strandTargets'>[], sessions: readonly SessionRow[], todayKey: string): PackDeficit[] {
  const out: PackDeficit[] = [];
  for (const l of langs) {
    if (!l.enabled) continue;
    const done = strandMinutesThisWeek(sessions, l.lang, todayKey);
    for (const s of STRANDS) {
      const target = l.weeklyMinutesTarget * (l.strandTargets[s] ?? 0);
      if (target <= 0) continue;
      out.push({ lang: l.lang, role: l.role, enabled: l.profile !== 'pause', deficit: s, score: 1 - done[s] / target });
    }
  }
  return out;
}

/** Progress of a quest: completed sessions of the goal's mode in its language since the quest was offered (same week). */
export function questProgress(q: QuestRow, t: PackQuestTemplate, sessions: readonly SessionRow[]): number {
  const lang = String(q.params['lang']);
  return sessions.filter(
    (r) => r.completed && r.startedAt >= q.createdAt && isoWeekKey(r.dayKey) === q.weekKey && sessionLang(r) === lang && r.mode === t.goal.mode && r.plannedMinutes >= (t.goal.minMinutes ?? 0),
  ).length;
}

/** Updated rows for this week's open quests whose progress changed (done when the goal count is reached). */
export function questUpdates(rows: readonly QuestRow[], templateOf: (id: string) => PackQuestTemplate | undefined, sessions: readonly SessionRow[], todayKey: string, now: number): QuestRow[] {
  const week = isoWeekKey(todayKey);
  const out: QuestRow[] = [];
  for (const q of rows) {
    if (q.weekKey !== week || q.status === 'done' || q.status === 'expired') continue;
    const t = templateOf(q.templateId);
    if (!t) continue;
    const p = Math.min(t.goal.count, questProgress(q, t, sessions));
    if (p === q.progress) continue;
    out.push({ ...q, progress: p, status: p >= t.goal.count ? 'done' : q.status, updatedAt: now });
  }
  return out;
}

/**
 * §22 collectible signals of one pack from stored rows (variety and real milestones only; never volume or streaks):
 * the first audio episode, the first deep session with a reading/listening block and with an output block, the first
 * culture item met, the mastered-word count (lexemes, productive track, not revoked) and units mastered again after
 * a lapse (`refreshedAt`).
 */
export function collectibleSignals(i: {
  lang: string;
  sessions: readonly SessionRow[];
  mastery: readonly MasteryRow[];
  lexemeIds: ReadonlySet<string>;
  categoryOf: (unitId: string) => CollectibleCategory;
  cultureSeen: number;
}): CollectibleSignal[] {
  const mine = i.sessions.filter((r) => r.completed && sessionLang(r) === i.lang);
  const out: CollectibleSignal[] = [];
  if (mine.some((r) => r.mode === 'audio')) out.push({ kind: 'sessionKind', sessionKind: 'audio' });
  if (mine.some((r) => r.blocks.some((b) => b.kind === 'input' || b.kind === 'secondInput'))) out.push({ kind: 'sessionKind', sessionKind: 'reading' });
  if (mine.some((r) => r.blocks.some((b) => b.kind === 'output'))) out.push({ kind: 'sessionKind', sessionKind: 'writing' });
  if (i.cultureSeen > 0) out.push({ kind: 'sessionKind', sessionKind: 'culture' });
  const live = i.mastery.filter((m) => m.track === 'unit' && m.masteredAt !== undefined && m.revokedAt === undefined);
  const words = new Set(live.filter((m) => i.lexemeIds.has(m.unitId)).map((m) => m.unitId)).size;
  if (words > 0) out.push({ kind: 'masteredWords', count: words });
  for (const m of live) if (m.refreshedAt !== undefined && m.needsRefreshSince === undefined) out.push({ kind: 'remastered', unitId: m.unitId, category: i.categoryOf(m.unitId) });
  return out;
}

/** The pack design for a category (stable choice by trigger key among the category's designs; any design as fallback). */
export function designFor(designs: readonly PackCollectibleDesign[], category: CollectibleCategory, triggerKey: string): string {
  const pool = designs.filter((d) => d.category === category);
  const from = pool.length ? pool : designs;
  if (!from.length) return category;
  let h = 0;
  for (const ch of triggerKey) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return from[h % from.length]!.id;
}

/** One source of collectible designs per pack: the world's drawn progress-metaphor pieces (UI_SPEC §4.4) when the pack
 *  declares a world, else the symbol-only `fun.collectibles`. */
export function collectibleDesigns(pack: LanguagePack): PackCollectibleDesign[] {
  const w = pack.world?.progressMetaphor.collectibles;
  if (w?.length) return w.map((c) => ({ id: c.id, category: c.category, symbol: '', text: c.phrase, gloss: c.backText }));
  return pack.fun?.collectibles ?? [];
}
/** The progress metaphor's name in the UI language (world first, then `fun.metaphor`). */
export function metaphorName(pack: LanguagePack, uiLang: string): string | undefined {
  const w = pack.world?.progressMetaphor;
  if (w) return w.name[uiLang] ?? Object.values(w.name)[0] ?? w.id;
  const m = pack.fun?.metaphor;
  return m ? (m.label[uiLang] ?? Object.values(m.label)[0] ?? m.id) : undefined;
}
