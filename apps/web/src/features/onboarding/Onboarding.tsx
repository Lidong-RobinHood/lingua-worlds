// UI_SPEC §3.1 first run as a "ticket booking" (ADR-0086, owner decision 18 Dec 2026: 3 taps to the first lesson, in
// the night-train / day-train look of design A). Welcome (the train arriving, the app name, one gold Board) →
// tap 1: where to (only the destination cards; ADR-0089 moved "Just try it" to My languages, ADR-0029) → tap 2: how much
// you know (New to it / I know a bit / I know a lot; "a lot" opens the pack's level labels and "Not sure — check my
// level", ALGORITHMS §6.4a / §6.5) → tap 3: the ticket and Board, which starts the first lesson right away (a normal
// engine session, immersion floor intact) or "Skip for now". The app language follows the device (the globe on Welcome
// changes it); languages you know, AI helpers, keeping data and the daily goal live in Settings. Explanations sit behind
// ⓘ. Nothing here knows a language: names, levels and cities come from the pack manifests and journey data.
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { newProfile, uuidv7 } from '@lw/core';
import type { KnownLanguage, PackJourney, PackRole } from '@lw/core';
import { Sheet } from '../../ui/components/Screen';
import { Icon, type IconName } from '../../ui/components/Icon';
import { InfoButton } from '../../ui/components/InfoButton';
import { TrainArt } from '../../ui/components/journey/TrainArt';
import { glossOf } from '../../ui/components/journey/vars';
import '../../ui/components/journey/rail.css';
import { languageName, useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices, type PackEntry } from '../../state/services';
import { RestoreBackup } from '../settings/RestoreBackup';
import { WHATS_NEW_SEEN, seenAtCreation } from '../home/whatsNew';
import { LevelCoverageNote } from './LevelNote';
import './start.css';

const STEPS = ['learn', 'level', 'more', 'ticket'] as const;
type Step = 'welcome' | (typeof STEPS)[number];
const BEGINNER = '__beginner';
const NOT_SURE = '__not_sure';
/** The first lesson's length (ADR-0048: a short first win; unchanged by ADR-0086). */
const FIRST_MINUTES = 2;

interface Choice {
  lang: string;
  role: PackRole;
  /** BEGINNER, NOT_SURE or one of the pack's level labels; '' while not chosen */
  level: string;
}

/** The tap number shown in the top bar (the sub-list of "I know a lot" is still tap 2). */
const tapOf = (s: Step) => (s === 'learn' ? 1 : s === 'level' || s === 'more' ? 2 : 3);

const levelLabel = (l: { label: string; cefrApprox: string }) => (l.label === l.cefrApprox ? l.label : `${l.label} (≈ ${l.cefrApprox})`);

/** One booking page: back, "Step i of 3" as three pips, a title and the body. */
function Page({ step, back, title, children, foot }: { step: Step; back(): void; title: string; children: ReactNode; foot?: ReactNode }) {
  const { t } = useI18n();
  const i = tapOf(step);
  return (
    <main className="onb onb-a screen" key={step} data-testid={`start-${step}`}>
      <div className="onb-top">
        <button type="button" className="backbtn" onClick={back}>
          <Icon name="back" /> {t('common.back')}
        </button>
        <div className="onb-pips" role="progressbar" aria-label={t('onb.progress', { i, n: 3 })} aria-valuemin={1} aria-valuemax={3} aria-valuenow={i}>
          {[1, 2, 3].map((n) => (
            <span key={n} className="onb-pip" data-on={n <= i ? '' : undefined} />
          ))}
        </div>
      </div>
      <div className="onb-body stack">
        <h1 className="onb-h1">{title}</h1>
        {children}
      </div>
      {foot && <div className="footer-cta stack">{foot}</div>}
    </main>
  );
}

