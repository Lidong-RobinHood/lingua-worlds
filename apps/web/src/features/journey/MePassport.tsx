// ADR-0056 §6 phase 4 — the passport in Me (UI_SPEC §3.11): every place visited in the current language, its stamp,
// the first and the last visit and the number of visits. A stamp means "I was there" and is never taken away; mastery
// is counted separately above it (ALGORITHMS §17 untouched). A pack without journey data shows nothing.
import { InfoButton } from '../../ui/components/InfoButton';
import { useEffect, useRef, useState } from 'react';
import { helpLangs } from '@lw/core';
import type { PassportPlace } from '@lw/core';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useServices } from '../../state/services';
import { Stamp } from '../../ui/components/journey/Parts';
import { glossOf } from '../../ui/components/journey/vars';
import { dateLabel, useJourney } from './context';

export default function MePassport({ lang, focus = false }: { lang: string; /** opened from the Journal's link: bring the passport into view */ focus?: boolean }) {
  const s = useServices();
  const { lang: uiLang } = useI18n();
  const { tj, journey, lang: journeyLang } = useJourney();
  const { profile } = useProfile();
  const [book, setBook] = useState<PassportPlace[] | undefined>();
  const data = journeyLang === lang ? journey : undefined;
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!profile || !data) return;
    let live = true;
    void s.journey.stamps(profile.id, lang).then((x) => live && setBook(x.places));
    return () => {
      live = false;
    };
  }, [s, profile, lang, data]);

  useEffect(() => {
    if (focus && book) ref.current?.scrollIntoView?.({ block: 'start' });
  }, [focus, book]);

  if (!profile || !data || !book) return null;
  const tl = s.packs.find((p) => p.pack.manifest.lang === lang)?.pack.manifest.bcp47 ?? '';
  const visited = book.flatMap((v) => {
    const place = data.places.find((p) => p.id === v.placeId);
    return place ? [{ v, place }] : [];
  });
  return (
    <section ref={ref} className="card stack" aria-labelledby="me-passport" data-testid="me-passport">
      <div className="info-row">
        <h2 className="section-title" id="me-passport">
          {tj('journey.passport')}
        </h2>
        <InfoButton about={tj('journey.passport')} testId="passport-info">
          <p>{tj('journey.passport.meNote')}</p>
        </InfoButton>
      </div>
      {visited.length === 0 ? (
        <p className="muted">{tj('journey.passport.empty')}</p>
      ) : (
        <ul className="plain">
          {visited.map(({ v, place }) => {
            const city = glossOf(place.city, helpLangs(profile));
            const first = dateLabel(v.firstTs, uiLang);
            return (
              <li key={v.placeId} className="row" data-testid="me-passport-place" style={{ flexWrap: 'nowrap' }}>
                <Stamp city={city} cityTl={place.city.text} placeTl={place.name.text} date={first} tlLang={tl} label={tj('journey.stamp.label', { city, date: first })} size={72} />
                <span className="grow">
                  <b lang={tl}>{place.city.text}</b>{' '}
                  <span className="muted" lang={tl}>
                    {place.name.text}
                  </span>
                  {city !== place.city.text && <span className="muted small"> · {city}</span>}
                  <span className="muted small" style={{ display: 'block', fontWeight: 400 }}>
                    {tj('journey.passport.dates', { first, last: dateLabel(v.lastTs, uiLang) })} · {tj('journey.passport.visits', { n: v.visits })}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
