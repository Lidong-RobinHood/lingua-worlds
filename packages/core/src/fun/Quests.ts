// ALGORITHMS §22 quest board: at most 3 optional quests per week, chosen from templates that map to deficits of
// **study** packs only (trial packs never get quests, ADR-0029); quests expire silently (no debt, no trace in the UI).
import { QUESTS_PER_WEEK } from '../config/defaults';
import { dayNumber, dayNumberOfKey } from '../culture/CalendarEngine';
import type { PackRole } from '../model/enums';
import type { Rng } from '../ports/platform';

/** DATA_MODEL §2 `quests` row. */
export interface QuestRow {
  id: string;
  profileId: string;
  weekKey: string;
  templateId: string;
  params: Record<string, unknown>;
  status: 'offered' | 'accepted' | 'done' | 'expired';
  progress: number;
  createdAt: number;
  updatedAt: number;
}

/** A quest template addresses one deficit kind (e.g. a strand or skill falling behind its target). */
export interface QuestTemplate {
  id: string;
  deficit: string;
}

/** A measured deficit of one pack (larger `score` = further behind its target; ≤ 0 = no deficit). */
export interface PackDeficit {
  lang: string;
  role: PackRole;
  /** pause packs get no new-input quests; the caller may drop them via `enabled: false`. */
  enabled?: boolean;
  deficit: string;
  score: number;
}

/** ISO-8601 week key "YYYY-Www" of a day key. */
export function isoWeekKey(dayKey: string): string {
  const n = dayNumberOfKey(dayKey);
  const dow = (new Date(n * 86_400_000).getUTCDay() + 6) % 7; // Monday = 0
  const thursday = n - dow + 3;
  const year = new Date(thursday * 86_400_000).getUTCFullYear();
  const week = Math.floor((thursday - dayNumber(year, 1, 1)) / 7) + 1;
  return `${year}-W${String(week).padStart(2, '0')}`;
}

/**
 * New quest offers for the week: study packs only, biggest deficits first (ties broken by the injected rng), one quest per
 * (pack, deficit), total for the week (existing non-expired + new) ≤ QUESTS_PER_WEEK.
 */
export function chooseQuests(i: {
  profileId: string;
  todayKey: string;
  templates: readonly QuestTemplate[];
  deficits: readonly PackDeficit[];
  existing: readonly QuestRow[];
  rng: Rng;
  now: number;
  newId: () => string;
}): QuestRow[] {
  const weekKey = isoWeekKey(i.todayKey);
  const thisWeek = i.existing.filter((q) => q.weekKey === weekKey);
  const room = QUESTS_PER_WEEK - thisWeek.length;
  if (room <= 0) return [];
  const taken = new Set(thisWeek.map((q) => `${String(q.params['lang'])}|${q.templateId}`));
  const candidates = i.deficits
    .filter((d) => d.role === 'study' && d.enabled !== false && d.score > 0)
    .flatMap((d) => i.templates.filter((t) => t.deficit === d.deficit).map((t) => ({ d, t, tie: i.rng.next() })))
    .filter((c) => !taken.has(`${c.d.lang}|${c.t.id}`))
    .sort((a, b) => b.d.score - a.d.score || a.tie - b.tie);
  const out: QuestRow[] = [];
  const used = new Set<string>();
  for (const c of candidates) {
    if (out.length >= room) break;
    const key = `${c.d.lang}|${c.d.deficit}`;
    if (used.has(key)) continue;
    used.add(key);
    out.push({
      id: i.newId(), profileId: i.profileId, weekKey, templateId: c.t.id, params: { lang: c.d.lang, deficit: c.d.deficit },
      status: 'offered', progress: 0, createdAt: i.now, updatedAt: i.now,
    });
  }
  return out;
}

/** Quests of earlier weeks that were not done expire silently. Returns only the changed rows. */
export function expireQuests(rows: readonly QuestRow[], todayKey: string, now: number): QuestRow[] {
  const wk = isoWeekKey(todayKey);
  return rows.filter((q) => q.weekKey < wk && (q.status === 'offered' || q.status === 'accepted')).map((q) => ({ ...q, status: 'expired' as const, updatedAt: now }));
}

/** Quests the board shows: this week's offered/accepted/done; expired quests leave no trace. */
export function visibleQuests(rows: readonly QuestRow[], todayKey: string): QuestRow[] {
  const wk = isoWeekKey(todayKey);
  return rows.filter((q) => q.weekKey === wk && q.status !== 'expired');
}
