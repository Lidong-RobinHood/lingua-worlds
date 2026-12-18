// ADR-0083 "path that moves on" (design A, owner 17 Dec 2026): the trip drawn as a rail with stops — visited stops
// gold, the next stop ringed, later ones hollow, a stop that opens at a level dashed, a city still being written faint.
// The token is a small night train (ADR-0083 addendum "train drives the rail"): it stands where core's railView puts
// it, facing along the line; on the stamp moment it drives the drawn line from where it stood before the visit (CSS
// offset-path along the same curves, ease-in-out, the line filling behind it), lets off a puff of steam on arrival and
// the next stop's ring pulses once. Reduced motion or focus mode: no drive, the train fades in at its new place. On the
// Journal its windows glow softly now and then (not under reduced motion). The stop it stands on keeps a visible ring
// over it; the stop names are placed where they touch neither the train nor anything else drawn (railLabels). Visits of the current chapter are small pips
// on the way to the next stop. A waiting surprise chest sits on the rail just ahead of the train. One labelled image for
// screen readers; the chest is a real button. No language knowledge here. Own work (DESIGN_PROVENANCE.md).
import type { CSSProperties } from 'react';
import type { RailStopKind } from '@lw/core';
import { LABEL_EM, RAIL_W, driveSeconds, railLabels, railLength, railObstacles, railPath, railPoint, railPose, railWindowFor } from './railGeom';
import { ChestArt } from './ChestArt';
import { RailSky } from './RailSky';
import { TRAIN_FUNNEL, TrainArt } from './TrainArt';
import './rail.css';

export interface RailStopView {
  id: string;
  kind: RailStopKind;
  /** the stop's name in the target language */
  name: string;
  /** ADR-0091 (Fable item 16): the reader's reading of a name in another script ("Kyoto" for 京都), shown beside it */
  reading?: string;
}

