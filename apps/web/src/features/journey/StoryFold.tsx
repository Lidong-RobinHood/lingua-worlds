// ADR-0089 (owner decision 18 Dec 2026, "one tap"): Board goes straight into the lesson, so the guide's opening scene of
// a story chapter (ADR-0062 §2), which used to wait on the place screen, comes along as a fold above the lesson's first
// card: one line with the guide's portrait and "Chapter n · city"; the scene opens with a tap (less text first, the
// learning card stays in view). Only on the chapter's first visit to its place, as before. Its own chunk.
import { Suspense, lazy, useEffect, useState } from 'react';
import { helpLangs, plotProgress } from '@lw/core';
import type { StampRow } from '@lw/core';
import { useProfile } from '../../state/profile';
import { useServices } from '../../state/services';
import { Icon } from '../../ui/components/Icon';
import { GuidePortrait } from '../../ui/components/journey/Parts';
import { glossOf } from '../../ui/components/journey/vars';
import { useJourney } from './context';
import { posterUrl } from './posterUrl';
import { plotLineId } from './plotText';
import { usePlaceLevel } from './usePlaceLevel';

const PlotScene = lazy(() => import('./PlotScene'));

export default function StoryFold({ lang, placeId }: { lang: string; placeId: string }) {
  const s = useServices();
  const { tj, journey, plot, lang: journeyLang } = useJourney();
  const { profile } = useProfile();
  const lvl = usePlaceLevel(lang);
  const [stamps, setStamps] = useState<StampRow[] | undefined>();
  useEffect(() => {
    if (!profile) return;
    let live = true;
    void s.journey.stamps(profile.id, lang).then((x) => live && setStamps(x.stamps));
    return () => {
      live = false;
    };
  }, [s, profile, lang]);
  if (!profile || !journey || !plot || journeyLang !== lang || !stamps || !lvl.ready) return null;
  const place = journey.places.find((p) => p.id === placeId);
  const story = plotProgress(plot, journey.places, stamps, s.clock.localDayKey(s.clock.now()), lvl.opening);
  const opening = place && story && story.step.kind === 'start' && story.step.placeId === place.id ? story.chapters[story.step.chapter] : undefined;
  if (!place || !opening?.chapter.start) return null;
  const heading = tj('journey.plot.chapter', { n: opening.n, city: glossOf(place.city, helpLangs(profile)) });
  return (
    <details className="j-more j-story-fold" data-testid="lesson-story">
      <summary>
        <GuidePortrait parts={journey.guide.portrait} size={28} picture={posterUrl(s, lang, journey.guide)} />
        <span>{heading}</span>
        <Icon name="down" size={18} />
      </summary>
      <Suspense fallback={null}>
        <PlotScene lang={lang} heading={heading} lines={opening.chapter.start.map((x, i) => ({ id: plotLineId(opening.chapter.id, 'start', i), line: x }))} stop={opening.chapter.stop} testId="plot-start" />
      </Suspense>
    </details>
  );
}
