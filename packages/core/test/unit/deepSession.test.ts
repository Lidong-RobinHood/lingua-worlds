// M4 wiring helpers for the deep budgets (ALGORITHMS §10): language state from rows, strand minutes this week,
// explanation codes round-trip.
import { describe, expect, it } from 'vitest';
import { blockStrand, deepBudgetOf, explainCode, langStateOf, newCardRow, parseExplain, weekAchievedOf } from '../../src';
import type { ExplainLine, SessionRow } from '../../src';

const row = (dayKey: string, blocks: SessionRow['blocks'], lang = 'xx'): SessionRow => ({ id: dayKey, profileId: 'p', dayKey, startedAt: 0, endedAt: Date.parse(`${dayKey}T10:00:00Z`), plannedMinutes: 30, actualMinutes: 30, context: 'home', mode: 'screen', langs: [lang], soundOff: false, blocks, explanation: [], completed: true, endedEarly: false });

describe('deep budget helpers', () => {
  it('only 30 and 60 are deep budgets', () => {
    expect([2, 5, 15, 30, 45, 60].map(deepBudgetOf)).toEqual([undefined, undefined, undefined, 30, undefined, 60]);
  });

  it('block kinds map to strands; unknown kinds count for none', () => {
    expect(['recall', 'warmup', 'language', 'input', 'secondInput', 'output', 'fluency', 'close'].map(blockStrand)).toEqual(['language', 'language', 'language', 'input', 'input', 'output', 'fluency', undefined]);
  });

  it('week minutes count only this ISO week and this language', () => {
    const sessions = [row('2026-11-02', [{ id: 'a', kind: 'input', minutes: 10, items: 1 }]), row('2026-11-01', [{ id: 'b', kind: 'input', minutes: 99, items: 1 }]), row('2026-11-03', [{ id: 'c', kind: 'output', minutes: 5, items: 1 }], 'yy')];
    expect(weekAchievedOf(sessions, 'xx', '2026-11-04')).toEqual({ input: 10, output: 0, language: 0, fluency: 0 });
  });

  it('language state: due load and risk from due active cards, last session end', () => {
    const now = new Date(Date.UTC(2026, 10, 4, 12));
    const due = { ...newCardRow('p', 'u1', 'W', now), status: 'active' as const, due: now.getTime() - 1 };
    const later = { ...newCardRow('p', 'u2', 'R', now), status: 'active' as const, due: now.getTime() + 1 };
    const st = langStateOf({ lang: 'xx', pl: undefined, cards: [due, later], sessions: [row('2026-11-02', [])], now, todayKey: '2026-11-04', retrievability: () => 0.75 });
    expect(st.dueCount).toBe(1);
    expect(st.risk).toBeCloseTo(0.25);
    expect(st.dueLoadMin).toBeGreaterThan(0);
    expect(st.lastSessionAt).toBe(Date.parse('2026-11-02T10:00:00Z'));
    expect(st.role).toBe('study');
  });

  it('explanation codes round-trip; unknown codes are ignored', () => {
    const lines: ExplainLine[] = [
      { key: 'explicit', lang: 'xx', role: 'study' },
      { key: 'backlog', lang: 'xx', level: 'mild' },
      { key: 'reviewsFirst', lang: 'xx', dueMinutes: 6 },
      { key: 'strandBehind', lang: 'xx', strand: 'input' },
      { key: 'deadline', lang: 'xx', weeks: 3 },
      { key: 'cooldown', lang: 'xx', other: 'yy' },
      { key: 'reviewsOnly', lang: 'xx' },
      { key: 'nothingToPlan' },
    ];
    for (const l of lines) expect(parseExplain(explainCode(l))).toEqual(l);
    expect(parseExplain('future|xx|1')).toBeUndefined();
    expect(parseExplain('strandBehind|xx|nope')).toBeUndefined();
  });
});