export function Rail({ stops, at, from, visit, tlLang, label, chest, testId = 'rail' }: { stops: readonly RailStopView[]; at: number; /** where the train stood before (the stamp moment): it drives from there */ from?: number; visit?: { n: number; need: number }; tlLang: string; label: string; chest?: { label: string; onOpen(): void }; testId?: string }) {
  const start = from ?? at;
  const hop = from !== undefined && Math.abs(from - at) > 1e-6;
  const next = stops.findIndex((x) => x.kind === 'next');
  // the window always holds the train (before and after the drive) and the ringed next stop
  const w = railWindowFor(stops.length, start, at, next);
  const pose = railPose(w, at);
  const drive = hop ? railPath(w, start, at) : '';
  const seconds = hop ? driveSeconds(railLength(w, start, at)) : 0;
  const rad = (pose.deg * Math.PI) / 180;
  const funnel = { x: pose.x + TRAIN_FUNNEL * Math.cos(rad), y: pose.y + TRAIN_FUNNEL * Math.sin(rad) };
  const nextPt = next >= w.lo && next <= w.hi ? w.pts[next - w.lo] : undefined;
  const pips = visit && next > 0 && visit.need > 1 ? Array.from({ length: visit.need - 1 }, (_, k) => ({ x: next - 1 + (k + 1) / visit.need, done: k + 1 <= visit.n - 1 })) : [];
  // the chest waits half a stop ahead of the train (beside it at the end of the line)
  const chestX = at + 0.5 <= w.hi ? at + 0.5 : Math.max(w.lo, at - 0.5);
  const chestAt = chest ? railPoint(w, chestX) : undefined;
  // the names go where they touch nothing drawn: not the train (before and after its drive), a stop, a visit dot, the
  // chest or the line (owner, 17 Dec 2026)
  const shown = stops.slice(w.lo, w.hi + 1);
  const labels = railLabels(
    w,
    shown.map((s) => ({ name: s.reading ? `${s.name} ${s.reading}` : s.name, next: s.kind === 'next' })),
    railObstacles(w, { from: start, at, pips: pips.map((p) => p.x), ...(chest ? { chest: chestX } : {}), ...(next >= 0 ? { nextIndex: next } : {}) }),
  );
  // the stop the train stands on keeps a visible ring over it, so the train never hides it
  const under = shown.findIndex((_, k) => Math.hypot(w.pts[k]![0] - pose.x, w.pts[k]![1] - pose.y) < 30);
  return (
    <div className="rail" data-testid={testId} data-at={Math.round(at * 100) / 100} {...(hop ? { 'data-hop': '', 'data-drive-s': seconds } : {})} style={{ aspectRatio: `${RAIL_W} / ${w.h}`, ...(hop ? { '--drive-s': `${seconds}s` } : {}) } as CSSProperties}>
      <div className="rail-box" role="img" aria-label={label} style={{ '--lab': `${Math.round((LABEL_EM * 10000) / w.h) / 100}cqh` } as CSSProperties}>
        <svg viewBox={`0 0 ${RAIL_W} ${w.h}`} aria-hidden="true" focusable="false">
          <path className="rail-line" d={railPath(w, w.lo, w.hi)} />
          <path className="rail-done" d={railPath(w, w.lo, start)} />
          {hop && <path className="rail-done rail-new" pathLength={1} d={drive} />}
          {pips.map((p, k) => {
            const q = railPoint(w, p.x);
            return <circle key={k} className="rail-pip" data-done={p.done ? '' : undefined} cx={(q.left / 100) * RAIL_W} cy={(q.top / 100) * w.h} r={5} />;
          })}
          {stops.slice(w.lo, w.hi + 1).map((s, k) => {
            const [x, y] = w.pts[k]!;
            return (
              <g key={s.id} className="rail-stop" data-kind={s.kind}>
                <circle cx={x} cy={y} r={s.kind === 'next' ? 17 : 13} />
                {s.kind === 'visited' && <path className="rail-check" d={`M${x - 6} ${y}l4.5 4.5 8-9`} />}
              </g>
            );
          })}
          {hop && nextPt && <circle className="rail-arrive" cx={nextPt[0]} cy={nextPt[1]} r={17} />}
          <g className="rail-train" data-testid="rail-train" transform={`translate(${pose.x} ${pose.y}) rotate(${pose.deg})`} style={hop ? ({ '--drive': `path('${drive}')` } as CSSProperties) : undefined}>
            <TrainArt />
          </g>
          {under >= 0 && <circle className="rail-under" data-kind={shown[under]!.kind} cx={w.pts[under]![0]} cy={w.pts[under]![1]} r={shown[under]!.kind === 'next' ? 21 : 18} />}
          {hop && (
            <g className="rail-steam" transform={`translate(${Math.round(funnel.x * 10) / 10} ${Math.round(funnel.y * 10) / 10})`}>
              <circle r={4} />
              <circle r={5.5} />
              <circle r={4.5} />
            </g>
          )}
        </svg>
        {shown.map((s, k) => {
          const l = labels[k]!;
          const pc = (u: number) => `${Math.round((u / RAIL_W) * 1000) / 10}%`;
          const pos: CSSProperties = l.anchor === 'end' ? { right: pc(RAIL_W - l.x1) } : l.anchor === 'start' ? { left: pc(l.x0) } : { left: pc((l.x0 + l.x1) / 2) };
          return (
            <span key={s.id} className="rail-name" data-kind={s.kind} data-side={l.side} data-anchor={l.anchor} aria-hidden="true" style={{ top: `${Math.round((((l.y0 + l.y1) / 2 / w.h) * 1000)) / 10}%`, maxWidth: pc(l.max), ...pos }}>
              <span lang={tlLang}>{s.name}</span>
              {s.reading && <small className="rail-reading"> {s.reading}</small>}
            </span>
          );
        })}
      </div>
      {/* ADR-0085: behind the drawing (z-index), after it in the DOM so the rail's own svg stays the first one */}
      <RailSky />
      {chest && chestAt && (
        <button type="button" className="rail-chest" data-testid="chest" aria-label={chest.label} style={{ left: `${chestAt.left}%`, top: `${chestAt.top}%` }} onClick={chest.onOpen}>
          <ChestArt />
        </button>
      )}
    </div>
  );
}
