// ADR-0048 Practice hub (UI_SPEC §2 `#/practice`): plain shelves — Look again (ADR-0064) · Listen · Read · Speak & write · Play — over the
// existing screens. Entries a study pack has no content for are hidden (no empty rooms). Generic: everything comes
// from the packs (story, AI profile, exam) and the existing routes.
import type { ReactNode } from 'react';
import { Screen } from '../../ui/components/Screen';
import { Icon, type IconName } from '../../ui/components/Icon';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';

function Tile({ icon, tone, label, onClick, testId }: { icon: IconName; tone?: 'accent' | 'ornament' | 'ok'; label: ReactNode; onClick(): void; testId?: string }) {
  return (
    <button type="button" className="tile" {...(tone ? { 'data-tone': tone } : {})} {...(testId ? { 'data-testid': testId } : {})} onClick={onClick}>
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
  const { currentLang } = useProfile();
  const study = s.packs.filter((p) => p.pack.manifest.lang === currentLang).map((p) => p.pack);
  const enc = encodeURIComponent;
  const name = (p: (typeof study)[number]) => p.manifest.displayName.native ?? p.manifest.lang;
  const hasWrite = study.some((p) => (p.ai?.writingTasks?.length ?? 0) + (p.ai?.scenarios?.length ?? 0) > 0);
  const listen = study.flatMap((p) => [
    <Tile key={`ep-${p.manifest.lang}`} icon="ear" tone="ornament" label={t('practice.episode', { lang: name(p) })} onClick={() => nav.go(`/commute?lang=${enc(p.manifest.lang)}&minutes=10&context=walk`)} />,
    ...(p.story ? [<Tile key={`st-${p.manifest.lang}`} icon="book" tone="ornament" label={t('story.link', { lang: name(p) })} onClick={() => nav.go(`/story/${enc(p.manifest.lang)}`)} />] : []),
  ]);
  // ADR-0064: look again at recent mistakes, and practise or test one level (the Library's levels)
  const again = study.flatMap((p) => [
    <Tile key={`mis-${p.manifest.lang}`} icon="sparkle" tone="accent" label={t('practice.mistakes', { lang: name(p) })} testId="practice-mistakes" onClick={() => nav.go(`/mistakes/${enc(p.manifest.lang)}`)} />,
    ...(p.library ? [<Tile key={`lv-${p.manifest.lang}`} icon="trophy" tone="accent" label={t('practice.levels', { lang: name(p) })} testId="practice-levels" onClick={() => nav.go(`/levels/${enc(p.manifest.lang)}`)} />] : []),
  ]);
  const shelves: { title: string; tiles: ReactNode[] }[] = [
    { title: t('practice.again'), tiles: again },
    { title: t('practice.listen'), tiles: listen },
    {
      title: t('practice.read'),
      tiles: [
        <Tile key="read" icon="book" label={t('home.readListen')} onClick={() => nav.go('/read')} />,
        <Tile key="inbox" icon="inbox" label={t('home.capture')} onClick={() => nav.go('/capture')} />,
        ...study.filter((p) => p.calendar).map((p) => <Tile key={`cal-${p.manifest.lang}`} icon="calendar" label={t('calendar.link', { lang: name(p) })} onClick={() => nav.go(`/calendar/${enc(p.manifest.lang)}`)} />),
      ],
    },
    { title: t('practice.speakWrite'), tiles: hasWrite ? [<Tile key="write" icon="pen" tone="accent" label={t('home.writeTalk')} onClick={() => nav.go('/write')} />] : [] },
    {
      title: t('practice.play'),
      tiles: [
        <Tile key="quests" icon="flag" tone="ok" label={t('quest.board')} onClick={() => nav.go('/quests')} />,
        ...study.filter((p) => p.quiz).map((p) => <Tile key={`quiz-${p.manifest.lang}`} icon="pen" tone="ok" label={t('quiz.link', { lang: name(p) })} testId="practice-quiz" onClick={() => nav.go(`/quiz/${enc(p.manifest.lang)}`)} />),
        ...study.map((p) => <Tile key={`exam-${p.manifest.lang}`} icon="trophy" tone="ok" label={t('exam.link', { lang: name(p) })} onClick={() => nav.go(`/exam/${enc(p.manifest.lang)}`)} />),
      ],
    },
  ];
  return (
    <Screen title={t('practice.title')} skin="practice" hub lead={<p>{t('practice.lead')}</p>}>
      {shelves
        .filter((sh) => sh.tiles.length > 0)
        .map((sh) => (
          <section key={sh.title} aria-label={sh.title}>
            <h2 className="section-title">{sh.title}</h2>
            <div className="tiles">{sh.tiles}</div>
          </section>
        ))}
    </Screen>
  );
}
