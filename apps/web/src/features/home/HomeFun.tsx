// UI_SPEC §3.2 / §3.11 / §3.14 on Home (M6): the plateau message (§18: positive, dismissable, ≤ 2 actions), this
// week's optional quests (§22: ≤ 3, no debt, silent expiry), collectibles shown calmly (no pop-ups; calm mode hides
// quests and surprise rewards). No counts of missed things, no loss copy (golden rule 11).
import { useEffect, useState } from 'react';
import { PLATEAU, collectibleDesigns, metaphorName } from '@lw/core';
import type { CollectibleRow, PlateauNotice, QuestView } from '@lw/core';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';
import { Icon } from '../../ui/components/Icon';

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
  const { profile, langs } = useProfile();
  const [calm, setCalm] = useState<boolean | undefined>();
  const [plateau, setPlateau] = useState<PlateauNotice[]>([]);
  const [quests, setQuests] = useState<QuestView[]>([]);
  const [col, setCol] = useState<{ all: CollectibleRow[]; fresh: CollectibleRow[] } | undefined>();
  const [more, setMore] = useState(false);
  const packs = s.packs.map((p) => p.pack);

  useEffect(() => {
    if (!profile) return;
    let live = true;
    void (async () => {
      const c = (await s.repos.core.getSetting<boolean>(profile.id, 'calm')) ?? false;
      const [p, q, k] = await Promise.all([s.fun.plateau({ profileId: profile.id, langs, packs }), s.fun.quests({ profileId: profile.id, langs, packs }), s.fun.collectibles({ profileId: profile.id, langs, packs })]);
      if (!live) return;
      setCalm(c);
      setPlateau(p);
      setQuests(q);
      setCol(k);
    })();
    return () => {
      live = false;
    };
  }, [s, profile, langs]); // packs come from services

  if (!profile || calm === undefined) return null;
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
      <button type="button" className="list-row card" aria-expanded={more} aria-controls="home-more" data-testid="home-more-toggle" onClick={() => setMore(!more)}>
        <Icon name="sparkle" />
        <span className="grow">{t('home.more')}</span>
        <span aria-hidden="true" className={more ? 'chev open' : 'chev'}>
          <Icon name="chevron" />
        </span>
      </button>
      {more && (
      <div id="home-more" className="stack screen">
      {!calm && fresh && freshDesign && (
        <p className="muted small" data-testid="collectible-new">
          {t('fun.newCollectible')} {freshDesign.symbol && <span aria-hidden="true">{freshDesign.symbol}</span>}{' '}
          <span lang={packs.find((p) => p.fun?.world === fresh.world)?.manifest.bcp47}>{freshDesign.text}</span>
        </p>
      )}
      {!calm && quests.length > 0 && (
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
      <div className="card flush">
        {!calm && (
          <button type="button" className="list-row" onClick={() => nav.go('/quests')}>
            {t('quest.board')}
          </button>
        )}
        {calm && (
          <button type="button" className="list-row" onClick={() => nav.go('/quests')}>
            {t('fun.calmOn')}
          </button>
        )}
        {langs
          .filter((l) => l.enabled && l.role === 'study' && packOf(l.lang)?.calendar)
          .map((l) => (
            <button key={`cal-${l.lang}`} type="button" className="list-row" onClick={() => nav.go(`/calendar/${encodeURIComponent(l.lang)}`)}>
              {t('calendar.link', { lang: packOf(l.lang)?.manifest.displayName.native ?? l.lang })}
            </button>
          ))}
        {langs
          .filter((l) => l.enabled && l.role === 'study')
          .map((l) => (
            <button key={`shelf-${l.lang}`} type="button" className="list-row" onClick={() => nav.go(`/culture/${encodeURIComponent(l.lang)}`)}>
              {t('shelf.link', { lang: packOf(l.lang)?.manifest.displayName.native ?? l.lang })}
            </button>
          ))}
        {langs
          .filter((l) => l.enabled && l.role === 'study' && packOf(l.lang)?.story)
          .map((l) => (
            <button key={`story-${l.lang}`} type="button" className="list-row" data-testid="home-story" onClick={() => nav.go(`/story/${encodeURIComponent(l.lang)}`)}>
              {t('story.link', { lang: packOf(l.lang)?.manifest.displayName.native ?? l.lang })}
            </button>
          ))}
        {langs
          .filter((l) => l.enabled && l.role === 'study')
          .map((l) => (
            <button key={`exam-${l.lang}`} type="button" className="list-row" onClick={() => nav.go(`/exam/${encodeURIComponent(l.lang)}`)}>
              {t('exam.link', { lang: packOf(l.lang)?.manifest.displayName.native ?? l.lang })}
            </button>
          ))}
        {metaphors.length > 0 && (
          <button type="button" className="list-row" data-testid="home-collectibles" onClick={() => nav.go('/progress')}>
            {metaphors.join(' · ')}
          </button>
        )}
      </div>
      </div>
      )}
    </div>
  );
}
