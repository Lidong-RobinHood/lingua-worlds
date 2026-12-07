// UI_SPEC §3.12 calendar labels: a day key in the UI language; the year is named when it is not today's year, so a
// January event seen in December reads as next year's (learner check 7 Dec 2026).

/** Day key → "6 January" (this year) or "6 January 2027" (another year). UTC arithmetic: the key is a local civil date. */
export function dayLabel(key: string, uiLang: string, todayKey: string): string {
  const [y, m, d] = key.split('-').map(Number) as [number, number, number];
  if (!y || !m || !d) return key;
  const otherYear = key.slice(0, 4) !== todayKey.slice(0, 4);
  try {
    return new Intl.DateTimeFormat(uiLang, { day: 'numeric', month: 'long', ...(otherYear ? { year: 'numeric' } : {}), timeZone: 'UTC' }).format(Date.UTC(y, m - 1, d));
  } catch {
    return key;
  }
}
