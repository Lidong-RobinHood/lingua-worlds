// ADR-0056 Journal home (Journey shell): today's ticket = today's session plan with ONE start, the view from the
// train window, the guide's invitation, the daily-minutes ring, the passport stamps and the earlier journal pages in
// the learner's own words. The place is the session's scene — the engine still builds the normal mixed session
// (ALGORITHMS §9); a short day simply has fewer steps. No points, no streaks, nothing "missed" (golden rule 11).
// A pack without journey data shows the classic Today screen.
import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { EPISODE_MINUTES, todayPlace } from '@lw/core';
import type { JournalPage, JourneyText, PassportPlace, PickerContext, StampRow } from '@lw/core';
import { Home } from '../home/Home';
import { RESUME_KEY, resumeFor, type ResumePoint } from '../session/resume';
import { GOAL_CHOICES, useDailyGoal } from '../../state/goal';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';
import { useToast } from '../../state/toast';
import { GoalRing } from '../../ui/components/GoalRing';
import { Icon } from '../../ui/components/Icon';
import { LangSwitch, OfflineBadge } from '../../ui/components/LangSwitch';
import { Pills, Sheet, Skeleton } from '../../ui/components/Screen';
import { GuidePortrait, Stamp, Ticket } from '../../ui/components/journey/Parts';
import { TrainStrip, WindowView } from '../../ui/components/journey/Scene';
import { glossOf } from '../../ui/components/journey/vars';
import { dateLabel, useJourney } from './context';
import { lineLabelKey } from './lineLabel';

const HomeFun = lazy(() => import('../home/HomeFun').then((m) => ({ default: m.HomeFun })));
const RecapCard = lazy(() => import('../commute/RecapCard').then((m) => ({ default: m.RecapCard })));

const CONTEXTS = ['transit-screen', 'home', 'desk', 'transit-audio', 'walk', 'gym', 'car'] as const;
const AUDIO_CONTEXTS: readonly string[] = ['transit-audio', 'walk', 'gym', 'car'];
const MINUTES = [2, 5, 15, 30, 60] as const;
const SOUND = ['on', 'off'] as const;
/** The same remembered choices as the classic Today screen (setting `home`). */
interface HomePrefs {
  context: (typeof CONTEXTS)[number];
  minutes: number;
  episode?: number;
  sound?: (typeof SOUND)[number];
}

export default function Journal() {
  const { journey, ready, lang: journeyLang } = useJourney();
  const { currentLang } = useProfile();
  const { t } = useI18n();
  if (!ready || (journey && journeyLang !== currentLang)) return <Skeleton label={t('common.loading')} />;
  if (!journey) return <Home />;
  return <JournalHome key={currentLang} />;
}

