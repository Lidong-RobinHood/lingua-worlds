// ADR-0101 Practice tab (UI_SPEC §2 `#/practice`, poster look, owner 22 Dec 2026): the tab opens on the first Revise card,
// ready to answer (ADR-0096: the same round, answers and rules, drawn inside the tab). Under the deck two buttons, "Call
// <guide>" and "Listen", and one row "More" that unfolds every other way to practise (nothing was removed: each old tile
// is a row of the list, two taps from the tab). Everything a pack has no content for stays hidden (no empty rooms).
import { useEffect, useState, type ReactNode } from 'react';
import { AUDIO_CONTEXTS, type HomePrefs } from '../journey/board';
import { Screen } from '../../ui/components/Screen';
import { InfoButton } from '../../ui/components/InfoButton';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';
import { LevelPill } from '../revise/LevelPill';
import { usePackLevels, useReviseLevel } from '../revise/levels';
import { Revise } from '../revise/Revise';
import { useTRevise } from '../revise/useTRevise';
import { useTShelf } from '../shelf/useTShelf';
import '../../ui/worlds/poster.css';
import './practice.css';

/** Where "Call <guide>" goes until the call screen exists: the built-in partner's talk list (ADR-0093). One constant. */
export const CALL_ROUTE = '/partner';

const enc = encodeURIComponent;

/** The visible name is short; the full name (with the language) stays the button's accessible name, after the visible word. */
function Row({ label, full, onClick, testId }: { label: string; full?: string; onClick(): void; testId?: string }) {
  return (
    <button type="button" className="poster-row" {...(full ? { "aria-label": full.toLowerCase().includes(label.toLowerCase()) ? full : `${label} · ${full}` } : {})} onClick={onClick} {...(testId ? { 'data-testid': testId } : {})}>
      {label}
      <span aria-hidden="true">›</span>
    </button>
  );
}

