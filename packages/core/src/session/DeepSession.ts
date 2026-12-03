// M4 wiring for 30/60-min screen sessions (ALGORITHMS §10, §11; UI_SPEC §3.2): the allocator input of one language
// from stored rows, the strand of a stored block, and the stable codes of the allocator's explanation lines
// (SessionRow.explanation stores codes, the UI renders them in the current UI language). Pure.
import { EST_SEC } from '../config/defaults';
import type { BacklogLevel, PackRole, Profile } from '../model/enums';
import type { CardRow, ProfileLangRow, SessionRow } from '../model/rows';
import { isoWeekKey } from '../engine/AuditService';
import { STRANDS, weekTargetsOf, type ExplainLine, type LangState, type Strand } from './Allocator';

export type DeepBudget = 30 | 60;

/** 30 and 60 min screen budgets use the §11 deep template; other budgets keep the §9 screen plan. */
export function deepBudgetOf(minutes: number): DeepBudget | undefined {
  return minutes === 30 || minutes === 60 ? minutes : undefined;
}

/** Strand a stored block counts for (minutes ledger stand-in until the ledger is written). */
export function blockStrand(kind: string): Strand | undefined {
  if (kind === 'input' || kind === 'secondInput' || kind === 'natural') return 'input';
  if (kind === 'output') return 'output';
  if (kind === 'fluency') return 'fluency';
  if (kind === 'recall' || kind === 'warmup' || kind === 'language') return 'language';
  return undefined;
}

/** Minutes per strand this ISO week for one language, from the stored session blocks. */
export function weekAchievedOf(sessions: readonly SessionRow[], lang: string, todayKey: string): Record<Strand, number> {
  const week = isoWeekKey(todayKey);
  const out: Record<Strand, number> = { input: 0, output: 0, language: 0, fluency: 0 };
  for (const r of sessions) {
    if (isoWeekKey(r.dayKey) !== week) continue;
    for (const b of r.blocks) {
      const strand = blockStrand(b.kind);
      if (strand && (b.lang ?? r.langs[0]) === lang) out[strand] += b.minutes;
    }
  }
  return out;
}

/** §10 `LangState` of one language from its profile row, cards and this week's sessions. */
export function langStateOf(i: {
  lang: string;
  pl: Pick<ProfileLangRow, 'enabled' | 'role' | 'profile' | 'weeklyMinutesTarget' | 'strandTargets' | 'deadline'> | undefined;
  cards: readonly CardRow[];
  sessions: readonly SessionRow[];
  now: Date;
  todayKey: string;
  retrievability: (c: CardRow, now: Date) => number;
  backlog?: BacklogLevel;
}): LangState {
  const due = i.cards.filter((c) => c.status === 'active' && c.due <= i.now.getTime());
  const fallback = { enabled: true, role: 'study' as PackRole, profile: 'grow' as Profile, weeklyMinutesTarget: 140, strandTargets: { input: 0.25, output: 0.25, language: 0.25, fluency: 0.25 } };
  const pl: NonNullable<typeof i.pl> = i.pl ?? fallback;
  const last = i.sessions.filter((r) => r.langs.includes(i.lang) && r.endedAt !== undefined).reduce<number | undefined>((m, r) => (m === undefined || r.endedAt! > m ? r.endedAt : m), undefined);
  return {
    lang: i.lang,
    enabled: pl.enabled,
    role: pl.role,
    profile: pl.profile,
    dueLoadMin: due.reduce((s, c) => s + EST_SEC[c.facet], 0) / 60,
    risk: due.reduce((s, c) => s + (1 - i.retrievability(c, i.now)), 0),
    dueCount: due.length,
    weekTargets: weekTargetsOf(pl),
    weekAchieved: weekAchievedOf(i.sessions, i.lang, i.todayKey),
    ...(pl.deadline !== undefined ? { deadline: pl.deadline } : {}),
    ...(last !== undefined ? { lastSessionAt: last } : {}),
    ...(i.backlog ? { backlog: i.backlog } : {}),
  };
}

/** Stable, language-neutral code of an explanation line: `key|lang|value` (stored in SessionRow.explanation). */
export function explainCode(l: ExplainLine): string {
  switch (l.key) {
    case 'explicit':
      return `explicit|${l.lang}|${l.role}`;
    case 'backlog':
      return `backlog|${l.lang}|${l.level}`;
    case 'reviewsFirst':
      return `reviewsFirst|${l.lang}|${Math.round(l.dueMinutes)}`;
    case 'strandBehind':
      return `strandBehind|${l.lang}|${l.strand}`;
    case 'deadline':
      return `deadline|${l.lang}|${l.weeks}`;
    case 'cooldown':
      return `cooldown|${l.lang}|${l.other}`;
    case 'reviewsOnly':
      return `reviewsOnly|${l.lang}|`;
    case 'nothingToPlan':
      return 'nothingToPlan||';
  }
}

/** Inverse of `explainCode`; undefined for an unknown code (a newer app wrote it). */
export function parseExplain(code: string): ExplainLine | undefined {
  const [key, lang = '', v = ''] = code.split('|');
  switch (key) {
    case 'explicit':
      return { key, lang, role: v as PackRole };
    case 'backlog':
      return { key, lang, level: v as BacklogLevel };
    case 'reviewsFirst':
      return { key, lang, dueMinutes: Number(v) || 0 };
    case 'strandBehind':
      return (STRANDS as readonly string[]).includes(v) ? { key, lang, strand: v as Strand } : undefined;
    case 'deadline':
      return { key, lang, weeks: Number(v) || 0 };
    case 'cooldown':
      return { key, lang, other: v };
    case 'reviewsOnly':
      return { key, lang };
    case 'nothingToPlan':
      return { key };
    default:
      return undefined;
  }
}
