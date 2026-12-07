// UI_SPEC §3.2 / §3.11 / §3.14 on Home (M6): the plateau message (§18: positive, dismissable, ≤ 2 actions), this
// week's optional quests (§22: ≤ 3, no debt, silent expiry), collectibles shown calmly (no pop-ups; calm mode hides
// quests and surprise rewards). No counts of missed things, no loss copy (golden rule 11).
import { useEffect, useMemo, useState } from 'react';
import { PLATEAU, collectibleDesigns, metaphorName } from '@lw/core';
import type { CollectibleRow, PlateauNotice, QuestView } from '@lw/core';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';
import { Icon } from '../../ui/components/Icon';
import { Row, RowGroup } from '../../ui/components/Kit';

export function QuestLine({ v }: { v: QuestView }) {
  const s = useServices();
  const { t } = useI18n();
  const lang = String(v.quest.params['lang']);
  const m = s.packs.find((p) => p.pack.manifest.lang === lang)?.pack.manifest;
  const name = m?.displayName.native ?? lang;
  const g = v.template.goal;
  const goal = g.mode === 'audio' ? t('quest.goal.audio', { n: g.count, lang: name }) : g.minMinutes ? t('quest.goal.long', { n: g.count, min: g.minMinutes, lang: name }) : t('quest.goal.screen', { n: g.count, lang: name });
  return (
    <>
      <strong lang={m?.bcp47}>{v.template.tl}</strong> <span>{goal}</span>{' '}
      <span className="muted small">{v.quest.status === 'done' ? t('quest.done') : t('quest.progress', { p: v.quest.progress, n: g.count })}</span>
    </>
  );
}

