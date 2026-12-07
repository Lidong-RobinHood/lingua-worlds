// UI_SPEC §4.4/§5 MascotSlot: the active world's mascot, an expression and a reaction class; aria-hidden (decorative);
// reduced motion → static swap (mascot.css). MascotLine adds the pack's line for an event in the UI language; with the
// mascot switched off it stays as plain text ("text-only feedback").
import { useState } from 'react';
import { EVENT_EXPRESSION, pickMascotLine } from '@lw/core';
import type { MascotEvent, MascotExpression, MascotReaction } from '@lw/core';
import { FALLBACK_UI_LANG } from '../../i18n';
import { useI18n } from '../../state/i18n';
import { useServices } from '../../state/services';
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

export function MascotLine({ event, size = 56, reaction, bare }: { event: MascotEvent; size?: 56 | 120; reaction?: MascotReaction; /** the line only (the scene header draws the mascot itself) */ bare?: boolean }) {
  const w = useWorld();
  const { lang } = useI18n();
  const s = useServices();
  const [draw] = useState(() => s.rng.next());
  const line = w.def ? pickMascotLine(w.def.copy, event, lang, FALLBACK_UI_LANG, draw) : undefined;
  if (!line) return null;
  if (bare)
    return (
      <p className="scene-line" data-testid="mascot-line" data-event={event}>
        {line}
      </p>
    );
  return (
    <div className="mascot-row" data-testid="mascot-line" data-event={event}>
      <MascotSlot expression={EVENT_EXPRESSION[event]} size={size} {...(reaction ? { reaction } : {})} />
      <p className="mascot-bubble">{line}</p>
    </div>
  );
}

/** A world ornament from the active sprite (decorative). */
export function Ornament({ name }: { name: 'divider' | 'corner' | 'bullet' | 'badge-frame' }) {
  const w = useWorld();
  if (!w.art) return null;
  return (
    <svg className="ornament" aria-hidden="true" focusable="false">
      <use href={`#orn-${name}`} />
    </svg>
  );
}
