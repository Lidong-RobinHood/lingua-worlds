// UI_SPEC commute player (ALGORITHMS §12, M2b): one playlist episode on the shared <audio> element; headset and
// on-screen buttons share one path (previous = again + replay in the grading window, next = skip/exposure);
// "Knew it" only on screen during a graded drill's window; car = passive (safety line, no text, auto grading).
import { useEffect, useRef, useState } from 'react';
import { episodeEntries, isContentUnavailable } from '@lw/core';
import type { Cadence, EpisodeChapter, EpisodeContext, EpisodeMinutes, FloorContent, RenderedEpisode } from '@lw/core';
import type { Episode } from '@lw/core';
import { Screen, Skeleton } from '../../ui/components/Screen';
import { NeedsInternet } from '../../ui/components/NeedsInternet';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { usePack, useServices } from '../../state/services';
import { RECAP_KEY, type PendingRecap } from './recap';
import { syncChests } from '../rewards/chestSync';

const EPISODE_CTX: readonly EpisodeContext[] = ['transit-audio', 'walk', 'gym', 'car', 'home'];

export function CommutePlayer({ query }: { query: Record<string, string> }) {
  const s = useServices();
  const { t } = useI18n();
  const nav = useNav();
  const { profile, langs } = useProfile();
  const lang = query.lang ?? '';
  const entry = usePack(lang);
  const pl = langs.find((l) => l.lang === lang);
  const minutes = (Number(query.minutes) || 15) as EpisodeMinutes;
  const ctx = (EPISODE_CTX as readonly string[]).includes(query.context ?? '') ? (query.context as EpisodeContext) : 'walk';
  const cadence: Cadence = query.cadence === 'slow' || query.cadence === 'fast' ? query.cadence : 'normal';
  const [ep, setEp] = useState<Episode | undefined>();
  const [texts, setTexts] = useState<Record<string, string>>({});
  const [phase, setPhase] = useState<'loading' | 'ready' | 'playing' | 'paused' | 'done' | 'noaudio' | 'needsnet'>('loading');
  const [retry, setRetry] = useState(0);
  const [ch, setCh] = useState(0);
  const [pos, setPos] = useState(0);
  const [showText, setShowText] = useState(false);
  const [knewAt, setKnewAt] = useState<string | undefined>();
  const acted = useRef(new Set<string>());
  const lastCh = useRef(0);
  const epRef = useRef<Episode | undefined>(undefined);
  const player = s.episodePlayer;
  const car = ctx === 'car';

  useEffect(() => {
    if (!profile || !entry) return;
    let live = true;
    void (async () => {
      const floor: FloorContent = await entry.loadFloor();
      let e: Episode;
      try {
        e = await s.commute.plan({ profileId: profile.id, lang, minutes, ctx, cadence, floor });
      } catch (err) {
        if (live) setPhase(isContentUnavailable(err) ? 'needsnet' : 'noaudio');
        return;
      }
      const repo = await s.repos.lang(lang);
      const tx: Record<string, string> = {};
      for (const f of [...floor.scenes, ...floor.natural, ...floor.culture]) tx[f.id] = f.text;
      for (const c of e.plan.chapters) if (c.unitId && c.contextId && !tx[c.contextId]) tx[c.contextId] = (await repo.contextsForUnit(c.unitId).catch(() => [])).find((x) => x.id === c.contextId)?.text ?? '';
      if (!live) return;
      epRef.current = e;
      setEp(e);
      setTexts(tx);
      setPhase('ready');
    })();
    return () => {
      live = false;
    };
  }, [s, profile, entry, lang, minutes, ctx, cadence, retry]);

  useEffect(() => () => player.stop(), [player]);

  if (!profile || !entry || !pl) return null;
  const chapters = ep?.plan.chapters ?? [];
  const cur: EpisodeChapter | undefined = chapters[ch];
  const graded = ep?.plan.grading === 'graded';
  const inWindow = !!cur && cur.kind === 'drill' && pos * 1000 >= (cur.gradingFromMs ?? 0);

  const onAction = async (a: { action: 'next' | 'previous'; chapterIndex: number; atSec: number }) => {
    const e = epRef.current;
    const c = e?.plan.chapters[a.chapterIndex];
    if (!e || !c) return;
    acted.current.add(c.id);
    const out = await s.commute.action({ episode: e, chapterId: c.id, action: a.action, atMs: a.atSec * 1000, profile: pl.profile });
    if (out.replay) {
      player.seekChapter(a.chapterIndex);
    } else if (out.skip) {
      if (a.chapterIndex + 1 < e.plan.chapters.length) player.seekChapter(a.chapterIndex + 1);
      else void finish(false);
    }
  };

  const chapterEnded = (idx: number) => {
    const e = epRef.current;
    const c = e?.plan.chapters[idx];
    if (!e || !c || c.kind !== 'drill' || acted.current.has(c.id)) return;
    acted.current.add(c.id);
    void s.commute.action({ episode: e, chapterId: c.id, action: 'end', atMs: c.durMs, profile: pl.profile });
  };

  const start = () => {
    if (!ep) return;
    const rendered: RenderedEpisode = {
      id: ep.sessionId,
      entries: episodeEntries(ep.plan).map((x) => ({ url: x.kind === 'clip' ? (s.clips.url(lang, x.hash) ?? `silence:${x.durSec * 1000}`) : `silence:${x.ms}`, durSec: x.durSec, chapter: x.chapter })),
      chapters: ep.plan.chapters.map((c) => ({ title: `${entry.pack.manifest.displayName.native ?? lang} · ${t(`commute.ch.${c.kind}`)}`, subtitle: t('commute.title') })),
    };
    player.onChapterAction((a) => void onAction(a));
    player.onPosition(() => {
      const idx = player.currentChapter();
      if (idx !== lastCh.current) {
        chapterEnded(lastCh.current);
        lastCh.current = idx;
        setCh(idx);
        setShowText(false);
      }
      const starts = chapterStartOf(idx);
      setPos(player.position() - starts);
    });
    player.onEnded(() => {
      chapterEnded(lastCh.current);
      void finish(false);
    });
    // iOS: el.play() must run in the tap's own task: load and play are called without awaiting in between
    void player.load(rendered);
    void player.play();
    setPhase('playing');
  };
  const chapterStartOf = (idx: number) => chapters.slice(0, idx).reduce((acc, c) => acc + c.durMs / 1000, 0);

  const finish = async (endedEarly: boolean) => {
    const e = epRef.current;
    if (!e) return;
    epRef.current = undefined;
    player.stop();
    await s.commute.finish({ episode: e, endedEarly });
    // ADR-0083: an episode can fill the daily ring too — the chest is earned here, not only when the Journal opens
    void syncChests(s, profile.id, langs).catch(() => undefined);
    const items = await s.commute.recapItems(e);
    // the recap lists the drilled items actually reached (acted on or played to their end)
    const heard = new Set(e.plan.chapters.filter((c) => acted.current.has(c.id)).map((c) => `${c.unitId}|${c.facet}`));
    const recap: PendingRecap = { episode: e, items: items.filter((it) => heard.has(`${it.unitId}|${it.facet}`)).map((it) => ({ ...it, text: texts[it.contextId] ?? '' })) };
    if (recap.items.length) await s.repos.core.putSetting({ profileId: profile.id, key: RECAP_KEY, value: recap, updatedAt: s.clock.now().getTime() });
    setPhase('done');
  };

  const knew = async () => {
    const e = epRef.current;
    if (!e || !cur || cur.kind !== 'drill') return;
    acted.current.add(cur.id);
    await s.commute.action({ episode: e, chapterId: cur.id, action: 'knew', atMs: pos * 1000, profile: pl.profile });
    setKnewAt(cur.id);
  };

  const tl = entry.pack.manifest.bcp47;
  const text = cur ? (cur.contextId ? texts[cur.contextId] : cur.floorId?.split(',').map((id) => texts[id]).filter(Boolean).join(' ')) : '';
  const back = { label: t('commute.end'), onClick: () => (phase === 'playing' || phase === 'paused' ? void finish(true) : nav.go('/')) };

  if (phase === 'needsnet')
    return (
      <Screen title={t('commute.title')} back={{ label: t('common.back'), onClick: () => nav.go('/') }}>
        <NeedsInternet onRetry={() => (setPhase('loading'), setRetry((n) => n + 1))} />
      </Screen>
    );
  if (phase === 'noaudio')
    return (
      <Screen title={t('commute.title')} back={{ label: t('common.back'), onClick: () => nav.go('/') }}>
        <p>{t('commute.noAudio')}</p>
      </Screen>
    );
  if (phase === 'done')
    return (
      <Screen title={t('commute.doneTitle')}>
        <p data-testid="commute-done">{t('commute.doneBody')}</p>
        <button type="button" className="btn btn-primary btn-wide" onClick={() => nav.go('/')}>
          {t('commute.home')}
        </button>
      </Screen>
    );

  return (
    <Screen title={t('commute.title')} back={back} {...(car ? {} : { info: <p>{graded ? t('commute.graded') : t('commute.auto')}</p> })}>
      {car && (
        <p className="card safety" role="note" data-testid="car-safety">
          {t('commute.carSafety')}
        </p>
      )}
      <p className={car ? undefined : 'muted'}>
        {t('commute.meta', { n: minutes, ctx: t(`home.ctx.${ctx}`) })}
        {/* ADR-0087: in the car the "buttons only navigate" line stays in view (safety); elsewhere it sits behind ⓘ */}
        {car && ` · ${graded ? t('commute.graded') : t('commute.auto')}`}
      </p>
      {phase === 'loading' && <Skeleton label={t('common.loading')} />}
      {phase === 'ready' && (
        <button type="button" className="btn btn-primary btn-wide" data-testid="commute-start" onClick={start}>
          ▶ {t('commute.start')}
        </button>
      )}
      {(phase === 'playing' || phase === 'paused') && cur && (
        <>
          <div className="card commute-now" data-testid="commute-chapter" data-kind={cur.kind} data-index={ch}>
            <p className={car ? undefined : 'muted'}>
              {t(`commute.ch.${cur.kind}`)} · {t('session.progress', { i: ch + 1, n: chapters.length })}
            </p>
            {cur.rehearsal && <p data-testid="rehearsal">{t(cur.rehearsal === 'silent' ? 'commute.silent' : 'commute.aloud')}</p>}
            {!car && text && (showText ? <p lang={tl} className="tl-line">{text}</p> : <button type="button" className="linkbtn" onClick={() => setShowText(true)}>{t('commute.showText')}</button>)}
          </div>
          <div className="commute-controls row">
            <button type="button" className="btn btn-big" data-testid="commute-prev" aria-label={t('commute.prevLabel')} onClick={() => player.chapterAction('previous')}>
              ⏮ {graded && inWindow ? t('commute.again') : t('commute.replay')}
            </button>
            {phase === 'playing' ? (
              <button type="button" className="btn btn-big" data-testid="commute-pause" onClick={() => { player.pause(); setPhase('paused'); }}>
                ⏸ {t('commute.pause')}
              </button>
            ) : (
              <button type="button" className="btn btn-big" data-testid="commute-play" onClick={() => { void player.play(); setPhase('playing'); }}>
                ▶ {t('commute.resume')}
              </button>
            )}
            <button type="button" className="btn btn-big" data-testid="commute-next" aria-label={t('commute.nextLabel')} onClick={() => player.chapterAction('next')}>
              ⏭ {t('commute.skip')}
            </button>
          </div>
          {graded && cur.kind === 'drill' && (
            <button type="button" className="btn btn-wide" data-testid="commute-knew" disabled={!inWindow || knewAt === cur.id} onClick={() => void knew()}>
              {knewAt === cur.id ? '✓ ' : ''}
              {t('commute.knew')}
            </button>
          )}
          {!car && <p className="muted small">{t('commute.headsetHint')}</p>}
        </>
      )}
    </Screen>
  );
}