function JournalHome() {
  const s = useServices();
  const { t, lang: uiLang } = useI18n();
  const { tj, journey } = useJourney();
  const nav = useNav();
  const toast = useToast();
  const { profile, langs, currentLang: lang } = useProfile();
  const goal = useDailyGoal();
  const [prefs, setPrefs] = useState<HomePrefs>({ context: 'home', minutes: 5 });
  const [plan, setPlan] = useState<{ steps: number; min: number } | undefined>();
  const [resume, setResume] = useState<ResumePoint | undefined>();
  const [book, setBook] = useState<{ stamps: StampRow[]; places: PassportPlace[]; pages: JournalPage[] } | undefined>();
  const [sheet, setSheet] = useState<'place' | 'goal' | undefined>();
  const [gloss, setGloss] = useState(false);
  const [voice, setVoice] = useState(false);
  const [tick, setTick] = useState(0);
  const touched = useRef(false);
  const entry = s.packs.find((p) => p.pack.manifest.lang === lang);
  const tl = entry?.pack.manifest.bcp47 ?? '';
  const audio = AUDIO_CONTEXTS.includes(prefs.context);
  const episode = prefs.episode ?? 15;

  useEffect(() => {
    if (!profile || !lang) return;
    let live = true;
    void s.repos.core.getSetting<HomePrefs>(profile.id, 'home').then((p) => live && p && !touched.current && setPrefs(p));
    void s.repos.core.getSetting<ResumePoint | null>(profile.id, RESUME_KEY).then((r) => live && setResume(resumeFor(r, lang, s.clock.localDayKey(s.clock.now()))));
    return () => {
      live = false;
    };
  }, [s, profile, lang]);

  useEffect(() => {
    if (!profile || !lang) return;
    let live = true;
    void Promise.all([s.journey.stamps(profile.id, lang), s.journey.journal(profile.id, lang, 20)]).then(([st, pages]) => live && setBook({ ...st, pages }));
    return () => {
      live = false;
    };
  }, [s, profile, lang, tick]);

  useEffect(() => {
    if (!profile || !lang) return;
    const pl = langs.find((l) => l.lang === lang);
    if (!pl) return;
    let live = true;
    void s.runner.plan({ profileId: profile.id, lang, minutes: prefs.minutes, profile: pl.profile, supportLangs: profile.supportLangs, context: prefs.context as PickerContext }).then((p) => live && setPlan({ steps: p.steps.length, min: p.steps.length ? Math.max(1, Math.round(p.estSec / 60)) : 0 }));
    return () => {
      live = false;
    };
  }, [s, profile, langs, lang, prefs.minutes, prefs.context]);

  useEffect(() => {
    if (!tl || !s.tts) return;
    let live = true;
    void s.tts.listVoices(tl).then(
      (v) => live && setVoice(v.length > 0),
      () => undefined,
    );
    return () => {
      live = false;
    };
  }, [s, tl]);

  if (!profile || !lang || !journey || !entry) return null;
  const readerLangs = [uiLang, ...profile.supportLangs];
  const g = (x: JourneyText) => glossOf(x, readerLangs);
  const today = todayPlace(journey.places, book?.stamps ?? [], s.clock.localDayKey(s.clock.now()));
  if (!today) return <Home />;
  const place = today.place;
  const fromPlace = journey.places.find((p) => p.id === today.fromPlaceId && p.id !== place.id);
  const from = fromPlace ? { city: fromPlace.city, station: fromPlace.station } : journey.rail.origin;
  const guide = journey.guide;
  const greeting = guide.greetings.find((x) => x.placeId === place.id) ?? guide.greetings.find((x) => !x.placeId) ?? guide.greetings[0];
  const guideName = g(guide.name);
  const role = glossOf({ text: '', gloss: guide.role }, readerLangs);

  const save = (patch: Partial<HomePrefs>) => {
    touched.current = true;
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      void s.repos.core.putSetting({ profileId: profile.id, key: 'home', value: next, updatedAt: s.clock.now().getTime() });
      return next;
    });
  };
  const l = encodeURIComponent(lang);
  const at = `&place=${encodeURIComponent(place.id)}`;
  const board = () =>
    resume
      ? nav.go(`/session/new?lang=${l}&minutes=${resume.minutes}&context=${resume.context}${resume.sound === 'off' ? '&sound=off' : ''}&resume=1${at}`)
      : audio
        ? nav.go(`/commute?lang=${l}&minutes=${episode}&context=${prefs.context}`)
        : nav.go(`/session/new?lang=${l}&minutes=${prefs.minutes}&context=${prefs.context}${prefs.sound === 'off' ? '&sound=off' : ''}${at}`);
  const ride = resume ? t('home.resumeLine', { done: resume.done, n: resume.total }) : audio ? tj('journey.ticket.episode', { n: episode }) : !plan ? '…' : plan.steps === 0 ? tj('journey.ticket.nothing') : tj(plan.steps === 1 ? 'journey.ticket.step' : 'journey.ticket.steps', { n: plan.steps, min: plan.min });
  const placeOf = (id: string) => journey.places.find((p) => p.id === id);
  const playVoice = async (id: string) => {
    const row = await s.journey.voice(lang, id);
    if (row?.data) void s.clips.playBytes?.(row.data, row.mime);
  };
  const removeVoice = async (id: string) => {
    await s.journey.removeVoice({ profileId: profile.id, lang, entryId: id });
    toast.show(tj('journey.voice.removed'));
    setTick((n) => n + 1);
  };

  return (
    <main className="screen j-screen" data-testid="journal">
      <div className="appbar topbar hubbar">
        <LangSwitch />
        <div className="appbar-actions">
          <OfflineBadge />
          <button type="button" className="iconbtn" aria-label={t('home.settings')} onClick={() => nav.go('/settings/profile')}>
            <Icon name="settings" />
          </button>
        </div>
      </div>
      <div className="j-journal">
        <div className="j-kicker">
          <p className="j-label">
            {dateLabel(s.clock.now().getTime(), uiLang, { weekday: 'short', day: 'numeric', month: 'short' })} · <span className="j-tl">{g(journey.rail.line)}</span>
          </p>
          <TrainStrip label={tj('journey.train', { line: g(journey.rail.line) })} />
        </div>
        <h1 className="j-mega">
          {tj(today.arrived ? 'journey.arrived' : 'journey.nextStop')}
          <b>{g(place.city)}</b>
          <span className="j-tl" lang={tl}>
            {place.city.text} · {place.name.text}
          </span>
        </h1>
        <WindowView scene={place.scene} label={tj('journey.window', { place: g(place.name) })} people />
        {greeting && (
          <section className="j-guide" data-testid="guide">
            <GuidePortrait parts={guide.portrait} />
            <div>
              <p className="j-guide-who">
                <strong>
                  <span lang={tl}>{guide.name.text}</span>
                  {guideName !== guide.name.text && ` · ${guideName}`}
                </strong>
                <span className="j-quiet">{role}</span>
              </p>
              <p className="j-line" lang={tl} data-testid="guide-line">
                {entry.pack.text.typography.display(greeting.text)}
              </p>
              {gloss && <p className="j-quiet">{g(greeting)}</p>}
              <div className="j-guide-acts">
                {voice && (
                  <button type="button" className="linkbtn" onClick={() => void s.tts?.speak(greeting.text, { lang: tl })}>
                    {tj('journey.guide.listen')}
                  </button>
                )}
                <button type="button" className="linkbtn" aria-expanded={gloss} onClick={() => setGloss((x) => !x)}>
                  {tj(gloss ? 'journey.guide.hide' : 'journey.guide.show')}
                </button>
              </div>
            </div>
          </section>
        )}
        <Ticket
          title={tj('journey.ticket')}
          tlLang={tl}
          labels={{ from: tj('journey.ticket.from'), to: tj('journey.ticket.to') }}
          from={{ label: g(from.city), tl: from.station.text }}
          to={{ label: g(place.city), tl: place.station.text }}
          facts={[
            { label: tj('journey.ticket.place'), value: <>{g(place.name)}</> },
            { label: tj('journey.ticket.with'), value: <>{guideName}</> },
            { label: tj('journey.ticket.ride'), value: <span data-testid="ticket-ride">{ride}</span>, wide: true },
          ]}
          stub={<p className="j-punch">{tj('journey.ticket.punch')}</p>}
        />
        <button type="button" className="j-cta" data-testid={resume ? 'resume' : 'start'} onClick={board} disabled={!resume && !audio && plan?.steps === 0}>
          {resume ? tj('journey.resume') : tj('journey.board', { city: g(place.city) })}
          <small>{tj('journey.boardSub')}</small>
        </button>
        {resume ? (
          <button
            type="button"
            className="linkbtn"
            data-testid="resume-dismiss"
            onClick={() => {
              setResume(undefined);
              void s.repos.core.putSetting({ profileId: profile.id, key: RESUME_KEY, value: null, updatedAt: s.clock.now().getTime() });
            }}
          >
            {t('home.resumeFresh')}
          </button>
        ) : (
          <>
            {audio ? (
              <Pills variant="seg" label={t('home.time')} options={EPISODE_MINUTES} value={episode} onChange={(n) => save({ episode: n })} render={(n) => t('home.min', { n })} />
            ) : (
              <Pills variant="seg" label={t('home.time')} options={MINUTES} value={prefs.minutes} onChange={(minutes) => save({ minutes })} render={(n) => t('home.min', { n })} />
            )}
            <button type="button" className="chip-row" data-testid="place-chip" aria-haspopup="dialog" onClick={() => setSheet('place')}>
              <span className="grow">
                {t('home.placeChip', { place: t(`home.ctx.${prefs.context}`) })}
                {!audio && ` · ${t(`home.sound.${prefs.sound ?? 'on'}`)}`}
              </span>
              <Icon name="chevron" size={20} />
            </button>
            {audio && <p className="j-quiet">{t(prefs.context === 'car' ? 'home.audioCar' : 'home.audioHint')}</p>}
          </>
        )}
        {goal && (
          <div className="j-ringrow">
            <button type="button" className="ringbtn" aria-label={`${t('goal.change')}: ${goal.done} / ${goal.goal} ${t('goal.unit')}`} onClick={() => setSheet('goal')}>
              <GoalRing done={goal.done} goal={goal.goal} label={t('goal.label', { done: goal.done, goal: goal.goal })} unit={t('goal.unit')} />
            </button>
            <p className="j-quiet">{goal.goal > 0 && goal.done >= goal.goal ? t('goal.reached') : t('goal.today')}</p>
          </div>
        )}

        <section aria-labelledby="j-passport">
          <h2 className="j-h2" id="j-passport">
            {tj('journey.passport')}
          </h2>
          {book && book.places.length === 0 ? (
            <p className="j-quiet" data-testid="passport-empty">
              {tj('journey.passport.empty')}
            </p>
          ) : (
            <ul className="j-stamps" data-testid="passport">
              {(book?.places ?? []).flatMap((v) => {
                const p = placeOf(v.placeId);
                if (!p) return [];
                const date = dateLabel(v.firstTs, uiLang);
                return [
                  <li key={v.placeId}>
                    <Stamp city={g(p.city)} cityTl={p.city.text} placeTl={p.name.text} date={date} tlLang={tl} label={tj('journey.stamp.label', { city: g(p.city), date })} size={96} />
                    {v.visits > 1 && <span className="j-quiet">{tj('journey.passport.visits', { n: v.visits })}</span>}
                  </li>,
                ];
              })}
            </ul>
          )}
          <p className="j-quiet">{tj('journey.passport.note')}</p>
        </section>

        <section aria-labelledby="j-pages">
          <h2 className="j-h2" id="j-pages">
            {tj('journey.pages')}
          </h2>
          {book && book.pages.length === 0 ? (
            <p className="j-quiet">{tj('journey.pages.empty')}</p>
          ) : (
            <ul className="j-pages" data-testid="journal-pages">
              {(book?.pages ?? []).map((e) => {
                const p = placeOf(e.placeId);
                return (
                  <li key={e.id} className="j-page" data-testid="journal-page">
                    <div>
                      <div className="j-page-head">
                        <b>{p ? g(p.city) : ''}</b>
                        <span className="j-label">{dateLabel(e.ts, uiLang)}</span>
                      </div>
                      {e.line ? (
                        <>
                          <p className="j-line" lang={tl}>
                            {entry.pack.text.typography.display(e.line)}
                          </p>
                          <p className="j-quiet">{tj(lineLabelKey(e.lineFormat))}</p>
                        </>
                      ) : (
                        <p className="j-quiet">{tj('journey.page.noLine')}</p>
                      )}
                      <p className="j-quiet">{tj('journey.page.facts', { min: e.minutes < 1 ? '<1' : Math.round(e.minutes), r: e.recalled, n: e.fresh })}</p>
                      {e.hasVoice && (
                        <div className="j-page-acts">
                          {s.clips.playBytes && (
                            <button type="button" className="linkbtn" data-testid="voice-play" onClick={() => void playVoice(e.id)}>
                              {tj('journey.voice.play')}
                            </button>
                          )}
                          <button type="button" className="linkbtn" data-testid="voice-remove" onClick={() => void removeVoice(e.id)}>
                            {tj('journey.voice.remove')}
                          </button>
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
        {place.factCheck === 'not-rechecked' ? <p className="j-quiet" data-testid="journey-unreviewed">{tj('journey.unreviewed')}</p> : place.review === 'unreviewed' && <p className="j-quiet" data-testid="journey-unreviewed">{tj('journey.unreviewedChecked')}</p>}
        <Suspense fallback={null}>
          <RecapCard profileId={profile.id} profileFor={(x) => langs.find((y) => y.lang === x)?.profile} />
        </Suspense>
        <Suspense fallback={null}>
          <HomeFun />
        </Suspense>
      </div>
      {sheet === 'place' && (
        <Sheet label={t('home.where')} onClose={() => setSheet(undefined)} testId="place-sheet">
          <h2>{t('home.where')}</h2>
          <Pills<(typeof CONTEXTS)[number]> label={t('home.where')} options={CONTEXTS} value={prefs.context} onChange={(context) => save({ context })} render={(c) => t(`home.ctx.${c}`)} />
          {!audio && (
            <>
              <h2>{t('home.sound')}</h2>
              <Pills<(typeof SOUND)[number]> variant="seg" label={t('home.sound')} options={SOUND} value={prefs.sound ?? 'on'} onChange={(sound) => save({ sound })} render={(v) => t(`home.sound.${v}`)} />
            </>
          )}
          <button type="button" className="btn btn-primary btn-wide bottom" onClick={() => setSheet(undefined)}>
            {t('common.done')}
          </button>
        </Sheet>
      )}
      {sheet === 'goal' && goal && (
        <Sheet label={t('goal.title')} onClose={() => setSheet(undefined)} testId="goal-sheet">
          <h2>{t('goal.title')}</h2>
          <p className="muted">{t('goal.help')}</p>
          <Pills
            variant="seg"
            label={t('goal.title')}
            options={GOAL_CHOICES}
            value={goal.chosen ?? goal.goal}
            onChange={(n) => {
              goal.choose(n);
              toast.show(t('toast.goal', { n }));
            }}
            render={(n) => t('home.min', { n })}
          />
          <button type="button" className="btn btn-primary btn-wide bottom" onClick={() => setSheet(undefined)}>
            {t('common.done')}
          </button>
        </Sheet>
      )}
    </main>
  );
}