export function PracticeHub() {
  const s = useServices();
  const { t, lang: uiLang } = useI18n();
  const ts = useTShelf();
  const tr = useTRevise();
  const nav = useNav();
  const { currentLang } = useProfile();
  const [open, setOpen] = useState(false);
  const [guide, setGuide] = useState<string>();
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const { profile } = useProfile();
  const entry = s.packs.find((p) => p.pack.manifest.lang === currentLang);
  const pack = entry?.pack;
  // the guide's name comes from the pack's journey data (loaded once the tab is up; the button reads "Call your guide" until then)
  useEffect(() => {
    let live = true;
    setGuide(undefined);
    void pack?.journey?.load().then((j) => live && setGuide(j.guide.name.gloss[uiLang] ?? j.guide.name.text), () => undefined);
    return () => {
      live = false;
    };
  }, [pack, uiLang]);
  const lang = pack?.manifest.lang;
  // ADR-0108: the level of the deck, remembered per language; an unknown one (a changed pack) means all levels
  const levels = usePackLevels(entry);
  const [stored, setLevel] = useReviseLevel(s, profile?.id, lang);
  const level = levels?.some((l) => l.label === stored) ? stored! : null;
  const ready = levels !== undefined && stored !== undefined;
  const name = pack?.manifest.displayName.native ?? lang ?? '';
  const hasWrite = (pack?.ai?.writingTasks?.length ?? 0) + (pack?.ai?.scenarios?.length ?? 0) > 0;
  const go = (path: string) => () => nav.go(path);
  // "Listen" opens the player on the learner's own choice (the audio place and episode length of the start, setting `home`);
  // without one the player's own defaults apply (no preset passed)
  const listen = async (l: string) => {
    let q = '';
    try {
      const p = profile ? await s.repos.core.getSetting<HomePrefs>(profile.id, 'home') : undefined;
      if (p?.context && AUDIO_CONTEXTS.includes(p.context)) q += `&context=${enc(p.context)}`;
      if (p?.episode) q += `&minutes=${p.episode}`;
    } catch {
      q = '';
    }
    nav.go(`/commute?lang=${enc(l)}${q}`);
  };
  const groups: { id: string; title: string; rows: ReactNode[] }[] = lang
    ? [
        {
          id: 'read',
          title: ts('shelf.g.read'),
          rows: [
            <Row key="read" label={t('home.readListen')} onClick={go('/read')} />,
            ...(pack?.story ? [<Row key="story" label={t('tile.story')} full={t('story.link', { lang: name })} onClick={go(`/story/${enc(lang)}`)} />] : []),
            <Row key="inbox" label={t('tile.inbox')} full={t('home.capture')} onClick={go('/capture')} />,
            <Row key="culture" label={ts('shelf.culture')} onClick={go(`/culture/${enc(lang)}`)} />,
            ...(pack?.calendar ? [<Row key="cal" label={t('tile.calendar')} full={t('calendar.link', { lang: name })} onClick={go(`/calendar/${enc(lang)}`)} />] : []),
          ],
        },
        {
          id: 'speak',
          title: ts('shelf.g.speak'),
          rows: [<Row key="talks" label={ts('shelf.talks')} onClick={go(CALL_ROUTE)} />, <Row key="how" label={ts('shelf.how')} onClick={go('/phrase')} />, ...(hasWrite ? [<Row key="write" label={t('tile.write')} full={t('home.writeTalk')} onClick={go('/write')} />] : [])],
        },
        {
          id: 'again',
          title: ts('shelf.g.again'),
          rows: [
            <Row key="mis" label={t('tile.mistakes')} full={t('practice.mistakes', { lang: name })} testId="practice-mistakes" onClick={go(`/mistakes/${enc(lang)}`)} />,
            ...(pack?.library ? [<Row key="lv" label={t('tile.levels')} full={t('practice.levels', { lang: name })} testId="practice-levels" onClick={go(`/levels/${enc(lang)}`)} />] : []),
            ...(pack?.quiz ? [<Row key="quiz" label={t('tile.quiz')} full={t('quiz.link', { lang: name })} testId="practice-quiz" onClick={go(`/quiz/${enc(lang)}`)} />] : []),
            ...(pack?.scriptCourse ? [<Row key="script" label={ts('shelf.script')} testId="practice-script" onClick={go(`/script/${enc(lang)}`)} />] : []),
            <Row key="exam" label={t('tile.exam')} full={t('exam.link', { lang: name })} onClick={go(`/exam/${enc(lang)}`)} />,
          ],
        },
        { id: 'play', title: ts('shelf.g.play'), rows: [<Row key="quests" label={t('tile.quests')} onClick={go('/quests')} />] },
      ]
    : [];
  return (
    <Screen
      title={tr('revise.title')}
      skin="practice"
      hub
      aside={<div ref={setSlot} className="rv-slot" />}
      actions={
        <>
          {lang && levels && ready && <LevelPill lang={lang} levels={levels} value={level} onPick={setLevel} />}
          <InfoButton about={t('practice.title')} testId="practice-info">
            <p>{t('practice.lead')}</p>
            {levels && <p>{tr('revise.levelInfo')}</p>}
          </InfoButton>
        </>
      }
    >
      <div className="poster-page pr-page">
        {lang &&
          (ready ? (
            <Revise key={`${lang}:${level ?? ''}`} lang={lang} embedded dotsSlot={slot} {...(level ? { level } : {})} onLevel={setLevel} />
          ) : (
            <div className="rv rv-embed rv-wait poster-card" aria-hidden="true" />
          ))}
        <div className="pr-pair">
          <button type="button" className="btn pr-btn" data-testid="practice-call" onClick={go(CALL_ROUTE)}>
            {guide ? ts('shelf.call', { name: guide }) : ts('shelf.callGuide')}
          </button>
          {lang && (
            <button type="button" className="btn pr-btn" data-testid="practice-listen" onClick={() => void listen(lang)}>
              {ts('shelf.listen')}
            </button>
          )}
        </div>
        <button type="button" className="poster-row pr-more" aria-expanded={open} aria-controls="practice-more-list" data-testid="practice-more" onClick={() => setOpen((o) => !o)}>
          {ts('shelf.more')}
          <span>{ts('shelf.moreSub')}</span>
        </button>
        {open && (
          <div id="practice-more-list" className="pr-list" data-testid="practice-more-list">
            {groups.map((g) => (
              <section key={g.id} aria-label={g.title}>
                <h2 className="pr-h">{g.title}</h2>
                {g.rows}
              </section>
            ))}
          </div>
        )}
      </div>
    </Screen>
  );
}
