// ADR-0100: the Trip's 3D window. The two stops of the leg the Journal's train is on (ADR-0100 addendum) as islands
// built from the pack's own place data, the train on the bridge between them where the Journal has it. After a lesson
// the train drives the distance gained; when it passed a stop it plays ONE short arrival (a tap skips it); with reduced
// motion the train just stands where it is. Tapping a place's island (or its label) opens that place's own screen; the
// departure station has none. The next city that opens carries its count ("in 18") when it is one of the two. Without
// WebGL the isometric drawings of the two stops take its place. Nothing here knows a language.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CITY_OPEN_COUNT, RAIL_ORIGIN } from '@lw/core';
import type { JourneyText, PackJourney, RailToward } from '@lw/core';
import { useProfile } from '../../state/profile';
import { useServices } from '../../state/services';
import { Stage, type StageHandle, type StageLabel } from '../../ui/stage/Stage';
import { paletteOf } from '../../ui/stage/palette';
import { useStageEnv } from '../../ui/stage/useStageEnv';
import { SceneArt } from '../../ui/components/journey/Scene';
import type { TJ } from './context';
import { changeSince, seenOf, type Change, type Leg, type LegStop } from './tripLeg';
import { tripWorld, type Route } from './tripWorld';

const ease = (k: number) => k * k * (3 - 2 * k);
const seenKey = (lang: string) => `trip:seen:${lang}`;

interface View {
  from: LegStop;
  to?: LegStop;
  t: number;
  index: number;
  /** the next city that opens (not shown while the arrival plays) */
  toward?: RailToward;
}

const viewOf = (leg: Leg): View => ({ from: leg.from, ...(leg.to ? { to: leg.to } : {}), t: leg.t, index: leg.index, ...(leg.toward ? { toward: leg.toward } : {}) });

