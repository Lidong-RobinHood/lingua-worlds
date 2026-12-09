// ADR-0062 §1 the chapter card at the top of the Journal (owner decision 9 Dec 2026): "Chapter 1 · <city>", the
// chapter's one-line goal and ONE next step, worked out by core from the stamps (plotProgress): the first visit, the
// next visit "any day you like", or — when every written chapter is closed — "still being written, visit any time".
// Never a lock, a deadline or a count of anything missed (golden rule 11). "Read" opens the story sheet.
// Level + visits (owner decision 9 Dec 2026): when the next stop opens at a level not reached yet, the card says so
// calmly ("Next stop: <city> — it opens at <level>; keep practising"), with no "Go to" link.
import { helpLangs } from '@lw/core';
import type { JourneyText, PlotProgress } from '@lw/core';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { glossOf } from '../../ui/components/journey/vars';
import { useJourney } from './context';
import { stopCity } from './plotText';

export function ChapterCard({ progress, todayPlaceId, levelLabel, onRead, onGo }: { progress: PlotProgress; /** where Board goes today */ todayPlaceId: string | undefined; /** the pack's level label of an `opensAt` */ levelLabel(d: number): string; onRead(): void; /** opens the step's place when Board goes elsewhere */ onGo(placeId: string): void }) {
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
        : step.kind === 'level'
          ? tj('journey.plot.next.level', { city: stepCity, level: levelLabel(step.opensAt) })
          : tj('journey.plot.next.wait', { n: cur.n, city: stepCity });
  return (
    <section className="j-chapter-card" data-testid="chapter-card" data-chapter={cur.n} data-state={cur.state} data-step={step.kind} aria-labelledby="j-chapter-h">
      <div className="j-cc-top">
        <h2 className="j-label" id="j-chapter-h">
          {tj('journey.plot.chapter', { n: cur.n, city })}
          {cur.state === 'coming' && ` · ${tj('journey.plot.state.coming')}`}
          {cur.state === 'opens' && ` · ${tj('journey.plot.state.opens', { level: levelLabel(cur.opensAt ?? 0) })}`}
        </h2>
        <button type="button" className="linkbtn j-cc-read" data-testid="chapter-read" aria-label={tj('journey.plot.readLabel', { n: cur.n, city })} onClick={onRead}>
          {tj('journey.plot.read')}
        </button>
      </div>
      <p className="j-cc-goal">{g(cur.chapter.goal)}</p>
      <p className="j-cc-next" data-testid="chapter-next">
        {next}
        {todayPlaceId && step.kind !== 'level' && step.placeId !== todayPlaceId && (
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
