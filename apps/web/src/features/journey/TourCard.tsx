// ADR-0062 §4 one tip of the first-day tour: a small card in the page (never a modal, no focus trap), the guide's
// portrait, "Tip n of 3" (ADR-0089), one sentence and two plain buttons — the next step and "Skip the tour". Its own chunk.
import { GuidePortrait } from '../../ui/components/journey/Parts';
import { useServices } from '../../state/services';
import { useJourney } from './context';
import { posterUrl } from './posterUrl';
import { tourNumber } from './tour';

export default function TourCard({ tip, text, next, skip }: { tip: 1 | 3 | 4; text: string; next: { label: string; onClick(): void; testId?: string }; /** "Skip the tour" (or "Got it" on the last tip) */ skip?: { label: string; onClick(): void } }) {
  const s = useServices();
  const { tj, journey, lang } = useJourney();
  return (
    <section className="j-tour" data-testid="tour" data-tip={tip} aria-labelledby={`j-tour-${tip}`}>
      <div className="j-tour-body">
        <div className="j-tour-who">
          {journey && <GuidePortrait parts={journey.guide.portrait} size={28} picture={lang ? posterUrl(s, lang, journey.guide) : undefined} />}
          <h2 className="j-label" id={`j-tour-${tip}`}>
            {tj('journey.tour.step', { n: tourNumber(tip) })} · {tj('journey.tour.label')}
          </h2>
        </div>
        <p data-testid="tour-text">{text}</p>
        <div className="j-tour-acts">
          <button type="button" className="btn j-tour-next" data-testid={next.testId ?? 'tour-next'} onClick={next.onClick}>
            {next.label}
          </button>
          {skip && (
            <button type="button" className="linkbtn" data-testid="tour-skip" onClick={skip.onClick}>
              {skip.label}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
