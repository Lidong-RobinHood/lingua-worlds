// ADR-0100: a contact sheet of every place of every pack as 3D islands with their names (`#/islands`, not linked from
// anywhere): for the owner to look at the landmarks in one picture, and for the e2e check that every place converts.
import { useEffect, useMemo, useRef, useState } from 'react';
import type { PackJourney, PackPlace } from '@lw/core';
import { useServices } from '../../state/services';
import { Mesh } from '../../ui/stage/mesh';
import { paletteOf } from '../../ui/stage/palette';
import { addIsland } from '../../ui/stage/scene3d';
import { Stage, type StageHandle, type StageLabel } from '../../ui/stage/Stage';
import { overview } from '../progress/town';
import { townWorld } from '../progress/townWorld';
import { useStageEnv } from '../../ui/stage/useStageEnv';

const GAP = 12.5;
const COLS_ALL = 6;

export function IslandSheet({ town, set }: { town?: number; set?: string }) {
  const handle = useRef<StageHandle>(null);
  const [ms, setMs] = useState<string | undefined>();
  const s = useServices();
  const env = useStageEnv();
  const [packs, setPacks] = useState<{ lang: string; journey: PackJourney }[]>([]);
  useEffect(() => {
    let live = true;
    void Promise.all(s.packs.map(async (p) => (p.pack.journey ? { lang: p.pack.manifest.lang, journey: await p.pack.journey.load() } : undefined))).then((x) => live && setPacks(x.filter((y): y is { lang: string; journey: PackJourney } => !!y)));
    return () => {
      live = false;
    };
  }, [s]);
  const COLS = set ? 4 : COLS_ALL;
  const all = useMemo(() => [...packs].sort((a, b) => a.lang.localeCompare(b.lang)).filter((_, i) => !set || (set === '1' ? i === 0 : i > 0)).flatMap((p) => p.journey.places.map((pl) => ({ lang: p.lang, journey: p.journey, place: pl }))), [packs]);
  const rows = Math.ceil(all.length / COLS);
  const tops = useRef<number[]>([]);
  const world = useMemo(() => {
    tops.current = [];
    if (!all.length) return undefined;
    if (town) {
      const j = all[0]!.journey;
      const shapes = [...new Set(j.places.flatMap((p) => (p.scene.landmarks ?? []).map((l) => l.shape)))].sort();
      return townWorld(paletteOf(j.scenePalettes[env.night ? 'night' : 'day'], env.night), Array.from({ length: town }, (_, i) => `w${i}`), town, town > 40 ? overview(town) : undefined, 1, shapes);
    }
    const first = all[0]!;
    const pal0 = paletteOf(first.journey.scenePalettes[env.night ? 'night' : 'day'], env.night);
    const m = new Mesh();
    m.night = env.night;
    m.poly([[-200, -0.9, 200], [200, -0.9, 200], [200, -0.9, -200], [-200, -0.9, -200]], pal0.sea);
    all.forEach((a, i) => {
      const pal = paletteOf(a.journey.scenePalettes[env.night ? 'night' : 'day'], env.night);
      tops.current[i] = addIsland(m, a.place.scene, pal, (i % COLS) * GAP, Math.floor(i / COLS) * GAP).top;
    });
    const cx = ((COLS - 1) * GAP) / 2;
    const cz = ((rows - 1) * GAP) / 2;
    return { cam: { yaw: 0.25, pit: 0.6, dist: set ? 84 : 128, fov: 0.45, cen: [cx, 0, cz] as [number, number, number] }, sky: pal0.air, parts: { all: { mesh: m.pack() } }, ground: 0.14, fit: 1, inkColour: pal0.ink, inkPx: 1.2 };
  }, [all, env.night, rows, town]);
  // measuring mode (`#/islands?town=4000`): milliseconds per full draw and the triangle count, written on the page
  useEffect(() => {
    if (!town || !world) return;
    const id = setTimeout(() => setMs(`${handle.current?.measure(5).toFixed(1)} ms, ${handle.current?.triangles()} triangles`), 1500);
    return () => clearTimeout(id);
  }, [town, world]);
  const labels = useMemo<StageLabel[]>(() => (town ? [] : all).map((a: { place: PackPlace }, i) => ({ id: a.place.id, at: [(i % COLS) * GAP, (tops.current[i] ?? 3) + 0.6, Math.floor(i / COLS) * GAP], node: <>{a.place.city.text}</> })), [all, world, town]);
  return (
    <main style={{ position: 'fixed', inset: 0, zIndex: 50, background: 'var(--c-bg, #fff)' }} data-testid="island-sheet" data-count={all.length} {...(ms ? { 'data-ms': ms } : {})}>
      {world && <Stage ref={handle} world={world} alt={`${all.length} islands`} labels={labels} className="islands" fallback={<p>{all.length}</p>} />}
    </main>
  );
}
