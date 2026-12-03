// UI_SPEC §5 AnswerInput: accent bar from `pack.input.accentBar` (LANGUAGE_PACK_SPEC §3.9). A tap inserts the
// character at the cursor of the given input and keeps focus there. Generic: the characters come from the pack.
import type { RefObject } from 'react';

export function AccentBar({ chars, lang, target, value, onChange, label }: { chars?: string[]; lang: string; target: RefObject<HTMLInputElement | HTMLTextAreaElement | null>; value: string; onChange(v: string): void; label: string }) {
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
    <div className="accent-bar row" role="group" aria-label={label}>
      {chars.map((ch) => (
        <button key={ch} type="button" className="accent-key" lang={lang} onMouseDown={(e) => e.preventDefault()} onClick={() => insert(ch)}>
          {ch}
        </button>
      ))}
    </div>
  );
}
