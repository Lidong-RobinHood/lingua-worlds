// UI_SPEC §5 AnswerInput: accent bar from `pack.input.accentBar` (LANGUAGE_PACK_SPEC §3.9). A tap inserts the
// character at the cursor of the given input and keeps focus there. Generic: the characters come from the pack.
// Learner check round 6 (N3): in the lesson dock the bar is one row that scrolls sideways; `data-more` says on which
// side more keys wait ('end', 'start' or 'both'), and the CSS fades that edge so the next key shows half — the hint
// that the row scrolls, without making the dock taller.
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';

type More = 'start' | 'end' | 'both' | undefined;

/** Which side of a sideways-scrolling row still hides content (1 px tolerance for rounding). */
export function moreSide(scrollLeft: number, scrollWidth: number, clientWidth: number): More {
  const before = Math.abs(scrollLeft) > 1;
  const after = Math.abs(scrollLeft) + clientWidth < scrollWidth - 1;
  return before && after ? 'both' : before ? 'start' : after ? 'end' : undefined;
}

export function AccentBar({ chars, lang, target, value, onChange, label }: { chars?: string[]; lang: string; target: RefObject<HTMLInputElement | HTMLTextAreaElement | null>; value: string; onChange(v: string): void; label: string }) {
  const bar = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState<More>();
  const measure = useCallback(() => {
    const el = bar.current;
    if (el) setMore(moreSide(el.scrollLeft, el.scrollWidth, el.clientWidth));
  }, []);
  useEffect(measure, [measure, chars]);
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
    <div ref={bar} className="accent-bar row" role="group" aria-label={label} data-testid="accent-bar" {...(more ? { 'data-more': more } : {})} onScroll={measure} onFocus={measure} onPointerEnter={measure}>
      {chars.map((ch) => (
        <button key={ch} type="button" className="accent-key" lang={lang} onMouseDown={(e) => e.preventDefault()} onClick={() => insert(ch)}>
          {ch}
        </button>
      ))}
    </div>
  );
}
