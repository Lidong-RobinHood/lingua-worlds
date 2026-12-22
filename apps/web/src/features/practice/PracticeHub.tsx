// ADR-0048 Practice hub (UI_SPEC §2 `#/practice`): plain shelves — Look again (ADR-0064) · Listen · Read · Speak & write · Play — over the
// existing screens. Entries a study pack has no content for are hidden (no empty rooms). Generic: everything comes
// from the packs (story, AI profile, exam) and the existing routes.
import { useEffect, useState, type ReactNode } from 'react';
import { Screen } from '../../ui/components/Screen';
import { Icon, type IconName } from '../../ui/components/Icon';
import { InfoButton } from '../../ui/components/InfoButton';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';
import { useTRevise } from '../revise/useTRevise';
import './practice.css';

/** Owner decision 11 Dec 2026 (declutter): icon + one or two words on the tile; the full name (with the language) stays
 * in the button's accessible name, after the visible word. */
function Tile({ icon, tone, label, full, onClick, testId }: { icon: IconName; tone?: 'accent' | 'ornament' | 'ok'; label: ReactNode; full?: string; onClick(): void; testId?: string }) {
  return (
    <button type="button" className="tile" {...(full ? { 'aria-label': `${String(label)} · ${full}` } : {})} {...(tone ? { 'data-tone': tone } : {})} {...(testId ? { 'data-testid': testId } : {})} onClick={onClick}>
      <span className="tile-ico" aria-hidden="true">
        <Icon name={icon} />
      </span>
      <span>{label}</span>
    </button>
  );
}

export function PracticeHub() {
  const s = useServices();
  const { t } = useI18n();
  const nav = useNav();
  // ADR-0048 addendum 2: the shelves of THE current language only (switch in the top bar)
  const { currentLang, profile } = useProfile();
  const tr = useTRevise();
  // ADR-0096: the Revise entry shows once something is met (an active card); a new learner sees none
  const [met, setMet] = useState(0);
  useEffect(() => {
    let live = true;
    if (profile && currentLang) void s.drill.metCount({ profileId: profile.id, lang: currentLang }).then((n) => live && setMet(n), () => live && setMet(0));
    return () => {
      live = false;
    };
  }, [s, profile?.id, currentLang]);
  const study = s.packs.filter((p) => p.pack.manifest.lang === currentLang).map((p) => p.pack);
  const enc = encodeURIComponent;
  const name = (p: (typeof study)[number]) => p.manifest.displayName.native ?? p.manifest.lang;
  const hasWrite = study.some((p) => (p.ai?.writingTasks?.length ?? 0) + (p.ai?.scenarios?.length ?? 0) > 0);
  const listen = study.flatMap((p) => [
    <Tile key={`ep-${p.manifest.lang}`} icon="headphones" tone="ornament" label={t('tile.episode')} full={t('practice.episode', { lang: name(p) })} onClick={() => nav.go(`/commute?lang=${enc(p.manifest.lang)}&minutes=10&context=walk`)} />,
    ...(p.story ? [<Tile key={`st-${p.manifest.lang}`} icon="play" tone="ornament" label={t('tile.story')} full={t('story.link', { lang: name(p) })} onClick={() => nav.go(`/story/${enc(p.manifest.lang)}`)} />] : []),
  ]);
  // ADR-0064: look again at recent mistakes, and practise or test one level (the Library's levels)
  const again = study.flatMap((p) => [
    <Tile key={`mis-${p.manifest.lang}`} icon="undo" tone="accent" label={t('tile.mistakes')} full={t('practice.mistakes', { lang: name(p) })} testId="practice-mistakes" onClick={() => nav.go(`/mistakes/${enc(p.manifest.lang)}`)} />,
    ...(p.library ? [<Tile key={`lv-${p.manifest.lang}`} icon="stairs" tone="accent" label={t('tile.levels')} full={t('practice.levels', { lang: name(p) })} testId="practice-levels" onClick={() => nav.go(`/levels/${enc(p.manifest.lang)}`)} />] : []),
  ]);
  const shelves: { title: string; tiles: ReactNode[] }[] = [
    { title: t('practice.again'), tiles: again },
    { title: t('practice.listen'), tiles: listen },
    {
      title: t('practice.read'),
      tiles: [
        <Tile key="read" icon="book" label={t('home.readListen')} onClick={() => nav.go('/read')} />,
        <Tile key="inbox" icon="inbox" label={t('tile.inbox')} full={t('home.capture')} onClick={() => nav.go('/capture')} />,
        ...study.filter((p) => p.calendar).map((p) => <Tile key={`cal-${p.manifest.lang}`} icon="calendar" label={t('tile.calendar')} full={t('calendar.link', { lang: name(p) })} onClick={() => nav.go(`/calendar/${enc(p.manifest.lang)}`)} />),
      ],
    },
    { title: t('practice.speakWrite'), tiles: hasWrite ? [<Tile key="write" icon="chat" tone="accent" label={t('tile.write')} full={t('home.writeTalk')} onClick={() => nav.go('/write')} />] : [] },
    {
      title: t('practice.play'),
      tiles: [
        <Tile key="quests" icon="flag" tone="ok" label={t('tile.quests')} full={t('quest.board')} onClick={() => nav.go('/quests')} />,
        ...study.filter((p) => p.quiz).map((p) => <Tile key={`quiz-${p.manifest.lang}`} icon="quiz" tone="ok" label={t('tile.quiz')} full={t('quiz.link', { lang: name(p) })} testId="practice-quiz" onClick={() => nav.go(`/quiz/${enc(p.manifest.lang)}`)} />),
        ...study.map((p) => <Tile key={`exam-${p.manifest.lang}`} icon="trophy" tone="ok" label={t('tile.exam')} full={t('exam.link', { lang: name(p) })} onClick={() => nav.go(`/exam/${enc(p.manifest.lang)}`)} />),
      ],
    },
  ];
  return (
    <Screen
      title={t('practice.title')}
      skin="practice"
      hub
      actions={
        <InfoButton about={t('practice.title')} testId="practice-info">
          <p>{t('practice.lead')}</p>
        </InfoButton>
      }
    >
      {met > 0 && currentLang && (
        <button type="button" className="btn btn-primary btn-wide rv-slab" onClick={() => nav.go(`/revise/${enc(currentLang)}?from=${enc('/practice')}`)} data-testid="practice-revise">
          <strong>{tr('revise.tile')}</strong>
          <small>{tr('revise.slabSub')}</small>
        </button>
      )}
      {shelves
        .filter((sh) => sh.tiles.length > 0)
        .map((sh) => (
          <section key={sh.title} aria-label={sh.title}>
            <h2 className="section-title">{sh.title}</h2>
            <div className="tiles tiles-compact">{sh.tiles}</div>
          </section>
        ))}
    </Screen>
  );
}
