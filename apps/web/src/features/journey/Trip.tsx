// ADR-0056 §6 phase 4 — the Trip tab (UI_SPEC §3.18): the trip map of places replaces the Path map. One rail line
// from the departure station through the pack's places, drawn with the isometric kit; below it the same stops as
// buttons (today's trip · visited · open — nothing is locked; a place opens the place screen; a place whose level the
// learner has not reached yet shows calmly as "Opens at <level>", not a button — level + visits, owner 9 Dec 2026), then the pack's announced
// cities faded as "Not written yet" (never buttons; a separate line on its own map, owner decision 9 Dec 2026), ONE "Board"
// (ADR-0089: the Journal's start, straight into the lesson at the next stop), the station bookshop into the Library,
// and "Units": the course in order, in groups named by their first units and parts with honest states from the
// mastery fold (ALGORITHMS §8) — a group opens its units, a mixed session and "Test me out of this".
// Every session is a normal MIXED session (§8.1 rule 6); the map is a view of the engine, never a second scheduler.
// Trial packs have no trip (ADR-0029). Nothing here knows a language.
import './trip.css';
import { Suspense, lazy, useEffect, useMemo, useState, type CSSProperties } from 'react';
import { OPENING_AT_START, helpLangs, introOf, nextStopOf, plotProgress, tripStops } from '@lw/core';
import type { ChapterProgress, ContentUnitRow, JourneyText, LibraryLevelBand, PackPlace, StampRow, TripStop, UnitMasteryState, UpcomingStop } from '@lw/core';
import { languageName, useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';
import { Icon } from '../../ui/components/Icon';
import { Row, RowGroup } from '../../ui/components/Kit';
import { HeadInfo, InfoButton } from '../../ui/components/InfoButton';
import { Screen, Sheet, Skeleton } from '../../ui/components/Screen';
import { drawScene } from '../../ui/components/journey/iso';
import { pinsIn, tripScene } from '../../ui/components/journey/tripMap';
import { glossOf } from '../../ui/components/journey/vars';
import type { MessageKey } from '../../i18n';
import { useJourney } from './context';
import { HOME_PREFS, boardHref, placeHref, type HomePrefs } from './board';
import { stopCity } from './plotText';
import { usePlaceLevel } from './usePlaceLevel';
import { useTour } from './useTour';
import { courseParts, type CourseStep } from './tripUnits';

// ADR-0062 §4: the last tip of the first-day tour, its own chunk
const TourCard = lazy(() => import('./TourCard'));

/** Display grouping only (not an engine parameter): units per step and steps per chapter (as on the old Path map). */
const PER_NODE = 8;
const PER_CHAPTER = 5;

type Unit = { row: ContentUnitRow; order: number; state: UnitMasteryState };
type Step = CourseStep<Unit>;
export { nodeState } from './nodeState';

const STATE_KEY: Record<UnitMasteryState, MessageKey> = { new: 'path.state.new', learning: 'path.state.learning', mastered: 'path.state.mastered', 'needs-refresh': 'path.state.refresh' };

export default function Trip() {
  const s = useServices();
  const { t, lang: uiLang } = useI18n();
  const { tj, journey, plot, ready, lang: journeyLang } = useJourney();
  const tour = useTour('trip');
  const nav = useNav();
  const { profile, currentLang: lang } = useProfile();
  const entry = s.packs.find((p) => p.pack.manifest.lang === lang);
  const [units, setUnits] = useState<Unit[] | undefined>();
  const [stamps, setStamps] = useState<StampRow[] | undefined>();
  /** The Journal's remembered start (setting `home`): Board and a place opened here keep its time, place and sound. */
  const [home, setHome] = useState<HomePrefs | null>();
  const [open, setOpen] = useState<Step | undefined>();
  /** ADR-0091 (Fable item 5): the pack's Library level bands — the units are grouped by level first */
  const [bands, setBands] = useState<LibraryLevelBand[] | null>();
  const data = journeyLang === lang ? journey : undefined;
  const lvl = usePlaceLevel(lang);

  useEffect(() => {
    if (!profile || !lang) return;
    let live = true;
    void s.runner.pathUnits({ profileId: profile.id, lang }).then((u) => live && setUnits(u));
    void s.journey.stamps(profile.id, lang).then((x) => live && setStamps(x.stamps));
    void s.repos.core.getSetting<HomePrefs>(profile.id, 'home').then((h) => live && setHome(h ?? null));
    const lib = entry?.pack.library;
    void (lib ? (lib.levels ? lib.levels() : lib.load().then((x) => x.levels)) : Promise.resolve(undefined)).then(
      (b) => live && setBands(b ?? null),
      () => live && setBands(null),
    );
    return () => {
      live = false;
    };
  }, [s, profile, lang, entry]);

  // ADR-0091 (Fable item 5): by level band first, course order inside a band (the ES course order runs topic by topic)
  const parts = useMemo(() => (units && bands !== undefined ? courseParts(units, bands ?? undefined, PER_NODE, PER_CHAPTER) : []), [units, bands]);
  const steps = useMemo(() => parts.flatMap((p) => p.steps), [parts]);

  // every place with its state (today's place among all open places), then the main line's cities still coming
  const all = useMemo(() => (data && stamps && lvl.ready ? tripStops(data.places, stamps, s.clock.localDayKey(s.clock.now()), data.upcoming?.stops, lvl.opening) : []), [data, stamps, s, lvl.ready, lvl.opening]);
  // the main line: places without a separate line (owner decision 9 Dec 2026: every city can be a real place)
  const stops = useMemo(() => all.filter((x) => x.state === 'unwritten' || x.place.line === undefined), [all]);
  // ADR-0062 §3: which chapter the story is in and what closes it (visits here); upcoming cities stay "coming"
  const story = useMemo(() => (data && plot && stamps && lvl.ready ? plotProgress(plot, data.places, stamps, s.clock.localDayKey(s.clock.now()), lvl.opening) : undefined), [data, plot, stamps, s, lvl.ready, lvl.opening]);
  // a separate line (another region), never joined to the main line: its real places, then its cities still coming
  const lines = useMemo(
    () => (data?.upcoming?.lines ?? []).map((x, k) => ({ line: x.line, stops: [...all.filter((y) => y.state !== 'unwritten' && y.place.line === k), ...tripStops<PackPlace, UpcomingStop>([], [], '', [...(x.origin ? [x.origin] : []), ...x.stops])] })),
    [data, all],
  );

  if (!profile) return null;
  if (!ready || (lang && (!units || bands === undefined || (data && (!stamps || !lvl.ready))))) return <Skeleton label={t('common.loading')} lines={4} />;
  const g = (x: JourneyText) => glossOf(x, helpLangs(profile));
  const tl = entry?.pack.manifest.bcp47 ?? '';
  const l = encodeURIComponent(lang ?? '');
  const nextStep = steps.find((x) => x.state !== 'mastered');
  const prefs = home ?? HOME_PREFS;
  const startMixed = () => nav.go(`/session/new?lang=${l}&minutes=5&context=home`);
  // ADR-0089: "Board" here is the Journal's start — the lesson at the next stop, straight away
  const nextStop = data && stamps ? nextStopOf(data, plot, stamps, s.clock.localDayKey(s.clock.now()), lvl.ready ? lvl.opening : OPENING_AT_START) : undefined;
  const board = () => nav.go(boardHref(lang ?? '', nextStop, prefs));
  const visit = (placeId: string) => nav.go(placeHref(lang ?? '', placeId, prefs));
  /** ADR-0089 (Fable item 21): a group of units is named by its first units (as the learner meets them), not "Step 3";
   *  ADR-0091 (Fable item 5): by their short glosses ("noun gender and plural"), never the syllabus line, two at most. */
  const shortName = (row: ContentUnitRow) => {
    const info = introOf(row, helpLangs(profile), entry?.pack.manifest.grammarFormLang);
    const short = row.kind !== 'lexeme' && info.meaning && info.meaning.length < info.headline.length;
    return short ? { text: info.meaning, lang: info.meaningLang } : { text: info.headline, lang: info.headlineLang ?? tl };
  };
  const groupName = (st: Step, max = 2) => {
    const names = st.units.slice(0, max).map((u) => ({ id: u.row.id, ...shortName(u.row) }));
    return (
      <>
        {names.map((x, k) => (
          <span key={x.id}>
            {k > 0 && ' · '}
            <span lang={x.lang}>{x.text}</span>
          </span>
        ))}
        {st.units.length > names.length && ' …'}
      </>
    );
  };
  // ADR-0091 (Fable item 5): only the part the learner is in shows; every other part waits behind "All units"
  const here = Math.max(0, parts.findIndex((p) => !!nextStep && p.steps.includes(nextStep)));
  const partTitle = (p: (typeof parts)[number]) => (p.level ? `${p.level} · ${t('path.chapter', { n: p.n })}` : t('path.chapter', { n: p.n }));
  const stepList = (list: readonly Step[]) => (
    <ol className="j-steps">
      {list.map((step) => (
        <li key={step.n}>
          <button type="button" className="j-step" data-state={step.state} data-next={step === nextStep} data-testid="path-node" onClick={() => setOpen(step)}>
            <span className="j-step-n" aria-hidden="true">
              {step.state === 'mastered' ? <Icon name="check" size={18} /> : step.state === 'needs-refresh' ? <Icon name="sparkle" size={18} /> : step.n}
            </span>
            <span className="grow j-step-name" data-testid="path-node-name">
              {groupName(step)}
            </span>
            {step === nextStep && <span className="j-label j-step-next">{tj('journey.trip.next')}</span>}
            <span className="badge" data-tone="quiet">
              {t(STATE_KEY[step.state])}
            </span>
          </button>
        </li>
      ))}
    </ol>
  );
  const line = data ? g(data.rail.line) : '';
  const stateLabel = (x: { state: string; left?: number }) => (x.state === 'opens' ? tj('journey.trip.opens', { left: lvl.leftLabel(x.left ?? 1) }) : tj(`journey.trip.${x.state === 'unwritten' || x.state === 'today' || x.state === 'visited' ? x.state : 'open'}`));
  /** The map in the window frame: one line of stations, the train at `here`; from the first stop not written yet on, the picture fades. */
  const mapBox = (name: string, pins: { city: JourneyText; state: string; left?: number }[], here: number, testId?: string) => {
    const { scene, at } = tripScene(pins.length, here);
    const d = drawScene(scene);
    const pos = pinsIn(d, at);
    const k = pins.findIndex((x) => x.state === 'unwritten');
    const fade = k < 0 ? undefined : k === 0 ? 0 : (pos[k - 1]!.left + pos[k]!.left) / 2;
    return (
      <div className="j-map" role="img" aria-label={tj('journey.trip.map', { line: name, stops: pins.map((x) => (x.state === 'from' ? g(x.city) : `${g(x.city)} (${stateLabel(x)})`)).join(', ') })} data-testid={testId} {...(fade === undefined ? {} : { 'data-fade': '', style: { '--fade': `${fade}%` } as CSSProperties })}>
        <svg className="iso" viewBox={d.box.join(' ')} aria-hidden="true" focusable="false" dangerouslySetInnerHTML={{ __html: d.body }} />
        {pins.map((x, i) => (
          <span key={i} className="j-pin" data-state={x.state} aria-hidden="true" style={{ left: `${pos[i]!.left}%`, top: `${pos[i]!.top}%` }}>
            <span lang={tl}>{x.city.text}</span>
          </span>
        ))}
      </div>
    );
  };
  const chapterOf = (stopId: string, list: readonly ChapterProgress[] | undefined = story?.chapters) => list?.find((c) => c.chapter.stop === stopId);
  const chapterTag = (c: ChapterProgress | undefined) =>
    c && (
      <span className="j-quiet" data-testid="trip-stop-chapter" data-state={c.state}>
        {tj('journey.plot.trip.stop', { n: c.n })}
        {/* ADR-0087: the stop's right-hand label already says where it stands; the chapter's state is for screen readers */}
        <span className="sr-only"> · {c.state === 'coming' ? tj('journey.plot.state.coming') : c.state === 'opens' ? tj('journey.plot.state.opens', { left: lvl.leftLabel(c.left ?? 1) }) : c.state === 'done' ? tj('journey.plot.state.done') : tj('journey.plot.visits', { n: c.visits, need: c.need })}</span>
      </span>
    );
  // the target-language name big, the reader's language small when it differs (owner 11 Dec 2026)
  const bigName = (c: JourneyText) => (
    <>
      <b lang={tl}>{c.text}</b>
      {g(c) !== c.text && <span className="j-quiet">{g(c)}</span>}
    </>
  );
  const cityOf = (c: ChapterProgress | undefined) => (c && data ? g(stopCity(data, c.chapter.stop) ?? { text: '', gloss: {} }) : '');
  const cur = story?.chapters[story.at];
  const after = story?.chapters[story.at + 1];
  const chapterLine = !story || !cur ? undefined : cur.state === 'coming' ? tj('journey.plot.trip.waiting', { next: cityOf(cur) }) : cur.state === 'opens' ? tj('journey.plot.trip.opens', { city: cityOf(cur), left: lvl.leftLabel(cur.left ?? 1) }) : cur.state === 'done' ? undefined : after ? tj('journey.plot.trip.left', { left: cur.need - cur.visits, city: cityOf(cur), next: cityOf(after) }) : tj('journey.plot.trip.leftLast', { left: cur.need - cur.visits, city: cityOf(cur) });
  const upcoming = (x: TripStop<unknown, UpcomingStop>, list?: readonly ChapterProgress[]) =>
    x.state === 'unwritten' && (
      <li key={x.place.id} className="jt-stop" data-state="unwritten" data-testid="trip-upcoming" data-place={x.place.id}>
        <span className="jt-name">
          {bigName(x.place.city)}
          {x.place.station && (
            <span className="j-tl j-quiet" lang={tl}>
              {x.place.station.text}
            </span>
          )}
          {x.place.line && <span className="j-quiet">{g(x.place.line)}</span>}
          {chapterTag(chapterOf(x.place.id, list))}
        </span>
        <span className="j-label">{tj('journey.trip.unwritten')}</span>
      </li>
    );

  /** One stop of a line: today's · visited · open (a button to the place), not open yet (calm, no button), or a
   *  city still coming. `list` = the journal whose chapters the line follows (the main one, or a second journal). */
  const stopRow = (x: TripStop<PackPlace, UpcomingStop>, list?: readonly ChapterProgress[]) =>
    x.state === 'unwritten' ? (
      upcoming(x, list)
    ) : x.state === 'opens' ? (
      // ADR-0094: shown with the words and patterns still to meet — calm, not a button, nothing counted
      <li key={x.place.id} className="jt-stop" data-state="opens" data-testid="trip-opens" data-place={x.place.id}>
        <span className="jt-name">
          {bigName(x.place.city)}
          <span className="j-tl j-quiet" lang={tl}>
            {x.place.name.text}
          </span>
          {chapterTag(chapterOf(x.place.id, list))}
        </span>
        <span className="j-label">{stateLabel(x)}</span>
      </li>
    ) : (
      <li key={x.place.id} className="jt-stop" data-state={x.state}>
        <button type="button" className="jt-btn" data-testid="trip-stop" data-place={x.place.id} data-state={x.state} {...(x.state === 'today' ? { 'aria-current': 'step' as const } : {})} onClick={() => visit(x.place.id)}>
          <span className="jt-name">
            {bigName(x.place.city)}
            <span className="j-tl j-quiet" lang={tl}>
              {x.place.name.text}
            </span>
            {x.visits > 0 && <span className="j-quiet">{tj('journey.passport.visits', { n: x.visits })}</span>}
            {chapterTag(chapterOf(x.place.id, list))}
          </span>
          <span className="j-label">{stateLabel(x)}</span>
          <Icon name="chevron" size={18} />
        </button>
      </li>
    );

  return (
    <Screen title={tj('journey.trip.title')} hub {...(lang ? { info: <p>{data ? tj('journey.trip.lead', { line }) : tj('journey.trip.courseHelp')}</p> } : { lead: <p>{t('path.none')}</p> })}>
      {tour.tip === 4 && (
        <Suspense fallback={null}>
          <TourCard tip={4} text={tj('journey.tour.4')} next={{ label: tj('journey.tour.done'), onClick: () => tour.to(5) }} />
        </Suspense>
      )}
      {data && (
        <>
          {mapBox(line, [{ city: data.rail.origin.city, state: 'from' }, ...stops.map((x) => ({ city: x.place.city, state: x.state, ...(x.state === 'opens' ? { left: x.left } : {}) }))], stops.findIndex((x) => x.state === 'today') + 1, 'trip-map')}
          {story && cur && (
            <div className="jt-chapter" data-testid="trip-chapter" data-chapter={cur.n} data-state={cur.state}>
              <div className="title-row">
                <p className="j-label">{tj('journey.plot.trip.at', { n: cur.n, total: story.chapters.length, goal: g(cur.chapter.goal) })}</p>
                {chapterLine && (
                  <InfoButton about={tj('journey.plot.trip.stop', { n: cur.n })} testId="trip-chapter-info">
                    <p>{chapterLine}</p>
                  </InfoButton>
                )}
              </div>
            </div>
          )}
          <ol className="jt-stops" data-testid="trip-stops">
            <li className="jt-stop" data-state="from">
              <span className="jt-name">
                {bigName(data.rail.origin.city)}
                <span className="j-tl j-quiet" lang={tl}>
                  {data.rail.origin.station.text}
                </span>
              </span>
              <span className="j-label">{tj('journey.trip.from')}</span>
            </li>
            {stops.map((x) => stopRow(x))}
          </ol>
        </>
      )}
      {lang && (
        <button type="button" className="j-cta j-go" onClick={board} data-testid="path-continue">
          <span className="j-go-label">
            <Icon name="play" size={22} />
            {tj('journey.boardGo')}
          </span>
          <small className="sr-only">{tj('journey.boardSub')}</small>
        </button>
      )}
      {lang && (
        <RowGroup>
          <Row icon="library" title={tj('journey.bookshop')} info={<p>{tj('journey.bookshop.sub')}</p>} testId="trip-bookshop" onClick={() => nav.go(`/library/${l}`)} />
        </RowGroup>
      )}
      {lines.map((x, i) => (
        <section key={i} className="jt-line" aria-labelledby={`jt-line-${i}`} data-testid="trip-line">
          <HeadInfo title={g(x.line)} className="j-h2" id={`jt-line-${i}`} info={<p>{tj('journey.trip.elsewhere')}</p>} testId="trip-line-info" />
          {story?.threads[i] && (
            <p className="j-label" data-testid="trip-thread">
              {tj('journey.plot.second')} · <span lang={tl}>{story.threads[i]!.thread.title.text}</span>
            </p>
          )}
          {mapBox(g(x.line), x.stops.map((y) => ({ city: y.place.city, state: y.state, ...(y.state === 'opens' ? { left: y.left } : {}) })), x.stops.findIndex((y) => y.state === 'today'))}
          <ol className="jt-stops">{x.stops.map((y) => stopRow(y, story?.threads[i]?.chapters))}</ol>
        </section>
      ))}
      {lang && steps.length > 0 && (
        <section aria-labelledby="j-course" data-testid="path">
          <HeadInfo title={tj('journey.trip.course')} className="j-h2" id="j-course" info={data ? <p>{tj('journey.trip.courseHelp')}</p> : undefined} />
          {parts[here] && (
            <div className="j-chapter j-part-here" data-testid="path-part">
              <p className="j-part-head">
                <span className="j-label">{partTitle(parts[here])}</span>
                <span className="j-quiet">{t('path.chapterCount', { done: parts[here].steps.filter((x) => x.state === 'mastered').length, n: parts[here].steps.length })}</span>
              </p>
              {stepList(parts[here].steps)}
            </div>
          )}
          {parts.length > 1 && (
            <details className="j-more j-all-units" data-testid="path-all">
              <summary>
                <Icon name="down" size={18} />
                {tj('journey.trip.allUnits')}
              </summary>
              {parts.map((p, ci) =>
                ci === here ? null : (
                  <details key={ci} className="j-chapter">
                    <summary>
                      <span className="j-label">{partTitle(p)}</span>
                      <span className="j-quiet">{t('path.chapterCount', { done: p.steps.filter((x) => x.state === 'mastered').length, n: p.steps.length })}</span>
                    </summary>
                    {stepList(p.steps)}
                  </details>
                ),
              )}
            </details>
          )}
        </section>
      )}
      {open && entry && (
        <Sheet
          label={t('path.node', { n: open.n, state: t(STATE_KEY[open.state]) })}
          onClose={() => setOpen(undefined)}
          testId="path-sheet"
          actions={
            <>
              <button type="button" className="btn btn-primary btn-wide" onClick={startMixed}>
                <Icon name="play" /> {t('path.practise')}
              </button>
              {open.state !== 'mastered' && (
                <button type="button" className="btn btn-wide" onClick={() => nav.go(`/challenge/${l}/${open.band[0]}-${open.band[1]}`)}>
                  {t('path.testOut')}
                </button>
              )}
            </>
          }
        >
          {/* ADR-0091 (Fable item 5): one short line; every unit is listed below */}
          <h2 className="j-step-name j-sheet-title">{groupName(open, 1)}</h2>
          <p className="muted small">{t(STATE_KEY[open.state])}</p>
          <ul className="card flush plain" aria-label={t('path.inside')}>
            {open.units.map((u) => {
              const info = introOf(u.row, helpLangs(profile), entry?.pack.manifest.grammarFormLang);
              return (
                <li key={u.row.id} className="list-row">
                  <span className="grow">
                    <span lang={info.headlineLang ?? tl}>{info.headline}</span>
                    {info.headlineOnlyIn && <span className="muted small"> ({t('session.onlyIn', { lang: languageName(info.headlineOnlyIn, uiLang) })})</span>}
                    {info.meaning !== info.headline && (
                      <span className="muted small" lang={info.meaningLang}>
                        {' '}
                        · {info.meaning}
                      </span>
                    )}
                  </span>
                  <span className="badge" data-state={u.state}>
                    {t(STATE_KEY[u.state])}
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="muted small">{t('path.mixedNote')}</p>
        </Sheet>
      )}
    </Screen>
  );
}
