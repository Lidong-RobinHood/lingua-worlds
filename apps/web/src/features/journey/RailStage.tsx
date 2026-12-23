// ADR-0107 addendum: the Journal's rail map as a small 3D picture (railWorld) in the Trip's kit: names as small plates,
// the waiting chest as a real button on the line, a tap on an open stop's island opens that place as on the Trip,
// dragging turns it. After a lesson the train drives once from where it was last seen (not with reduced motion). Where
// WebGL is missing `onFlat` asks the caller for the flat drawing. Its own chunk, so the start screen paints first.
import { useEffect, useMemo, useRef, useState } from 'react';
import type { PackJourney } from '@lw/core';
import { useProfile } from '../../state/profile';
import { useServices } from '../../state/services';
import { Stage, type StageHandle, type StageLabel } from '../../ui/stage/Stage';
import { paletteOf } from '../../ui/stage/palette';
import { useStageEnv } from '../../ui/stage/useStageEnv';
import { ChestArt } from '../../ui/components/journey/ChestArt';
import type { RailStopView } from '../../ui/components/journey/Rail';
import { railWindowFor } from '../../ui/components/journey/railGeom';
import { railWorld, routeAt, shownNames, type Stop3 } from './railWorld';

export interface RailStageProps {
  data: PackJourney;
  stops: readonly RailStopView[];
  at: number;
  visit?: { n: number; need: number };
  lang: string;
  tl: string;
  /** "Drag to turn" */
  alt: string;
  chest?: { label: string; onOpen(): void };
  onVisit(placeId: string): void;
  onFlat(): void;
}

const seenKey = (lang: string) => `rail:seen:${lang}`;

function Flat({ onFlat }: { onFlat(): void }) {
  useEffect(onFlat, [onFlat]);
  return null;
}

export default function RailStage({ data, stops, at, visit, lang, tl, alt, chest, onVisit, onFlat }: RailStageProps) {
  const s = useServices();
  const { profile } = useProfile();
  const env = useStageEnv();
  const handle = useRef<StageHandle>(null);
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<[number, number]>([0, 0]);
  const line = useMemo<Stop3[]>(() => stops.map((x) => ({ ...x, scene: data.places.find((p) => p.id === x.id)?.scene })), [stops, data]);
  // the same stops give the same picture: the caller builds new arrays on every render
  const key = JSON.stringify([stops, at, visit, env.night]);
  const world = useMemo(() => {
    const next = line.findIndex((x) => x.kind === 'next');
    const pal = paletteOf(data.scenePalettes[env.night ? 'night' : 'day'], env.night);
    return railWorld(pal, line, railWindowFor(line.length, at, at, next), at, visit);
  }, [key, data]);

  useEffect(() => {
    const el = box.current!;
    const ro = new ResizeObserver(() => setSize([el.clientWidth, el.clientHeight]));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // the drive since the last look (one small stored value per profile and language)
  useEffect(() => {
    if (!profile) return;
    let live = true;
    let id = 0;
    void s.repos.core
      .getSetting<{ at: number }>(profile.id, seenKey(lang))
      .catch(() => undefined)
      .then((seen) => {
        if (!live) return;
        void s.repos.core.putSetting({ profileId: profile.id, key: seenKey(lang), value: { at }, updatedAt: s.clock.now().getTime() }).catch(() => undefined);
        if (env.reduced || !seen || !(seen.at < at - 1e-6)) return;
        const t0 = performance.now();
        const step = (now: number) => {
          const k = Math.max(0, Math.min(1, (now - t0) / 1100));
          const r = routeAt(world.span, seen.at + (at - seen.at) * k * k * (3 - 2 * k));
          handle.current?.place('train', r.p, r.yaw);
          handle.current?.draw();
          if (k < 1) id = requestAnimationFrame(step);
        };
        id = requestAnimationFrame(step);
      });
    return () => {
      live = false;
      cancelAnimationFrame(id);
    };
  }, [s, profile, lang, at, env.reduced]);

  const names = useMemo(() => (size[0] && size[1] ? shownNames(world, line, at, size[0], size[1], !!chest) : []), [world, size, !!chest]);
  const labels: StageLabel[] = [
    ...(chest ? [{ id: 'chest', at: world.chest, kind: 'chest', testId: 'chest', name: chest.label, onClick: chest.onOpen, node: <ChestArt /> }] : []),
    ...line.slice(world.span.lo, world.span.hi + 1).map((x, i): StageLabel => ({
      id: x.id,
      at: world.anchors[i]!,
      kind: x.kind,
      tone: x.kind === 'next' ? 'next' : 'plain',
      off: names[i]?.on === false,
      node: (
        <>
          <span lang={tl}>{x.name}</span>
          {x.reading && <small hidden={names[i]?.short}> {x.reading}</small>}
        </>
      ),
    })),
  ];

  return (
    <div ref={box} className="rail3d-fill" data-t={at.toFixed(3)}>
      <Stage
        ref={handle}
        world={world}
        alt={alt}
        labels={labels}
        fallback={<Flat onFlat={onFlat} />}
        onTap={(x, y, h) => {
          let best: { i: number; d: number } | undefined;
          world.centres.forEach((c, i) => {
            const p = h.project(c);
            const d = p ? Math.hypot(p[0] - x, p[1] - y) : Infinity;
            if (d < 44 && (!best || d < best.d)) best = { i, d };
          });
          const stop = best && line[world.span.lo + best.i];
          if (stop && stop.scene && (stop.kind === 'next' || stop.kind === 'open' || stop.kind === 'visited')) onVisit(stop.id);
        }}
      />
    </div>
  );
}