export function TripStage({ data, leg, lang, tl, g, tj, onVisit }: { data: PackJourney; leg: Leg; lang: string; tl: string; g: (x: JourneyText) => string; tj: TJ; onVisit(placeId: string): void }) {
  const s = useServices();
  const { profile } = useProfile();
  const env = useStageEnv();
  const handle = useRef<StageHandle>(null);
  const [view, setView] = useState<View | undefined>();
  const [banner, setBanner] = useState<string | undefined>();
  const stop = useRef<(() => void) | undefined>(undefined);
  const key = `${leg.from.id}|${leg.to?.id ?? ''}|${leg.t}|${leg.toward?.placeId ?? ''}|${leg.toward?.learned ?? 0}`;
  const route = useRef<Route | undefined>(undefined);
  const place = useCallback((t: number) => {
    const r = route.current;
    if (!r) return;
    handle.current?.place('train', r.at(t), r.angle(t));
    handle.current?.draw();
  }, []);

  // what the learner saw last time decides what moves now (settings: one small value per profile and language)
  useEffect(() => {
    if (!profile) return;
    let live = true;
    const settings = s.repos.core;
    const run = async () => {
      const seen = await settings.getSetting<unknown>(profile.id, seenKey(lang)).catch(() => undefined);
      if (!live) return;
      const ch: Change = env.reduced ? undefined : changeSince(seen, leg);
      const save = () => void settings.putSetting({ profileId: profile.id, key: seenKey(lang), value: seenOf(leg), updatedAt: s.clock.now().getTime() }).catch(() => undefined);
      const drive = (from: number, to: number, ms: number, done: () => void) => {
        let id = 0;
        const t0 = performance.now();
        const step = (now: number) => {
          const k = Math.min(1, (now - t0) / ms);
          place(from + (to - from) * ease(k));
          if (k < 1) id = requestAnimationFrame(step);
          else done();
        };
        id = requestAnimationFrame(step);
        stop.current = () => {
          cancelAnimationFrame(id);
          stop.current = undefined;
          done();
        };
      };
      if (ch?.kind === 'arrive') {
        // the old leg first: the train drives the rest of it, then the new leg shows
        setView({ from: ch.from, to: ch.to, t: ch.t, index: leg.line.indexOf(ch.from) });
        setBanner(undefined);
        let finished = false;
        const done = () => {
          if (finished || !live) return;
          finished = true;
          stop.current = undefined;
          setView(viewOf(leg));
          setBanner(tj(ch.opened ? 'journey.stage.opened' : 'journey.stage.arrived', { city: g(ch.to.city) }));
          save();
        };
        requestAnimationFrame(() => drive(ch.t, 1, 1500, done));
        return;
      }
      setView(viewOf(leg));
      if (ch?.kind === 'move') requestAnimationFrame(() => drive(ch.from, ch.to, 1100, () => (stop.current = undefined)));
      save();
    };
    void run();
    return () => {
      live = false;
      stop.current?.();
      stop.current = undefined;
    };
    // the position or the count changed (a lesson finished): look again
  }, [s, profile, lang, key, env.reduced]);

  const pal = useMemo(() => paletteOf(data.scenePalettes[env.night ? 'night' : 'day'], env.night), [data, env.night]);
  const world = useMemo(() => (view ? tripWorld(pal, view.from.scene, view.to?.scene, CITY_OPEN_COUNT, Math.round(view.t * CITY_OPEN_COUNT), view.t) : undefined), [view, pal]);
  route.current = world?.route;
  const [centres, setCentres] = useState<{ id: string; at: readonly [number, number, number] }[]>([]);
  useEffect(() => {
    if (!world || !view) return;
    setCentres([{ id: view.from.id, at: world.centres.from }, ...(view.to && world.centres.to ? [{ id: view.to.id, at: world.centres.to }] : [])]);
  }, [world, view]);
  // the train stands where the view says (the world was built there; an animation moves it from there)
  useEffect(() => {
    if (view && !stop.current) place(view.t);
  }, [world, view, place]);

  const labels = useMemo<StageLabel[]>(() => {
    if (!view) return [];
    const name = (p: LegStop) => {
      const gl = g(p.city);
      return (
        <>
          <span lang={tl}>{p.city.text}</span>
          {gl !== p.city.text && <small>{gl}</small>}
        </>
      );
    };
    const tw = view.toward;
    // the count belongs to the next city that opens, never to a city that is open already
    const left = (p: LegStop) => tw && p.id === tw.placeId && <small>{tj('journey.stage.in', { n: Math.max(1, tw.total - tw.learned) })}</small>;
    const label = (id: string, p: LegStop, at: readonly [number, number, number], tone: 'plain' | 'next'): StageLabel => ({
      id,
      at,
      tone,
      node: (
        <>
          {name(p)}
          {left(p)}
        </>
      ),
      ...(p.place ? { onClick: () => onVisit(p.id) } : {}),
    });
    return [label('from', view.from, [0, (world?.tops.from ?? 6) + 0.7, 0], 'plain'), ...(view.to ? [label('to', view.to, [13.4, (world?.tops.to ?? 6) + 0.7, -6.6], 'next')] : [])];
  }, [view, world, g, tl, tj, onVisit]);

  if (!view) return <div className="stage trip-stage poster-window" aria-busy="true" />;
  const alt = view.to ? tj(view.t > 0 ? 'journey.stage.alt' : 'journey.stage.alt.at', { from: g(view.from.city), to: g(view.to.city) }) : tj('journey.stage.alt.one', { city: g(view.from.city) });
  const fallback = (
    <div className="trip-flat">
      {[view.from, ...(view.to ? [view.to] : [])].map((p) => {
        const inner = (
          <>
            <SceneArt scene={p.scene} />
            <b lang={tl}>{p.city.text}</b>
            {g(p.city) !== p.city.text && <small>{g(p.city)}</small>}
          </>
        );
        return p.place ? (
          <button key={p.id} type="button" className="trip-flat-city" onClick={() => onVisit(p.id)}>
            {inner}
          </button>
        ) : (
          <div key={p.id} className="trip-flat-city">
            {inner}
          </div>
        );
      })}
    </div>
  );
  return (
    <div className="trip-stage-wrap poster-window" data-testid="trip-stage" data-from={view.from.id} data-to={view.to?.id ?? ''} data-t={view.t.toFixed(3)} data-at={Math.round((view.index + view.t) * 100) / 100}>
      <Stage
        ref={handle}
        world={world}
        alt={alt}
        hint={tj('journey.stage.drag')}
        labels={labels}
        fallback={fallback}
        className="trip-stage"
        onTap={(x, y, h) => {
          if (stop.current) return stop.current();
          let best: { id: string; d: number } | undefined;
          for (const c of centres) {
            if (c.id === RAIL_ORIGIN) continue; // the departure has no place page
            const p = h.project([c.at[0], c.at[1], c.at[2]]);
            const d = p ? Math.hypot(p[0] - x, p[1] - y) : Infinity;
            if (d < 110 && (!best || d < best.d)) best = { id: c.id, d };
          }
          if (best) onVisit(best.id);
        }}
      />
      {banner && (
        <button type="button" className="trip-banner poster-plate" role="status" onClick={() => setBanner(undefined)}>
          {banner}
        </button>
      )}
    </div>
  );
}