/** The welcome picture: a little scene with the rail; the night train rolls in (static under reduced motion). */
function ArrivingTrain() {
  const sleepers = Array.from({ length: 19 }, (_, i) => i * 20 - 4);
  return (
    <svg className="onb-arrive" viewBox="0 0 360 150" aria-hidden="true" focusable="false">
      <g className="onb-sky">
        <circle className="onb-sun" cx="292" cy="34" r="16" />
        <circle className="onb-moon" cx="292" cy="34" r="13" />
        <circle className="onb-moon-cut" cx="299" cy="29" r="11" />
        {[
          [40, 22],
          [96, 44],
          [150, 16],
          [214, 36],
          [250, 12],
          [330, 58],
        ].map(([x, y]) => (
          <circle key={`${x}`} className="onb-star" cx={x} cy={y} r="1.6" />
        ))}
      </g>
      <path className="onb-hill2" d="M0 104 C60 70 110 78 160 96 S260 70 360 92 V150 H0z" />
      <path className="onb-hill" d="M0 118 C70 96 130 104 200 114 S300 100 360 110 V150 H0z" />
      <g className="onb-track">
        {sleepers.map((x) => (
          <rect key={x} className="onb-sleeper" x={x} y="121" width="8" height="12" rx="1" />
        ))}
        <rect className="onb-railbar" x="0" y="122" width="360" height="2.6" />
        <rect className="onb-railbar" x="0" y="129.4" width="360" height="2.6" />
      </g>
      <g className="onb-train">
        <g transform="translate(196 116) scale(2.1)">
          <TrainArt />
        </g>
      </g>
    </svg>
  );
}

