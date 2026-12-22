// ADR-0062 §1 the chapter card at the top of the Journal (owner decision 9 Dec 2026): "Chapter 1 · <city>", the
// chapter's one-line goal and ONE next step, worked out by core from the stamps (plotProgress): the first visit, the
// next visit "any day you like", or — when every written chapter is closed — "still being written, visit any time".
// Never a lock, a deadline or a count of anything missed (golden rule 11). "Read" opens the story sheet.
// ADR-0094 (owner 22 Dec 2026): when the next stop is not open yet, the card says so calmly, with no "Go to" link:
// "On the way to <city>: 12 of 30 words & patterns" (the words and patterns still to meet when it is another stop).
import { helpLangs } from '@lw/core';
import type { GateUnit, JourneyText, PlotProgress, RailToward } from '@lw/core';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { glossOf } from '../../ui/components/journey/vars';
import { useJourney } from './context';
import { stopCity } from './plotText';

export function ChapterCard({ progress, todayPlaceId, leftLabel, toward, onRead, onGo }: { progress: PlotProgress; /** where Board goes today */ todayPlaceId: string | undefined; /** "18 more words & patterns" for a count still to meet */ leftLabel(n: number): string; /** ADR-0094: met on the way to the next city */ toward?: RailToward & { unit: GateUnit }; onRead(): void; /** opens the step's place when Board goes elsewhere */ onGo(placeId: string): void }) {
  const { lang: uiLang } = useI18n();
  const { tj, journey } = useJourney();
  const { profile } = useProfile();
  if (!journey) return null;
  const g = (x: JourneyText | undefined) => (x ? glossOf(x, profile ? helpLangs(profile) : [uiLang]) : '');
  const cur = progress.chapters[progress.at]!;
  const city = g(stopCity(journey, cur.chapter.stop));
  const step = progress.step;
  const stepCity = g(stopCity(journey, step.placeId));
  const next =
    step.kind === 'start'
      ? tj('journey.plot.next.start', { guide: g(journey.guide.name) })
      : step.kind === 'visit'
        ? tj('journey.plot.next.visit', { n: step.visit, need: step.need })
        : step.kind === 'count'
          ? // ADR-0094: the way there in words and patterns met, never "keep practising"
            toward && toward.placeId === step.placeId
            ? tj('journey.plot.next.toward', { city: stepCity, count: tj(`journey.toward.${toward.unit}`, { n: toward.learned, total: toward.total }) })
            : tj('journey.plot.next.count', { city: stepCity, left: leftLabel(step.left) })
          : tj('journey.plot.next.wait', { n: cur.n, city: stepCity });
  return (
    <section className="j-chapter-card" data-testid="chapter-card" data-chapter={cur.n} data-state={cur.state} data-step={step.kind} aria-labelledby="j-chapter-h">
      <div className="j-cc-top">
        <h2 className="j-label" id="j-chapter-h">
          {tj('journey.plot.chapter', { n: cur.n, city })}
          {cur.state === 'coming' && ` · ${tj('journey.plot.state.coming')}`}
          {cur.state === 'opens' && ` · ${tj('journey.plot.state.opens', { left: leftLabel(cur.left ?? 1) })}`}
        </h2>
        <button type="button" className="linkbtn j-cc-read" data-testid="chapter-read" aria-label={tj('journey.plot.readLabel', { n: cur.n, city })} onClick={onRead}>
          {tj('journey.plot.read')}
        </button>
      </div>
      <p className="j-cc-goal">{g(cur.chapter.goal)}</p>
      <p className="j-cc-next" data-testid="chapter-next">
        {next}
        {todayPlaceId && step.kind !== 'count' && step.placeId !== todayPlaceId && (
          <>
            {' '}
            <button type="button" className="linkbtn" data-testid="chapter-go" onClick={() => onGo(step.placeId)}>
              {tj('journey.plot.next.go', { city: stepCity })}
            </button>
          </>
        )}
      </p>
    </section>
  );
}
