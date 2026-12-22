// Learner check S3: one source of truth for "how many steps is today's lesson". The ticket on the Journal, the place
// screen and the lesson's own "2 / 12" counter all plan the session the same way (floor, manifest, theme of the day,
// sound) and count the same items (the planned ones, as `progressOf` does), so the numbers always agree.
import { foodCultureOf, helpLangs, piecesTokenizer } from '@lw/core';
import type { DeepItem, PickerContext, ProfileLangRow, ProfileRow } from '@lw/core';
import type { PackEntry, Services } from '../../state/services';
import { loadThemes } from '../memory/Hooks';
import { progressOf } from './sessionStats';

export type SeedPlan = Awaited<ReturnType<Services['runner']['plan']>>;

export interface PlanInput {
  s: Services;
  entry: PackEntry;
  profile: ProfileRow;
  langs: readonly ProfileLangRow[];
  lang: string;
  minutes: number;
  context: string;
  soundOff?: boolean;
  /** "Continue where you left off": scenes the opener already showed today */
  resumed?: { sceneIds: readonly string[] };
  /** pieces for the cards (only the lesson needs them; the pack's word splitter is passed always: ADR-0088 counts the
   * on-ramp's sentence lengths with it, so the ticket and the lesson pick the same items) */
  withPieces?: boolean;
  /** ADR-0064: a lesson limited to one Library level (and part) — "start new ones of this level" */
  focus?: { level: string; part?: 'grammar' | 'words' };
  /** the onboarding first lesson: taps only (UI_SPEC §3.1), so the opener's question has options */
  tapsOnly?: boolean;
  /** ADR-0076: the trip place this lesson visits; its food card is the culture touch */
  place?: string;
}

export async function planSession(i: PlanInput): Promise<{ plan: SeedPlan; list: DeepItem[]; themed: Awaited<ReturnType<typeof loadThemes>> }> {
  const pl = i.langs.find((l) => l.lang === i.lang);
  if (!pl) throw new Error(`no profile language ${i.lang}`);
  // ADR-0062 §5 (level + visits): the trip's places, so a place's own scenes and culture wait until it opens
  const [floor, themed, tokenize, lib, journey, listen] = await Promise.all([i.entry.loadFloor(), loadThemes(i.entry.pack), piecesTokenizer(i.entry.pack), i.focus ? i.entry.pack.library?.load() : undefined, i.entry.pack.journey?.load().catch(() => undefined), i.entry.pack.listen?.load().catch(() => undefined)]);
  const food = i.place && i.entry.pack.food ? (await i.entry.pack.food.load().catch(() => [])).find((f) => f.placeId === i.place) : undefined;
  // ADR-0097: the pieces the lesson will need (reviews due soon, the next new units) arrive together, not one by one while it plans
  await i.s.runner.prepareNext({ profileId: i.profile.id, lang: i.lang, manifest: i.entry.pack.manifest });
  const plan = await i.s.runner.plan({
    profileId: i.profile.id,
    lang: i.lang,
    minutes: i.minutes,
    profile: pl.profile,
    supportLangs: helpLangs(i.profile),
    calibrationLangs: i.langs.filter((l) => l.role === 'study').map((l) => l.lang),
    manifest: i.entry.pack.manifest,
    floor,
    ...(themed ? { themes: themed.themes } : {}),
    ...(journey ? { places: journey.places } : {}),
    ...(food ? { placeCulture: foodCultureOf(food) } : {}),
    // ADR-0088: the visited place's themes lead the day's scene rotation
    ...(i.place ? { place: i.place } : {}),
    soundOff: i.soundOff ?? false,
    context: i.context as PickerContext,
    ...(i.resumed ? { resumed: i.resumed } : {}),
    ...(tokenize ? { tokenize } : {}),
    // ADR-0072: one listening exercise per lesson, in the app language
    ...(listen ? { listen: { content: listen, lang: i.profile.uiLang, tlLang: i.entry.pack.manifest.bcp47, ...(i.tapsOnly ? { tapsOnly: true } : {}) } } : {}),
    ...(i.focus && lib ? { focus: { levels: lib.levels, label: i.focus.level, ...(i.focus.part ? { part: i.focus.part } : {}) } } : {}),
  });
  return { plan, list: itemsOf(plan), themed };
}

/** The lesson's item list: the deep or screen plan, else the bare steps as reviews. */
export function itemsOf(p: SeedPlan): DeepItem[] {
  return p.deep ? p.deep.items : p.screen ? p.screen.items : p.steps.map((st) => ({ kind: 'review', id: st.task.unitId, step: st, production: false, seconds: 0 }));
}

/** The ticket: the same step count as the lesson's counter, and its minutes. */
export function ticketOf(p: SeedPlan): { steps: number; min: number } {
  const steps = progressOf(itemsOf(p), 0).total;
  return { steps, min: steps ? Math.max(1, Math.round(p.estSec / 60)) : 0 };
}
