// ADR-0078: "In Latin America: ustedes vais → ustedes van" — where the pack's other variety says it differently. Calm,
// small, under the example or the answer. Generic: labels, tags and texts come from the pack.
import type { PackVariety, VarietyNote as Note } from '@lw/core';

export function VarietyNotes({ notes, support }: { notes: readonly { note: Note; variety: PackVariety }[]; support: readonly string[] }) {
  if (!notes.length) return null;
  const pick = (r: Record<string, string> | undefined) => (r ? (support.map((l) => (r[l] ? { l, t: r[l] } : undefined)).find(Boolean) ?? undefined) : undefined);
  return (
    <ul className="plain stack variety-notes" data-testid="variety-notes">
      {notes.map(({ note, variety }) => {
        const label = pick(variety.label);
        const gloss = pick(note.gloss);
        return (
          <li key={`${variety.id}|${note.text}`} className="small variety-note" data-variety={variety.id}>
            <span className="variety-label" lang={label?.l}>
              {label?.t ?? variety.id}:
            </span>{' '}
            <span className="tl" lang={variety.bcp47}>
              {note.text}
            </span>
            {gloss && (
              <span className="muted" lang={gloss.l}>
                {' '}
                — {gloss.t}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
