// Owner decision 9 Dec 2026 (level + visits, ADR-0062 §5): a place's own world scenes and culture items — reached
// through its session themes (themeIds → theme.sceneId / cultureId, ALGORITHMS §9.7) — are offered only once the place
// is open, so a culture line written at C1 for a late city never reaches an A1 learner. An item that an open place's
// theme also uses, or that no place's theme names, stays. The immersion floor (ALGORITHMS §9) must always be
// fillable: a section the filter would leave empty falls back to the full list. Pure; no level is estimated here.
import type { SessionTheme } from '../memory/MemoryHooks';

export interface PlaceContentInput<F extends { scenes: readonly { id: string }[]; culture: readonly { id: string }[] }> {
  floor: F;
  themes: readonly SessionTheme[];
  places: readonly { id: string; themeIds: readonly string[] }[];
  /** Ids of the open places (`openPlaceIds`). */
  open: ReadonlySet<string>;
}

export function contentForOpenPlaces<F extends { scenes: readonly { id: string }[]; culture: readonly { id: string }[] }>(i: PlaceContentInput<F>): { floor: F; themes: SessionTheme[] } {
  const allowedThemes = new Set(i.places.filter((p) => i.open.has(p.id)).flatMap((p) => p.themeIds));
  const heldThemes = new Set(i.places.filter((p) => !i.open.has(p.id)).flatMap((p) => p.themeIds.filter((t) => !allowedThemes.has(t))));
  if (heldThemes.size === 0) return { floor: i.floor, themes: [...i.themes] };
  const allowed = i.themes.filter((t) => !heldThemes.has(t.id));
  const keepScene = new Set(allowed.map((t) => t.sceneId));
  const keepCulture = new Set(allowed.map((t) => t.cultureId));
  const held = i.themes.filter((t) => heldThemes.has(t.id));
  const heldScene = new Set(held.map((t) => t.sceneId).filter((x) => !keepScene.has(x)));
  const heldCulture = new Set(held.map((t) => t.cultureId).filter((x) => !keepCulture.has(x)));
  const scenes = i.floor.scenes.filter((x) => !heldScene.has(x.id));
  const culture = i.floor.culture.filter((x) => !heldCulture.has(x.id));
  return { floor: { ...i.floor, scenes: scenes.length ? scenes : i.floor.scenes, culture: culture.length ? culture : i.floor.culture }, themes: allowed };
}
