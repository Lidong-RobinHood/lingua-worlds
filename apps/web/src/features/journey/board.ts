// ADR-0083: the ONE start of the Journey shell, shared by the Journal's "Board" and the stamp moment's "Next stop":
// the remembered choices (setting `home`) and the place the next lesson goes to (core nextStopOf) give the address.
// Audio contexts open the commute player (no place, no stamp, §12); a screen context starts the lesson at the place
// at once (ADR-0089: one tap, one name "Board"; the place screen stays reachable from Trip and the ticket). Also
// the rail's stops with their target-language names and the one sentence screen readers get for the drawing.
import { RAIL_ORIGIN } from '@lw/core';
import type { JourneyText, PackJourney, RailView } from '@lw/core';
import type { RailStopView } from '../../ui/components/journey/Rail';
import type { TJ } from './context';

export const CONTEXTS = ['transit-screen', 'home', 'desk', 'transit-audio', 'walk', 'gym', 'car'] as const;
/** §12: audio contexts open the commute player (episodes of 10–45 min). */
export const AUDIO_CONTEXTS: readonly string[] = ['transit-audio', 'walk', 'gym', 'car'];
export const SOUND = ['on', 'off'] as const;
export const MINUTES = [2, 5, 15, 30, 60] as const;

/** The remembered choices of the start (setting `home`): where, how long, sound. */
export interface HomePrefs {
  context: (typeof CONTEXTS)[number];
  minutes: number;
  /** §12 episode length for the audio contexts. */
  episode?: number;
  /** UI_SPEC §3.2: off → text-first session (floor fallback). */
  sound?: (typeof SOUND)[number];
}
export const HOME_PREFS: HomePrefs = { context: 'home', minutes: 5 };

/** The address the start ("Board") opens (no resume: an unfinished session is the Journal's own case). ADR-0089: a
 *  screen context goes straight into the lesson at the place — its food stop is the lesson's culture card and its
 *  story opening the lesson's first fold. */
export function boardHref(lang: string, placeId: string | undefined, prefs: HomePrefs): string {
  const l = encodeURIComponent(lang);
  const sound = prefs.sound === 'off' ? '&sound=off' : '';
  if (AUDIO_CONTEXTS.includes(prefs.context)) return `/commute?lang=${l}&minutes=${prefs.episode ?? 15}&context=${prefs.context}`;
  return `/session/new?lang=${l}&minutes=${prefs.minutes}&context=${prefs.context}${sound}${placeId ? `&place=${encodeURIComponent(placeId)}` : ''}`;
}

/** The place screen (story, food stop, what happens there), opened from Trip and the ticket's city name. An audio
 *  context opens it for a screen lesson at home (a place visit is never audio-only). */
export function placeHref(lang: string, placeId: string, prefs: HomePrefs): string {
  const ctx = AUDIO_CONTEXTS.includes(prefs.context) ? 'home' : prefs.context;
  return `/place/${encodeURIComponent(lang)}/${encodeURIComponent(placeId)}?minutes=${prefs.minutes}&context=${ctx}${prefs.sound === 'off' ? '&sound=off' : ''}`;
}

/** The rail's stops with their names in the target language (the departure, places, cities still coming); with
 *  `gloss`, a name in another script also carries the reader's reading ("京都" + "Kyoto", ADR-0091). */
export function railStops(view: RailView, journey: PackJourney, gloss?: (x: JourneyText) => string): RailStopView[] {
  const city = (id: string) => (id === RAIL_ORIGIN ? journey.rail.origin.city : (journey.places.find((p) => p.id === id)?.city ?? journey.upcoming?.stops.find((u) => u.id === id)?.city));
  return view.stops.map((x) => {
    const c = city(x.id);
    const reading = c && gloss ? gloss(c) : '';
    return { id: x.id, kind: x.kind, name: c?.text ?? '', ...(reading && c && reading !== c.text ? { reading } : {}) };
  });
}

/** One sentence for screen readers: every stop with its state, the next one with its visit count. */
export function railLabel(view: RailView, stops: readonly RailStopView[], tj: TJ, gloss: (id: string) => string): string {
  const parts = stops.map((s) => {
    const city = gloss(s.id) || s.name;
    if (s.kind === 'next') return view.visit && view.visit.need > 1 ? tj('journey.rail.visit', { city, n: view.visit.n, need: view.visit.need }) : tj('journey.rail.next', { city });
    return tj(`journey.rail.${s.kind}`, { city });
  });
  return tj('journey.rail.label', { stops: parts.join(', ') });
}

/** "3 of 12": the next stop's place on the main line (the departure not counted), with the number of stops. */
export function stopOf(view: RailView): { n: number; total: number } | undefined {
  return view.next !== undefined && view.next > 0 ? { n: view.next, total: view.stops.length - 1 } : undefined;
}

/**
 * ADR-0083: the stamp moment's main action follows the Journal's rule — the next lesson ("Next stop", as Board), or,
 * when a screen lesson would have nothing to do (`steps` 0), the Journal's calm alternative (the bookshop), never a
 * dead-end gold button. Audio contexts always open the commute player; `steps` undefined = not planned yet.
 */
export function stampAction(prefs: HomePrefs, steps: number | undefined): 'next' | 'rest' {
  return !AUDIO_CONTEXTS.includes(prefs.context) && steps === 0 ? 'rest' : 'next';
}

/** ADR-0083: the hop's sound plays only when the token really moves on, with reward sounds allowed and full motion. */
export function hopSound(hop: { from: number; at: number } | undefined, chime: boolean, reducedMotion: boolean): boolean {
  return !!hop && chime && !reducedMotion && hop.at - hop.from > 1e-6;
}

/** ADR-0091 (Fable item 20): journal pages of the same place on the same day show as one stamp "×n" (newest first, as
 *  the pages come); each page's line and facts stay inside it. */
export function pageGroups<P extends { placeId: string; dayKey: string }>(pages: readonly P[]): { head: P; pages: P[] }[] {
  const out: { head: P; pages: P[] }[] = [];
  for (const p of pages) {
    const last = out[out.length - 1];
    if (last && last.head.placeId === p.placeId && last.head.dayKey === p.dayKey) last.pages.push(p);
    else out.push({ head: p, pages: [p] });
  }
  return out;
}

/** ADR-0091 (Fable item 1): the rough width in ems of a name's longest word in a bold face (wide CJK/kana/hangul
 *  characters one em, others about 0.62) — the ticket sizes the city name so that word never breaks. */
export function longestWordEms(name: string): number {
  const words = name.split(/[\s\u2010-\u2015-]+/).filter(Boolean);
  const ems = (w: string) => [...w].reduce((n, ch) => n + ((ch.codePointAt(0) ?? 0) >= 0x2e80 ? 1 : 0.62), 0);
  return Math.max(1, ...words.map(ems));
}
