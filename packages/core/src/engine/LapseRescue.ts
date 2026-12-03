// ALGORITHMS §14 lapse rescue and leeches (pack pool; LLM suggestions come with providers in M5).
import { HINT_FADE_REVIEWS, LEECH_AT_LAPSES, PARK_DAYS, RESCUE_AT_LAPSES, RESCUE_PER_DAY, RESCUE_PER_SESSION } from '../config/defaults';
import type { FacetCode, Mode, Rating } from '../model/enums';
import type { ReviewEvent } from '../model/events';
import type { CardRow } from '../model/rows';
import type { PoolHook } from '../ports/pack';

const DAY = 86_400_000;
const LONG_INTERVAL_DAYS = 7;
const SUGGESTIONS = 3;

export type RescueDecision = 'offer' | 'queue' | 'leech' | 'none';

/** After a rating: offer a hook once (2nd lapse or 2 fails this session), leech options after 3 lapses post-offer. */
export function rescueDecision(i: { card: CardRow; rating: Rating; sessionFails: number; sessionRescues: number; dayRescues: number; never: boolean; mode: Mode }): RescueDecision {
  if (i.rating !== 1 || i.never) return 'none';
  const trigger = i.card.lapses >= RESCUE_AT_LAPSES || i.sessionFails >= 2;
  if (trigger && i.card.lapseRescueOffered === 0) {
    if (i.sessionRescues >= RESCUE_PER_SESSION || i.dayRescues >= RESCUE_PER_DAY) return 'none';
    return i.mode === 'screen' ? 'offer' : 'queue';
  }
  if (i.card.lapses >= LEECH_AT_LAPSES && i.card.lapseRescueOffered >= 1) return i.mode === 'screen' ? 'leech' : 'none';
  return 'none';
}

export function mnemonicSuggestions(pool: readonly PoolHook[] | undefined, unitId: string, supportLangs: readonly string[]): { type: PoolHook['type']; text: string; lang: string }[] {
  const out: { type: PoolHook['type']; text: string; lang: string }[] = [];
  for (const h of pool ?? []) {
    if (h.unitId !== unitId || out.length >= SUGGESTIONS) continue;
    const lang = supportLangs.find((l) => h.text[l]);
    if (lang) out.push({ type: h.type, text: h.text[lang]!, lang });
  }
  return out;
}

/** The hook hides behind the hint after HINT_FADE_REVIEWS correct reviews, made after it was saved, each > 7 d after the previous review. */
export function hookHidden(m: { createdAt: number }, events: readonly ReviewEvent[], facet: FacetCode): boolean {
  const voided = new Set(events.filter((e) => e.voidsEventId).map((e) => e.voidsEventId));
  const own = events.filter((e) => e.kind === 'review' && e.facet === facet && !voided.has(e.id)).sort((a, b) => a.ts - b.ts);
  let n = 0;
  for (let k = 1; k < own.length; k++) {
    const e = own[k]!;
    if (e.ts > m.createdAt && e.correct && e.ts - own[k - 1]!.ts > LONG_INTERVAL_DAYS * DAY) n++;
  }
  return n >= HINT_FADE_REVIEWS;
}

/** Leech option "park": FSRS state intact, back after PARK_DAYS. */
export function parkCard(card: CardRow, now: Date): CardRow {
  return { ...card, status: 'parked', parkedUntil: now.getTime() + PARK_DAYS * DAY, updatedAt: now.getTime() };
}

export function unparkDue(cards: readonly CardRow[], now: Date): CardRow[] {
  return cards
    .filter((c) => c.status === 'parked' && (c.parkedUntil ?? 0) <= now.getTime())
    .map((c) => {
      const { parkedUntil: _p, ...rest } = c;
      return { ...rest, status: 'active' as const, updatedAt: now.getTime() };
    });
}
