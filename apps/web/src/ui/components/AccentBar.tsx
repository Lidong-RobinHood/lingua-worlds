// UI_SPEC §5 AnswerInput: accent bar from `pack.input.accentBar` (LANGUAGE_PACK_SPEC §3.9). A tap inserts the
// character at the cursor of the given input and keeps focus there. Generic: the characters come from the pack.
// ADR-0090 (Fable's walk-through, item 17): the keys are equal columns that never scroll sideways. One row while every
// key can stay at least ACCENT_KEY_MIN px wide (all keys are 44 px tall); otherwise the fewest rows that fit, with the
// keys spread evenly over them (9 keys → 5 + 4, never 8 + a lone "¡").
import { useCallback, useLayoutEffect, useRef, useState, type RefObject } from 'react';

/** Narrowest key (px) before the bar takes a second row; the height is always 44 px. */
export const ACCENT_KEY_MIN = 34;
/** Space between keys (px), the same as the CSS gap. */
export const ACCENT_GAP = 2;

/** Columns for n keys in a bar `width` px wide: one row if they fit, else the fewest even rows. */
export function accentColumns(n: number, width: number, min = ACCENT_KEY_MIN, gap = ACCENT_GAP): number {
  if (n <= 0) return 1;
  if (!(width > 0)) return n;
  const fit = Math.max(1, Math.floor((width + gap) / (min + gap)));
  const rows = Math.ceil(n / fit);
  return Math.ceil(n / rows);
}

export function AccentBar({ chars, lang, target, value, onChange, label }: { chars?: string[]; lang: string; target: RefObject<HTMLInputElement | HTMLTextAreaElement | null>; value: string; onChange(v: string): void; label: string }) {
  const bar = useRef<HTMLDivElement>(null);
  const n = chars?.length ?? 0;
  const [cols, setCols] = useState(n);
  const measure = useCallback(() => {
    const el = bar.current;
    if (el) setCols(accentColumns(n, el.clientWidth));
  }, [n]);
  useLayoutEffect(measure, [measure]);
  if (!chars?.length) return null;
  const insert = (ch: string) => {
    const el = target.current;
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? value.length;
    onChange(value.slice(0, start) + ch + value.slice(end));
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(start + ch.length, start + ch.length);
    });
  };
  return (
    <div ref={bar} className="accent-bar" role="group" aria-label={label} data-testid="accent-bar" data-rows={Math.ceil(n / Math.max(1, cols))} style={{ ['--cols' as string]: cols }} onFocus={measure} onPointerEnter={measure}>
      {chars.map((ch) => (
        <button key={ch} type="button" className="accent-key" lang={lang} onMouseDown={(e) => e.preventDefault()} onClick={() => insert(ch)}>
          {ch}
        </button>
      ))}
    </div>
  );
}