export function HomeFun() {
  const s = useServices();
  const { t, lang: uiLang } = useI18n();
  const nav = useNav();
  // ADR-0048 addendum 2: only the current language's plateau note, quests and links are SHOWN (no mixed lists); the
  // engine still sees every study language, so what it offers does not depend on the language in view
  const { profile, langs: allLangs, currentLang } = useProfile();
  const langs = useMemo(() => allLangs.filter((l) => l.lang === currentLang), [allLangs, currentLang]);
  const [loaded, setLoaded] = useState(false);
  const [plateau, setPlateau] = useState<PlateauNotice[]>([]);
  const [quests, setQuests] = useState<QuestView[]>([]);
  const [col, setCol] = useState<{ all: CollectibleRow[]; fresh: CollectibleRow[] } | undefined>();
  const [more, setMore] = useState(false);
  const packs = s.packs.map((p) => p.pack);

  useEffect(() => {
    if (!profile) return;
    let live = true;
    void (async () => {
      const [p, q, k] = await Promise.all([s.fun.plateau({ profileId: profile.id, langs: allLangs, packs }), s.fun.quests({ profileId: profile.id, langs: allLangs, packs }), s.fun.collectibles({ profileId: profile.id, langs: allLangs, packs })]);
      if (!live) return;
      setLoaded(true);
      setPlateau(p.filter((n) => n.lang === currentLang));
      setQuests(q.filter((v) => v.quest.params['lang'] === currentLang));
      setCol(k);
    })();
    return () => {
      live = false;
    };
  }, [s, profile, allLangs, currentLang]); // packs come from services

  if (!profile || !loaded) return null;
  const notice = plateau[0];
  const packOf = (l: string) => s.packs.find((p) => p.pack.manifest.lang === l)?.pack;
  const dismiss = async () => {
    if (!notice) return;
    await s.fun.dismissPlateau({ profileId: profile.id, lang: notice.lang, skill: notice.skill });
    setPlateau((xs) => xs.slice(1));
  };
  const act = async (a: string) => {
    if (!notice) return;
    const l = encodeURIComponent(notice.lang);
    await dismiss();
    if (a === 'stretch-week') await s.fun.startStretchWeek({ profileId: profile.id, lang: notice.lang, days: PLATEAU.stretchDays });
    else if (a === 'new-input') nav.go(`/session/new?lang=${l}&minutes=30&context=home`);
    else if (a === 'error-drill') nav.go('/progress');
    else if (a === 'mode-change') nav.go(`/commute?lang=${l}&minutes=10&context=walk`);
    else if (a === 're-probe') nav.go(`/placement/${l}`);
  };
  const fresh = col?.fresh[0];
  const freshDesign = fresh ? packs.flatMap((p) => collectibleDesigns(p)).find((d) => d.id === fresh.designId) : undefined;
  const metaphors = langs
    .filter((l) => l.enabled && l.role === 'study')
    .flatMap((l) => {
      const p = packOf(l.lang);
      const name = p && metaphorName(p, uiLang);
      if (!p?.fun || !name) return [];
      const n = (col?.all ?? []).filter((r) => r.world === p.fun!.world).length;
      return [`${name}: ${n}`];
    });

  return (
    <div className="stack" data-testid="home-fun">
      {notice && (
        <div className="card stack" data-testid="plateau" role="region" aria-label={t('plateau.title')}>
          <p>
            <strong>{t('plateau.title')}</strong>
          </p>
          <p className="muted small">{t('plateau.body', { lang: packOf(notice.lang)?.manifest.displayName.native ?? notice.lang })}</p>
          <div className="row">
            {notice.actions.slice(0, 2).map((a) => (
              <button key={a} type="button" className="btn" onClick={() => void act(a)}>
                {t(`plateau.action.${a}` as 'plateau.action.stretch-week')}
              </button>
            ))}
            <button type="button" className="linkbtn" onClick={() => void dismiss()}>
              {t('plateau.notNow')}
            </button>
          </div>
        </div>
      )}
      <button type="button" className="list-row card more-toggle" aria-expanded={more} aria-controls="home-more" data-testid="home-more-toggle" onClick={() => setMore(!more)}>
        <span className="row-ico" data-tone="accent" aria-hidden="true">
          <Icon name="sparkle" />
        </span>
        <span className="row-main">
          <span className="row-title">{t('home.more')}</span>
        </span>
        <span aria-hidden="true" className={more ? 'chev open' : 'chev'}>
          <Icon name="chevron" size={20} />
        </span>
      </button>
      {more && (
      <div id="home-more" className="stack screen">
      {fresh && freshDesign && (
        <p className="muted small" data-testid="collectible-new">
          {t('fun.newCollectible')} {freshDesign.symbol && <span aria-hidden="true">{freshDesign.symbol}</span>}{' '}
          <span lang={packs.find((p) => p.fun?.world === fresh.world)?.manifest.bcp47}>{freshDesign.text}</span>
        </p>
      )}
      {quests.length > 0 && (
        <div className="card stack" data-testid="home-quests">
          <p>
            <strong>{t('quest.title')}</strong> <span className="muted small">{t('quest.optional')}</span>
          </p>
          <ul>
            {quests.slice(0, 3).map((v) => (
              <li key={v.quest.id} data-testid="quest" data-status={v.quest.status}>
                <QuestLine v={v} />
              </li>
            ))}
          </ul>
        </div>
      )}
      <RowGroup>
        <Row icon="flag" tone="ok" title={t('quest.board')} onClick={() => nav.go('/quests')} />
        {langs
          .filter((l) => l.enabled && l.role === 'study')
          .map((l) => {
            const p = packOf(l.lang);
            const name = p?.manifest.displayName.native ?? l.lang;
            const enc = encodeURIComponent(l.lang);
            return [
              p?.calendar && <Row key="cal" icon="calendar" title={t('calendar.link', { lang: name })} onClick={() => nav.go(`/calendar/${enc}`)} />,
              <Row key="shelf" icon="sparkle" tone="accent" title={t('shelf.link', { lang: name })} onClick={() => nav.go(`/culture/${enc}`)} />,
              p?.story && <Row key="story" icon="book" tone="ornament" title={t('story.link', { lang: name })} testId="home-story" onClick={() => nav.go(`/story/${enc}`)} />,
              <Row key="exam" icon="trophy" tone="ok" title={t('exam.link', { lang: name })} onClick={() => nav.go(`/exam/${enc}`)} />,
            ];
          })}
        {metaphors.length > 0 && <Row icon="star" tone="accent" title={metaphors.join(' · ')} testId="home-collectibles" onClick={() => nav.go('/progress')} />}
      </RowGroup>
      </div>
      )}
    </div>
  );
}
