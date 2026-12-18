// Active world (UI_SPEC §4): which pack world is shown, the appearance preferences, the world change of §4.5 and the
// loaded art. Generic: the world comes from the pack of the language in use (or the learner's pinned world).
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { AppearancePrefs, AppliedWorld, RootAttrs, WorldArt, WorldDefinition } from '@lw/core';
import { useServices } from './services';
import { WORLD_ASSET_WAIT_MS, bounded, serialQueue } from './worldQueue';

export const NEUTRAL = 'neutral';
/** Browser chrome when the journey palette cannot be read (copies of base.css --c-bg / theme colour). The journey
 * shell normally sets the theme colour from its page colour (appearance adapter). */
const NEUTRAL_CHROME = { light: { themeColor: '#264653', bg: '#fbf7ef' }, dark: { themeColor: '#141a1e', bg: '#141a1e' } } as const;
/** §4.5: mascot wave, then the data-world change after 120 ms. */
const WAVE_MS = 120;

export interface WorldState {
  /** data-world shown now ('neutral' or a pack world id). */
  worldId: string;
  def?: WorldDefinition;
  art?: WorldArt;
  prefs: AppearancePrefs;
  setPrefs(patch: Partial<AppearancePrefs>): void;
  mascotOn: boolean;
  /** True during the mascot wave before a world change. */
  waving: boolean;
  /** Art of any world (cached; loads only that world's art, never its CSS) — the hook for collectibles screens. */
  artFor(worldId: string): Promise<WorldArt | undefined>;
  worlds: WorldDefinition[];
  /** Polite announcement of the last world change. */
  announcement: string;
}

export const WorldContext = createContext<WorldState | null>(null);
export function useWorld(): WorldState {
  const w = useContext(WorldContext);
  if (!w) throw new Error('WorldContext missing');
  return w;
}

type WithWorlds = { packs: readonly { pack: { world?: WorldDefinition } }[] };
export function worldsOf(s: WithWorlds): WorldDefinition[] {
  return s.packs.flatMap((p) => (p.pack.world ? [p.pack.world] : []));
}