export function Onboarding({ step, modeToggle }: { step: string | undefined; /** ADR-0086: the Day/Night switch goes in the top-right corner of Welcome */ modeToggle?: ReactNode }) {
  const s = useServices();
  const { t, lang: uiLang, setLang } = useI18n();
  const nav = useNav();
  const profile = useProfile();
  const has = !!profile.profile;
  const [choice, setChoice] = useState<Choice | undefined>();
  const [busy, setBusy] = useState(false);
  const [langSheet, setLangSheet] = useState(false);
  const [journeys, setJourneys] = useState<Record<string, PackJourney>>({});
  /** ADR-0088: the script course's name ("ひらがな · カタカナ") for a "New to it" ticket of a pack that has one */
  const [scriptName, setScriptName] = useState<string | undefined>();
  // the old first-run steps (goal, your languages, keep data, app language, AI) now live in Settings: an old address
  // with a profile goes home
  useEffect(() => {
    if (has && !busy) nav.go('/', { replace: true });
  }, [has, busy, nav]);
  // each pack's first trip city and train colours for its ticket card (journey data, loaded lazily)
  useEffect(() => {
    let live = true;
    void Promise.all(s.packs.map((p) => (p.pack.journey ? p.pack.journey.load().then((j) => [p.pack.manifest.lang, j] as const, () => undefined) : undefined))).then((all) => {
      if (live) setJourneys(Object.fromEntries(all.filter((x): x is readonly [string, PackJourney] => !!x)));
    });
    return () => {
      live = false;
    };
  }, [s]);

  const wanted: Step = (STEPS as readonly string[]).includes(step ?? '') ? (step as Step) : 'welcome';
  // the choice lives in memory: a reload in the middle starts the booking again at tap 1
  const cur: Step = wanted === 'welcome' || wanted === 'learn' || choice ? wanted : 'learn';
  const go = (st: Step) => nav.go(st === 'welcome' ? '/welcome' : `/onboarding/${st}`);
  const entry: PackEntry | undefined = choice ? s.packs.find((p) => p.pack.manifest.lang === choice.lang) : undefined;
  const m = entry?.pack.manifest;

  /** Creates the profile with safe defaults (repertoire = the app language, native), then where Board leads. */
  async function create(then: 'lesson' | 'placement' | 'home' | 'script') {
    if (!choice || !m) return;
    setBusy(true);
    const now = s.clock.now().getTime();
    const id = uuidv7(s.clock, s.rng);
    const rep: KnownLanguage[] = [{ lang: uiLang, level: 'native', source: 'self', acquisition: 'native' }];
    const level = choice.role === 'study' && choice.level && choice.level !== BEGINNER && choice.level !== NOT_SURE ? choice.level : undefined;
    const { profile: row, langs } = newProfile({ id, now, uiLang, repertoire: rep, packs: [{ manifest: m, role: choice.role, ...(level ? { selfRatedLevel: level } : {}) }] });
    await s.repos.core.putProfile(row);
    for (const l of langs) await s.repos.core.putProfileLang(l);
    // ADR-0089: a new learner has seen the newest "What's new" (it is for people who used an older version)
    const seen = seenAtCreation();
    if (seen) await s.repos.core.putSetting({ profileId: id, key: WHATS_NEW_SEEN, value: seen, updatedAt: now });
    await s.repos.core.setMeta('activeProfileId', id);
    if (!(await s.repos.core.getMeta('firstRunAt'))) await s.repos.core.setMeta('firstRunAt', now);
    await profile.reload();
    const first = langs.find((l) => l.role === 'study');
    const lang = encodeURIComponent(choice.lang);
    if (then === 'lesson' && first) nav.go(`/session/new?lang=${lang}&minutes=${FIRST_MINUTES}&context=home&first=1`, { replace: true });
    else if (then === 'placement' && first) nav.go(`/placement/${lang}`, { replace: true });
    else if (then === 'script' && first) nav.go(`/script/${lang}`, { replace: true });
    else nav.go('/', { replace: true });
  }

  // ADR-0088: a true beginner of a pack with its own script is offered the script course before the first lesson
  const scriptCourse = choice?.role === 'study' && choice.level === BEGINNER ? s.packs.find((p) => p.pack.manifest.lang === choice.lang)?.pack.scriptCourse : undefined;
  useEffect(() => {
    let live = true;
    setScriptName(undefined);
    void scriptCourse?.load().then(
      (c) => live && setScriptName(c.scripts.map((x) => x.name[uiLang] ?? Object.values(x.name)[0] ?? '').filter(Boolean).join(' · ')),
      () => undefined,
    );
    return () => {
      live = false;
    };
  }, [scriptCourse, uiLang]);

  if (has) return null;

  if (cur === 'welcome') {
    const appName = t('app.name');
    return (
      <main className="onb onb-a onb-welcome screen" data-testid="start-welcome">
        <div className="onb-corner">
          <button type="button" className="iconbtn onb-globe" aria-label={`${t('onb.uiLang.title')}: ${languageName(uiLang, uiLang)}`} aria-haspopup="dialog" data-testid="start-globe" onClick={() => setLangSheet(true)}>
            <Icon name="globe" />
          </button>
          {/* ADR-0086: the Day/Night toggle's place (top right) */}
          <div className="onb-mode-slot" data-testid="mode-slot">
            {modeToggle}
          </div>
        </div>
        <div className="onb-body onb-hero-a">
          <ArrivingTrain />
          <h1 className="onb-name">{appName}</h1>
          <p className="onb-tagline">{t('start.tagline')}</p>
          <div className="onb-private">
            <Icon name="shield" size={18} />
            <span>{t('start.private')}</span>
            <InfoButton about={t('start.private')} testId="start-private">
              <p>{t('welcome.body')}</p>
              <p className="muted small">{t('welcome.install')}</p>
            </InfoButton>
          </div>
        </div>
        <div className="footer-cta stack">
          <button type="button" className="j-cta onb-gold" data-testid="start-board" onClick={() => go('learn')}>
            <span className="j-go-label">
              <Icon name="train" size={24} />
              {t('start.board')}
            </span>
            <small>{t('start.boardSub')}</small>
          </button>
          <RestoreBackup
            asLink
            onDone={async () => {
              await profile.reload();
              nav.go('/', { replace: true });
            }}
          />
        </div>
        {langSheet && (
          <Sheet label={t('onb.uiLang.title')} onClose={() => setLangSheet(false)} testId="start-lang-sheet">
            <h2 style={{ marginTop: 0 }}>{t('onb.uiLang.title')}</h2>
            <div className="choice-list" role="radiogroup" aria-label={t('onb.uiLang.title')}>
              {s.uiLangs.map((l) => (
                <button
                  key={l}
                  type="button"
                  role="radio"
                  className="choice"
                  aria-checked={uiLang === l}
                  lang={l}
                  onClick={() => {
                    setLang(l);
                    setLangSheet(false);
                  }}
                >
                  <span className="choice-main choice-title">{languageName(l, l)}</span>
                  <span className="choice-check" aria-hidden="true">
                    {uiLang === l && <Icon name="check" size={18} />}
                  </span>
                </button>
              ))}
            </div>
            <p className="muted small">{t('start.uiLangLater')}</p>
          </Sheet>
        )}
      </main>
    );
  }

  if (cur === 'learn')
    return (
      <Page step="learn" back={() => go('welcome')} title={t('start.where')}>
        <div className="onb-dests">
          {s.packs.map(({ pack }) => {
            const pm = pack.manifest;
            const j = journeys[pm.lang];
            const city = j?.places[0]?.city;
            // ADR-0089 (Fable item 25): the reader's name of the city small beside the target-language one (京都 · Kyoto)
            const cityGloss = city ? glossOf(city, [uiLang]) : '';
            const vars = j ? ({ '--pk-d': j.palettes.day.primary, '--pk-n': j.palettes.night.primary, '--pk-lit': j.scenePalettes.night.glass } as CSSProperties) : undefined;
            return (
              <button
                key={pm.id}
                type="button"
                className="onb-dest"
                style={vars}
                data-testid={`pack-${pm.id}`}
                onClick={() => {
                  setChoice({ lang: pm.lang, role: 'study', level: '' });
                  go('level');
                }}
              >
                <span className="onb-dest-main">
                  <span className="onb-dest-tl" lang={pm.bcp47}>
                    {pm.displayName.native}
                  </span>
                  <span className="onb-dest-ui">
                    {languageName(pm.lang, uiLang)} {pm.tier === 'pilot' && <span className="badge">{t('common.pilot')}</span>}
                  </span>
                  {city && (
                    <span className="onb-dest-city">
                      <span className="sr-only">{t('start.firstStop')}: </span>
                      <Icon name="pin" size={16} />
                      <span lang={pm.bcp47}>{city.text}</span>
                      {cityGloss && cityGloss !== city.text && <span className="onb-dest-gloss">{cityGloss}</span>}
                    </span>
                  )}
                </span>
                <svg className="onb-dest-train" viewBox="-34 -14 72 28" aria-hidden="true" focusable="false">
                  <TrainArt />
                </svg>
                <Icon name="chevron" />
              </button>
            );
          })}
        </div>
      </Page>
    );

  if (!choice || !m) return null;
  const tl = m.displayName.native ?? m.id;
  const pick = (level: string) => {
    setChoice({ ...choice, level });
    go('ticket');
  };

  if (cur === 'level') {
    const first = m.levels[0];
    const last = m.levels[m.levels.length - 1];
    const cards: { id: 'new' | 'bit' | 'lot'; icon: IconName; sub?: string; onClick(): void }[] = [
      { id: 'new', icon: 'sparkle', onClick: () => pick(BEGINNER) },
      // "a bit" = the pack's first level label (its seed, ALGORITHMS §6.5); "a lot" = the full list and the level check
      ...(first ? [{ id: 'bit' as const, icon: 'stairs' as const, sub: `≈ ${first.label}`, onClick: () => pick(first.label) }] : []),
      { id: 'lot', icon: 'star', ...(m.levels.length > 1 && last && m.levels[1] ? { sub: `${m.levels[1].label} – ${last.label}` } : {}), onClick: () => go('more') },
    ];
    return (
      <Page step="level" back={() => go('learn')} title={t('start.level.title')}>
        <p className="onb-for" lang={m.bcp47}>
          {tl}
        </p>
        <div className="onb-levels">
          {cards.map((c) => (
            <button key={c.id} type="button" className="onb-level" data-testid={`start-level-${c.id}`} onClick={c.onClick}>
              <span className="onb-level-ico" aria-hidden="true">
                <Icon name={c.icon} size={28} />
              </span>
              <span className="onb-level-main">
                <span className="onb-level-title">{t(`start.level.${c.id}` as 'start.level.new')}</span>
                {c.sub && <span className="onb-level-sub">{c.sub}</span>}
              </span>
              <Icon name="chevron" />
            </button>
          ))}
        </div>
      </Page>
    );
  }

  if (cur === 'more')
    return (
      <Page step="more" back={() => go('level')} title={t('start.more.title')}>
        <p className="onb-for" lang={m.bcp47}>
          {tl}
        </p>
        <div className="onb-more" role="group" aria-label={t('onb.packs.level')} data-testid={`level-${m.id}`}>
          {m.levels.map((l) => (
            <button key={l.label} type="button" className="onb-chip" onClick={() => pick(l.label)}>
              {levelLabel(l)}
            </button>
          ))}
        </div>
        <button type="button" className="onb-check" data-testid="start-check" onClick={() => pick(NOT_SURE)}>
          <Icon name="unsure" />
          <span>{t('start.more.check')}</span>
        </button>
      </Page>
    );

  // the ticket
  const j = journeys[m.lang];
  const isTrial = choice.role === 'trial';
  const check = !isTrial && choice.level === NOT_SURE;
  const levelText = isTrial ? t('onb.packs.trial') : choice.level === BEGINNER ? t('start.level.new') : check ? t('start.ticket.check') : levelLabel(m.levels.find((l) => l.label === choice.level) ?? { label: choice.level, cefrApprox: choice.level });
  const from = j?.rail.origin.city;
  const gl = (x: { text: string; gloss: Record<string, string> }) => glossOf(x, [uiLang]);
  const to = j?.places[0]?.city;
  const sub = isTrial ? t('start.ticket.goTrial') : check ? t('start.ticket.goCheck') : t('start.ticket.go', { n: FIRST_MINUTES });
  return (
    <Page
      step="ticket"
      back={() => go(isTrial ? 'learn' : choice.level === BEGINNER || choice.level === m.levels[0]?.label ? 'level' : 'more')}
      title={t('start.ticket.title')}
      foot={
        <>
          <button type="button" className="j-cta onb-gold" data-testid="start-go" disabled={busy} onClick={() => void create(isTrial ? 'home' : check ? 'placement' : 'lesson')}>
            <span className="j-go-label">
              <Icon name="play" size={22} />
              {t('start.board')}
            </span>
            <small>{sub}</small>
          </button>
          {scriptName && (
            <button type="button" className="btn onb-script-first" disabled={busy} data-testid="start-script" onClick={() => void create('script')}>
              <Icon name="book" size={20} />
              {t('script.offer.title', { name: scriptName })}
            </button>
          )}
          {!isTrial && (
            <button type="button" className="linkbtn" disabled={busy} data-testid="start-skip" onClick={() => void create('home')}>
              {t('onb.skipLesson')}
            </button>
          )}
        </>
      }
    >
      <section className="j-ticket onb-ticket" aria-label={t('start.ticket.title')} data-testid="start-ticket-card" style={j ? ({ '--pk-d': j.palettes.day.primary, '--pk-n': j.palettes.night.primary, '--pk-lit': j.scenePalettes.night.glass } as CSSProperties) : undefined}>
        <div className="j-ticket-main">
          <p className="onb-ticket-tl" lang={m.bcp47}>
            {tl}
          </p>
          {from && to && (
            <div className="onb-ticket-route">
              <span lang={m.bcp47}>
                {from.text}
                {gl(from) !== from.text && <small className="onb-ticket-gloss">{gl(from)}</small>}
              </span>
              <span className="onb-ticket-line" aria-hidden="true">
                <svg viewBox="-34 -14 72 28" focusable="false">
                  <TrainArt />
                </svg>
              </span>
              <b lang={m.bcp47}>
                {to.text}
                {gl(to) !== to.text && <small className="onb-ticket-gloss">{gl(to)}</small>}
              </b>
              <span className="sr-only">{t('start.firstStop')}</span>
            </div>
          )}
        </div>
        <div className="j-ticket-stub">
          <dl className="onb-ticket-facts">
            <div>
              <dt>
                <Icon name="stairs" size={18} />
                <span className="sr-only">{t('start.ticket.level')}</span>
              </dt>
              <dd data-testid="start-ticket-level">{levelText}</dd>
            </div>
            {!isTrial && (
              <div>
                <dt>
                  <Icon name="clock" size={18} />
                  <span className="sr-only">{t('start.ticket.time')}</span>
                </dt>
                <dd>{check ? t('start.ticket.checkTime') : t('home.min', { n: FIRST_MINUTES })}</dd>
              </div>
            )}
          </dl>
        </div>
      </section>
      {!isTrial && choice.level && <LevelCoverageNote entry={entry} chosen={choice.level === BEGINNER || choice.level === NOT_SURE ? undefined : choice.level} />}
    </Page>
  );
}
