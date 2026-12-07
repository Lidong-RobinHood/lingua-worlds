// ADR-0056 addendum (owner request, 7 Dec 2026): a small "If you go there — or have been" card on the stamp moment.
// Pack data only (`place.realLife`): a few short tips in the target language, the translation behind the usual
// "Show translation" button, and when the facts were checked. No links and no outbound calls (golden rule 9);
// the sources are in the pack's PROVENANCE file, not in the app.
import { useState } from 'react';
import type { JourneyText, PlaceRealLife } from '@lw/core';
import { dateLabel, useJourney } from './context';

/** `YYYY-MM-DD` → a date in the UI language (read as a calendar day, so no time zone can shift it). */
function checkedLabel(checked: string, uiLang: string): string {
  const [y, m, d] = checked.split('-').map(Number);
  if (!y || !m || !d) return checked;
  return dateLabel(Date.UTC(y, m - 1, d), uiLang, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

export function RealLifeCard({ realLife, tlLang, display, gloss, uiLang }: { realLife: PlaceRealLife; tlLang: string; display(s: string): string; gloss(x: JourneyText): string; uiLang: string }) {
  const { tj } = useJourney();
  const [shown, setShown] = useState(false);
  return (
    <section className="j-card j-reallife" data-testid="real-life" aria-labelledby="real-life-title">
      <h2 className="j-label" id="real-life-title">
        {tj('journey.realLife.title')}
      </h2>
      <ul className="j-tips">
        {realLife.tips.map((tip, i) => (
          <li key={i}>
            <p className="j-line" lang={tlLang}>
              {display(tip.text)}
            </p>
            {shown && <p className="j-quiet">{gloss(tip)}</p>}
          </li>
        ))}
      </ul>
      <div className="j-guide-acts">
        <button type="button" className="linkbtn" aria-expanded={shown} onClick={() => setShown((x) => !x)}>
          {tj(shown ? 'journey.guide.hide' : 'journey.guide.show')}
        </button>
      </div>
      <p className="j-quiet" data-testid="real-life-checked">
        {tj('journey.realLife.checked', { date: checkedLabel(realLife.checked, uiLang) })}
      </p>
    </section>
  );
}
