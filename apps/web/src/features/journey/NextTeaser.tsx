// Owner decision 10 Dec 2026 ("next-time teaser"): the end of a lesson gives a calm peek at what comes next — the next
// story step and its place (picture, city, the chapter's goal), worked out by core from the stamps (plotProgress); a pack
// without a story names the place the next lesson goes to (todayPlace on the next local day). An invitation, never a
// deadline, a count of anything missed or a lock (golden rule 11).
import { helpLangs, plotProgress, todayPlace } from '@lw/core';
import type { JourneyText, PlaceOpening, StampRow } from '@lw/core';
import { useEffect, useState } from 'react';
import { useI18n } from '../../state/i18n';
import { usePack, useServices } from '../../state/services';
import { usePlaceLevel } from './usePlaceLevel';
import { useProfile } from '../../state/profile';
import { SceneArt } from '../../ui/components/journey/Scene';
import { glossOf } from '../../ui/components/journey/vars';
import { useJourney } from './context';
import { stopCity } from './plotText';

export function NextTeaser({ stamps, nextDayKey, opening, leftLabel }: { /** the stamps after this lesson */ stamps: readonly StampRow[]; /** the next local day (where a pack without a story goes next) */ nextDayKey: string; opening?: PlaceOpening; leftLabel(n: number): string }) {
  const { lang: uiLang } = useI18n();
  const { tj, journey, plot, lang } = useJourney();
  const { profile } = useProfile();
  const tl = usePack(lang ?? '')?.pack.manifest.bcp47 ?? '';
  if (!journey?.places.length) return null;
  const g = (x: JourneyText | undefined) => (x ? glossOf(x, profile ? helpLangs(profile) : [uiLang]) : '');
  const progress = plot ? plotProgress(plot, journey.places, stamps, nextDayKey, opening) : undefined;
  let placeId: string;
  let line: string;
  let goal = '';
  if (progress) {
    const step = progress.step;
    const cur = progress.chapters[progress.at]!;
    placeId = step.placeId;
    goal = g(cur.chapter.goal);
    const city = g(stopCity(journey, step.placeId));
    line =
      step.kind === 'start'
        ? tj('journey.plot.next.start', { guide: g(journey.guide.name) })
        : step.kind === 'visit'
          ? tj('journey.plot.next.visit', { n: step.visit, need: step.need })
          : step.kind === 'count'
            ? tj('journey.plot.next.count', { city, left: leftLabel(step.left) })
            : tj('journey.plot.next.wait', { n: cur.n, city });
  } else {
    const next = todayPlace(journey.places, [...stamps], nextDayKey);
    if (!next) return null;
    placeId = next.place.id;
    line = tj('journey.next.place', { city: g(next.place.city) });
  }
  const place = journey.places.find((p) => p.id === placeId);
  return (
    <section className="j-next" data-testid="next-teaser" data-place={placeId} aria-labelledby="j-next-h">
      {place && (
        <figure className="j-next-pic" aria-hidden="true">
          <SceneArt scene={place.scene} />
        </figure>
      )}
      <div className="j-next-text">
        <h2 className="j-label" id="j-next-h">
          {tj('journey.next.title')}
          {place && <> · <span lang={tl}>{place.city.text}</span></>}
        </h2>
        {goal && <p className="j-next-goal">{goal}</p>}
        <p className="j-quiet">{line}</p>
      </div>
    </section>
  );
}

/** The teaser with its data: the profile's stamps for `lang` (read again when `refresh` changes, e.g. after the visit's
 * stamp was written), the next local day from the injected clock, and the level gate. */
export function NextTeaserFor({ lang, refresh }: { lang: string; refresh?: unknown }) {
  const s = useServices();
  const { profile } = useProfile();
  const { journey } = useJourney();
  const lvl = usePlaceLevel(lang);
  const [stamps, setStamps] = useState<StampRow[] | undefined>();
  const profileId = profile?.id;
  useEffect(() => {
    if (!profileId || !journey) return;
    let live = true;
    void s.journey.stamps(profileId, lang).then((r) => live && setStamps(r.stamps));
    return () => {
      live = false;
    };
  }, [s, profileId, lang, journey, refresh]);
  if (!stamps || !lvl.ready) return null;
  const nextDayKey = s.clock.localDayKey(new Date(s.clock.now().getTime() + 86_400_000));
  return <NextTeaser stamps={stamps} nextDayKey={nextDayKey} {...(lvl.opening ? { opening: lvl.opening } : {})} leftLabel={lvl.leftLabel} />;
}
