// ADR-0091 (owner 18 Dec 2026, "progress bar to the next city"): on the ticket, while the story's next city opens at a
// level, one line names it with the honest count of what was learned on the way — "Tarragona · 12 of 30 words" — and a
// small bar of the same share the train stands at on the rail. No lock, no "keep practising", nothing missed.
import type { GateUnit, JourneyText, RailToward } from '@lw/core';
import { useJourney } from './context';

export function TowardLine({ toward, unit, city, tlLang, gloss }: { toward: RailToward; unit: GateUnit; city: JourneyText | undefined; tlLang: string; gloss(x: JourneyText): string }) {
  const { tj } = useJourney();
  if (!city) return null;
  const count = tj(`journey.toward.${unit}`, { n: toward.learned, total: toward.total });
  const reading = gloss(city);
  return (
    <div className="j-toward" data-testid="ticket-toward" data-learned={toward.learned} data-total={toward.total}>
      <p className="j-toward-line">
        <span className="sr-only">{tj('journey.toward.label', { city: reading })}</span>
        <b lang={tlLang}>{city.text}</b>
        {reading !== city.text && <span className="j-gloss"> {reading}</span>}
        <span aria-hidden="true"> · </span>
        <span data-testid="ticket-toward-count">{count}</span>
      </p>
      <span className="j-toward-bar" aria-hidden="true">
        <span style={{ width: `${Math.round(Math.min(1, toward.learned / Math.max(1, toward.total)) * 100)}%` }} />
      </span>
    </div>
  );
}