export function WorldProvider({ lang, uiLang, neutralRoute, announce, children }: { /** the language in use: the route's language (a trial lesson, a deep link) or the learner's current language */ lang?: string; /** the app language: a switch clears the last announcement (learner check round 6 N7) */ uiLang?: string; /** true before a profile exists (welcome): the neutral look */ neutralRoute: boolean; announce(world: WorldDefinition | undefined): string; children: ReactNode }) {
  const s = useServices();
  const worlds = useMemo(() => worldsOf(s), [s]);
  const [prefs, setPrefsState] = useState<AppearancePrefs>(() => s.appearance.readPrefs());
  const [osTick, setOsTick] = useState(0);
  const [shown, setShown] = useState<{ worldId: string; def?: WorldDefinition; art?: WorldArt }>(() => ({ worldId: s.appearance.lastApplied()?.world ?? NEUTRAL }));
  const [waving, setWaving] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const lastPackWorld = useRef(s.appearance.lastApplied()?.packWorld);
  const artCache = useRef(new Map<string, Promise<WorldArt | undefined>>());
  const queue = useRef(serialQueue());
  const generation = useRef(0);
  const prevLangWorld = useRef<string | undefined>(undefined);
  const first = useRef(true);
  const announceRef = useRef(announce);
  announceRef.current = announce;

  useEffect(() => s.appearance.subscribe(() => setOsTick((t) => t + 1)), [s]);
  // learner check round 6 (N7): the polite status line keeps its last sentence; after an app-language switch it would
  // still name the earlier world in the earlier language (and a screen reader could read it out again), so it empties
  const shownUi = useRef(uiLang);
  useEffect(() => {
    if (shownUi.current === uiLang) return;
    shownUi.current = uiLang;
    setAnnouncement('');
  }, [uiLang]);

  const worldOfLang = (lang: string | undefined) => s.packs.find((p) => p.pack.manifest.lang === lang)?.pack.world?.id;
  const known = (id: string | undefined) => (id && worlds.some((w) => w.id === id) ? id : undefined);
  // the world always follows the language in use: the pack's default world (LANGUAGE_PACK_SPEC §2; ADR-0048 addendum —
  // one coherent look on every screen, no pinned or plain world); before any language, the neutral look
  const langWorld = worldOfLang(lang) ?? known(lastPackWorld.current) ?? NEUTRAL;
  const target = neutralRoute ? NEUTRAL : langWorld;

  const artFor = useCallback(
    (id: string) => {
      let p = artCache.current.get(id);
      if (!p) {
        const def = worlds.find((w) => w.id === id);
        p = def ? def.loadArt().catch(() => undefined) : Promise.resolve(undefined);
        artCache.current.set(id, p);
      }
      return p;
    },
    [worlds],
  );

  useEffect(() => {
    const gen = ++generation.current;
    // §4.5: only a change of the world that is SHOWN animates; leaving the neutral look (first lesson of onboarding)
    // is silent — nothing is announced in the middle of a lesson
    const from = prevLangWorld.current;
    const animate = !first.current && from !== undefined && from !== target;
    const say = animate && from !== NEUTRAL;
    first.current = false;
    prevLangWorld.current = target;
    void queue.current(async () => {
      if (gen !== generation.current) return; // a newer change superseded this one
      const def = worlds.find((w) => w.id === target);
      const r = s.appearance.resolve(prefs);
      const attrs: RootAttrs = { world: def?.id ?? NEUTRAL, ...r, themeColor: NEUTRAL_CHROME[r.mode].themeColor, bg: NEUTRAL_CHROME[r.mode].bg };
      if (def) lastPackWorld.current = def.id;
      const record: AppliedWorld = { world: attrs.world, ...(lastPackWorld.current ? { packWorld: lastPackWorld.current } : {}) };
      const artId = def?.id;
      const got = artId ? await bounded(artFor(artId), WORLD_ASSET_WAIT_MS) : undefined;
      const art = got?.ok ? got.value : undefined;
      if (gen !== generation.current) return;
      // art that was slower than the wait joins the shown world when it arrives
      if (artId && got && !got.ok) void artFor(artId).then((late) => late && gen === generation.current && setShown((cur) => (cur.worldId === artId && !cur.art ? { ...cur, art: late } : cur)));
      if (animate) {
        setWaving(true);
        await new Promise((res) => setTimeout(res, r.motion === 'reduced' ? 0 : WAVE_MS));
        setShown({ worldId: attrs.world, ...(def ? { def } : {}), ...(art ? { art } : {}) });
        await s.appearance.transition(attrs, record, def?.transition ?? 'fade');
        setWaving(false);
        // only a real pack world is announced (the neutral look before a profile exists is not a "world")
        if (def && say) setAnnouncement(announceRef.current(def));
      } else {
        s.appearance.apply(attrs, record);
        setShown({ worldId: attrs.world, ...(def ? { def } : {}), ...(art ? { art } : {}) });
      }
    });
  }, [s, worlds, target, langWorld, prefs, osTick, artFor]);

  const setPrefs = useCallback(
    (patch: Partial<AppearancePrefs>) =>
      setPrefsState((prev) => {
        const next = { ...prev, ...patch };
        s.appearance.savePrefs(next);
        s.sfx.setEnabled(next.sfx === 'on');
        return next;
      }),
    [s],
  );

  const value = useMemo<WorldState>(
    () => ({ worldId: shown.worldId, ...(shown.def ? { def: shown.def } : {}), ...(shown.art ? { art: shown.art } : {}), prefs, setPrefs, mascotOn: prefs.mascot === 'on', waving, artFor, worlds, announcement }),
    [shown, prefs, setPrefs, waving, artFor, worlds, announcement],
  );
  return (
    <WorldContext.Provider value={value}>
      {children}
      <div className="sr-only" aria-live="polite" data-testid="world-live">
        {announcement}
      </div>
    </WorldContext.Provider>
  );
}
