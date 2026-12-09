// UI_SPEC §4.4/§5 MascotSlot: the active world's mascot, an expression and a reaction class; aria-hidden (decorative);
// reduced motion → static swap (mascot.css). Since ADR-0056 the mascot stands alone (welcome, empty states, About);
// the ADR-0048 mascot lines and world ornaments are gone (owner decision 9 Dec 2026).
import type { MascotExpression, MascotReaction } from '@lw/core';
import { useWorld } from '../../state/world';

/** Rig slot ids become data attributes, so several mascots on one page never repeat an id. */
const withoutIds = (svg: string) => svg.replace(/\sid="/g, ' data-slot="');

export function MascotSlot({ expression = 'neutral', size = 56, reaction = 'idle' }: { expression?: MascotExpression; size?: 56 | 120 | 240; reaction?: MascotReaction }) {
  const w = useWorld();
  const id = w.def?.defaultMascot;
  const svg = id ? w.art?.mascots[id] : undefined;
  if (!w.mascotOn || !svg) return null;
  return (
    <span
      className={`mascot-slot ${w.waving ? 'wave' : reaction}`}
      data-expr={w.waving ? 'happy' : expression}
      data-size={size}
      data-testid="mascot"
      data-mascot={id}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: withoutIds(svg) }}
    />
  );
}
