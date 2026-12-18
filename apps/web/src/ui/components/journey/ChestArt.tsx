// ADR-0083 the surprise chest: a small treasure chest drawn from rectangles and arcs in the app's colours (gold body =
// the primary colour, bands in the text colour). `open` lifts the lid and lets a few sparks out (CSS; none under
// reduced motion). Decorative: the caller gives the accessible name. Own work (DESIGN_PROVENANCE.md).
export function ChestArt({ open = false, size = 44 }: { open?: boolean; size?: number }) {
  return (
    <svg className={`chest-art${open ? ' open' : ''}`} width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <g className="chest-sparks">
        <circle cx="12" cy="10" r="2" />
        <circle cx="24" cy="5" r="2.4" />
        <circle cx="36" cy="10" r="2" />
      </g>
      <rect className="chest-body" x="7" y="22" width="34" height="20" rx="3" />
      <rect className="chest-band" x="7" y="28" width="34" height="3" />
      <g className="chest-lid">
        <path className="chest-body" d="M7 23v-5a9 9 0 0 1 9-9h16a9 9 0 0 1 9 9v5z" />
        <rect className="chest-band" x="21" y="9" width="6" height="14" />
      </g>
      <rect className="chest-lock" x="20.5" y="25" width="7" height="8" rx="1.5" />
    </svg>
  );
}
