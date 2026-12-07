// "Continue where you left off" (ADR-0048 addendum 2): when a lesson is left before its end, Today offers to pick it
// up. Every answer is already saved (append-only evidence), so nothing is replayed: "Continue" starts a normal mixed
// session for the time that was left, and the engine plans what is still due. Kept in the settings table under one
// key (no schema change); offered for the same language on the same local day only, then it quietly disappears —
// no reminder, no count of unfinished things (UI_SPEC §11).

export const RESUME_KEY = 'resume';

export interface ResumePoint {
  lang: string;
  /** minutes left of the planned length (at least the shortest session) */
  minutes: number;
  context: string;
  sound?: 'off';
  /** screens finished and planned when the lesson was left (for the calm "3 of 8 done" line) */
  done: number;
  total: number;
  dayKey: string;
  /** opening scenes this lesson already showed: "Continue" opens with another one (the opener itself stays) */
  scenes?: string[];
}

/** Shortest session the app offers (Today's first time choice). */
const MIN_MINUTES = 2;

export function resumePoint(a: { lang: string; plannedMinutes: number; context: string; soundOff: boolean; done: number; total: number; dayKey: string; scenes?: readonly string[] }): ResumePoint | null {
  if (a.total <= 0 || a.done <= 0 || a.done >= a.total) return null;
  const left = a.plannedMinutes * (1 - a.done / a.total);
  return { lang: a.lang, minutes: Math.max(MIN_MINUTES, Math.round(left)), context: a.context, ...(a.soundOff ? { sound: 'off' as const } : {}), done: a.done, total: a.total, dayKey: a.dayKey, ...(a.scenes?.length ? { scenes: [...new Set(a.scenes)] } : {}) };
}

/** The stored point when it belongs to this language and to today; otherwise nothing is offered. */
export function resumeFor(r: ResumePoint | null | undefined, lang: string, todayKey: string): ResumePoint | undefined {
  if (!r || r.lang !== lang || r.dayKey !== todayKey) return undefined;
  if (!(r.done > 0 && r.done < r.total) || !(r.minutes >= MIN_MINUTES)) return undefined;
  return r;
}
