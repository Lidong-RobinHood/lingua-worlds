// ADR-0081 milestone badge: a drawn rosette with the number (CSS/SVG only, own work). Decorative SVG; the text beside
// it carries the meaning. `pop` adds the celebration bounce (off under reduced motion: a static badge).
import './rewards.css';

export function MilestoneBadge({ n, kind, pop, size = 64 }: { n: number; kind: 'known' | 'met'; pop?: boolean; size?: number }) {
  const rays = Array.from({ length: 12 }, (_, k) => k * 30);
  return (
    <span className={`ms-badge${pop ? ' pop' : ''}`} data-kind={kind} style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 64 64" focusable="false">
        <g className="ms-rays">
          {rays.map((a) => (
            <path key={a} d="M32 2 L36 12 L28 12 Z" transform={`rotate(${a} 32 32)`} />
          ))}
        </g>
        <circle className="ms-disc" cx="32" cy="32" r="22" />
        <circle className="ms-rim" cx="32" cy="32" r="17" fill="none" strokeWidth="2" />
      </svg>
      <b className="ms-num">{n}</b>
    </span>
  );
}
