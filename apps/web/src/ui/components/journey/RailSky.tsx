// ADR-0085 (owner 18 Dec 2026) the sky behind the rail (Journal and stamp moment only; lesson cards stay calm). Day
// train: a soft sky that fades into the page, a sun and three clouds that drift very slowly. Night train: a few faint
// stars, some twinkling. CSS shows the one that fits `data-mode`; high contrast shows neither; reduced motion and
// focus mode stop the drift and the twinkle. Decorative (aria-hidden). Fixed positions, no language data. Own work
// (DESIGN_PROVENANCE.md).
import { useId } from 'react';

/** [x, y, r] in the 400 × 240 sky; every third one twinkles */
const STARS: readonly [number, number, number][] = [
  [22, 26, 1.4], [64, 58, 1], [108, 18, 1.2], [152, 44, 0.9], [196, 14, 1.5], [238, 52, 1], [276, 22, 1.2], [318, 60, 0.9], [356, 30, 1.4], [384, 72, 1], [40, 96, 0.9], [372, 118, 1.1],
];
/** [x, y, scale] of the three clouds */
const CLOUDS: readonly [number, number, number][] = [
  [96, 44, 0.85],
  [186, 30, 0.65],
  [262, 84, 0.8],
];

export function RailSky() {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const fade = `sky-fade-${id}`;
  const sides = `sky-sides-${id}`;
  return (
    <svg className="rail-sky" data-testid="rail-sky" viewBox="0 0 400 240" preserveAspectRatio="xMidYMin slice" aria-hidden="true" focusable="false">
      <defs>
        {/* the sky fades in at the top, out towards the bottom and at both sides: no hard edge against the page */}
        <linearGradient id={fade} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="sky-low" />
          <stop offset="0.14" className="sky-top" />
          <stop offset="0.8" className="sky-low" />
        </linearGradient>
        <linearGradient id={`${sides}-g`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.14" stopColor="#fff" stopOpacity="1" />
          <stop offset="0.86" stopColor="#fff" stopOpacity="1" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id={sides} maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="240">
          <rect width="400" height="240" fill={`url(#${sides}-g)`} />
        </mask>
      </defs>
      <g className="sky-day" mask={`url(#${sides})`}>
        <rect width="400" height="240" fill={`url(#${fade})`} />
        <circle className="sky-halo" cx="318" cy="46" r="27" />
        <circle className="sky-sun" cx="318" cy="46" r="16" />
        {CLOUDS.map(([x, y, k], i) => (
          <g key={i} className="sky-cloud" style={{ animationDelay: `${-i * 23}s` }}>
            <g transform={`translate(${x} ${y}) scale(${k})`}>
              <ellipse cx="0" cy="8" rx="34" ry="10" />
              <circle cx="-12" cy="2" r="12" />
              <circle cx="8" cy="-2" r="15" />
              <circle cx="24" cy="5" r="9" />
            </g>
          </g>
        ))}
      </g>
      <g className="sky-night">
        {STARS.map(([x, y, r], i) => (
          <circle key={i} className={i % 3 === 0 ? 'sky-star sky-twinkle' : 'sky-star'} cx={x} cy={y} r={r} style={i % 3 === 0 ? { animationDelay: `${(i * 0.7) % 4}s` } : undefined} />
        ))}
      </g>
    </svg>
  );
}
