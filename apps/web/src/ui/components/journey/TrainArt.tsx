// ADR-0083 addendum (owner 17 Dec 2026, "train drives the rail"): the rail's token is a small night train seen from
// above — an engine with a headlight glow and one carriage, warm lit windows down both sides — drawn from rectangles
// and circles in the pack's train colours (its stripe colour for the body, the night glass colour for the lit windows
// and the lamp). Drawn round (0, 0), facing right (+x), about 60 × 21 viewBox units (TRAIN_SCALE); the rail places and
// turns it. Decorative: the rail's label describes the trip. Own work (DESIGN_PROVENANCE.md).
import { useId } from 'react';

/** The drawing's scale on the rail (the parts below are drawn at 1). */
export const TRAIN_SCALE = 1.3;
/** How far ahead of the train's middle its funnel is (viewBox units on the rail): the steam comes out there. */
export const TRAIN_FUNNEL = 17.5 * TRAIN_SCALE;
const SIDE = [-19.5, -14.5, -9.5, -4.5];

export function TrainArt() {
  const glow = `tr-glow-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  return (
    <g className="train-art" transform={`scale(${TRAIN_SCALE})`}>
      <defs>
        <radialGradient id={glow} cx="0" cy="0.5" r="1">
          <stop offset="0" className="tr-glow-in" />
          <stop offset="1" className="tr-glow-out" />
        </radialGradient>
      </defs>
      <ellipse className="tr-beam" cx="23" cy="0" rx="14" ry="7" fill={`url(#${glow})`} />
      {/* the carriage */}
      <rect className="tr-body" x="-23" y="-7.5" width="21" height="15" rx="3" />
      <g className="tr-lit">
        {SIDE.map((x) => (
          <rect key={`a${x}`} x={x} y="-6.2" width="3.2" height="2.4" rx="0.6" />
        ))}
        {SIDE.map((x) => (
          <rect key={`b${x}`} x={x} y="3.8" width="3.2" height="2.4" rx="0.6" />
        ))}
      </g>
      <rect className="tr-roof" x="-21" y="-3" width="17" height="6" rx="2" />
      {/* the coupling */}
      <rect className="tr-roof" x="-3" y="-1.6" width="4" height="3.2" />
      {/* the engine: a rounded nose to the front, a lit cab window at the back, the funnel the steam comes out of */}
      <path className="tr-body" d="M0 -7.5h15a8 7.5 0 0 1 0 15H0a1.5 1.5 0 0 1-1.5-1.5v-12A1.5 1.5 0 0 1 0-7.5z" />
      <rect className="tr-lit" x="1.5" y="-5.5" width="4" height="11" rx="1" />
      <rect className="tr-roof" x="7" y="-4" width="8" height="8" rx="2" />
      <circle className="tr-funnel" cx="17.5" cy="0" r="2.6" />
      <circle className="tr-lamp" cx="22" cy="0" r="1.7" />
    </g>
  );
}
