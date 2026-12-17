// ADR-0083 "path that moves on" (design A, owner 17 Dec 2026): the trip drawn as a rail with stops — visited stops
// gold, the next stop ringed, later ones hollow, a stop that opens at a level dashed, a city still being written faint.
// The train token stands where core's railView puts it; on the stamp moment it hops there from where it stood before
// the visit (CSS only; reduced motion shows the new place at once). Visits of the current chapter are small pips on
// the way to the next stop. A waiting surprise chest sits on the rail just ahead of the token. One labelled image for
// screen readers; the chest is a real button. No language knowledge here. Own work (DESIGN_PROVENANCE.md).
import type { CSSProperties } from 'react';
import type { RailStopKind } from '@lw/core';
import { Icon } from '../Icon';
import { RAIL_W, railPath, railPoint, railWindow } from './railGeom';
import { ChestArt } from './ChestArt';
import './rail.css';

export interface RailStopView {
  id: string;
  kind: RailStopKind;
  /** the stop's name in the target language */
  name: string;
}

export function Rail({ stops, at, from, visit, tlLang, label, chest, testId = 'rail' }: { stops: readonly RailStopView[]; at: number; /** where the token stood before (the stamp moment): it hops from there */ from?: number; visit?: { n: number; need: number }; tlLang: string; label: string; chest?: { label: string; onOpen(): void }; testId?: string }) {
  const start = from ?? at;
  const hop = from !== undefined && Math.abs(from - at) > 1e-6;
  const next = stops.findIndex((x) => x.kind === 'next');
  // the window always holds the token (before and after the hop) and the ringed next stop
  const w = railWindow(stops.length, [start, at, ...(next >= 0 ? [next] : [])]);
  const tok = railPoint(w, at);
  const was = railPoint(w, start);
  const pips = visit && next > 0 && visit.need > 1 ? Array.from({ length: visit.need - 1 }, (_, k) => ({ x: next - 1 + (k + 1) / visit.need, done: k + 1 <= visit.n - 1 })) : [];
  // the chest waits half a stop ahead of the token (beside it at the end of the line)
  const chestAt = chest ? railPoint(w, at + 0.5 <= w.hi ? at + 0.5 : Math.max(w.lo, at - 0.5)) : undefined;
  return (
    <div className="rail" data-testid={testId} data-at={Math.round(at * 100) / 100} {...(hop ? { 'data-hop': '' } : {})} style={{ aspectRatio: `${RAIL_W} / ${w.h}` }}>
      <div className="rail-box" role="img" aria-label={label}>
        <svg viewBox={`0 0 ${RAIL_W} ${w.h}`} aria-hidden="true" focusable="false">
          <path className="rail-line" d={railPath(w, w.lo, w.hi)} />
          <path className="rail-done" d={railPath(w, w.lo, start)} />
          {hop && <path className="rail-done rail-new" pathLength={1} d={railPath(w, start, at)} />}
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
        </svg>
        {stops.slice(w.lo, w.hi + 1).map((s, k) => {
          const [x, y] = w.pts[k]!;
          // names sit on the outer side of the bend, so the token travelling along the line never covers them
          const left = x < RAIL_W / 2;
          return (
            <span key={s.id} className="rail-name" data-kind={s.kind} data-side={left ? 'left' : 'right'} lang={tlLang} aria-hidden="true" style={{ top: `${(y / w.h) * 100}%`, ...(left ? { right: `${100 - (x / RAIL_W) * 100 + 7}%` } : { left: `${(x / RAIL_W) * 100 + 7}%` }) }}>
              {s.name}
            </span>
          );
        })}
        <span className="rail-token" aria-hidden="true" style={{ left: `${tok.left}%`, top: `${tok.top}%`, '--fx': `${was.left}%`, '--fy': `${was.top}%` } as CSSProperties}>
          <i>
            <Icon name="train" size={22} />
          </i>
        </span>
      </div>
      {chest && chestAt && (
        <button type="button" className="rail-chest" data-testid="chest" aria-label={chest.label} style={{ left: `${chestAt.left}%`, top: `${chestAt.top}%` }} onClick={chest.onOpen}>
          <ChestArt />
        </button>
      )}
    </div>
  );
}
