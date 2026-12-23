// UI_SPEC §3.13 story season (M6): season card, chapter list (open / done / skipped, never locked by time) and a
// chapter page with the audio episode (played line by line through ClipPlayer), the reading scene, the speaking
// scene (said aloud and compared with a model; nothing graded) and the curiosity hook. [Skip to scene] is always
// there. Listening and reading here write no evidence; the chapter mark is the only thing stored (FunService).
import { helpLangs } from '@lw/core';
import { useEffect, useRef, useState } from 'react';
import type { ChapterState, PackStoryChapter, PackStorySeason, StoryLine, StoryText } from '@lw/core';
import { TapLine } from '../reader/TapWords';
import { useWordLookup, type WordLookup } from '../reader/useWordLookup';
import { WordSheet } from '../reader/WordSheetLazy';
import { Screen, Skeleton } from '../../ui/components/Screen';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';
import { SpeakBox } from '../speech/SpeakBox';
import { HeadInfo } from '../../ui/components/InfoButton';

export function Story({ lang, seasonId, chapter }: { lang: string; seasonId?: string; chapter?: string }) {
  const s = useServices();
  const { t } = useI18n();
  const nav = useNav();
  const { profile } = useProfile();
  const entry = s.packs.find((p) => p.pack.manifest.lang === lang);
  const story = entry?.pack.story;
  // ADR-0052: the words of every story line can be tapped for the word sheet (reading aids where the pack has them)
  const lookup = useWordLookup(entry);
  const sid = seasonId ?? story?.seasonIds[0];
  const [season, setSeason] = useState<PackStorySeason | undefined>();
  const [marks, setMarks] = useState<Record<string, ChapterState>>({});
  const [failed, setFailed] = useState(false);
  const sceneRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    if (!story || !sid || !profile) return;
    let live = true;
    void (async () => {
      try {
        const [se, pr] = await Promise.all([story.load(sid), s.fun.storyProgress({ profileId: profile.id, lang }), s.clips.prepare?.(lang)]);
        if (!live) return;
        setSeason(se);
        setMarks(pr);
      } catch {
        if (live) setFailed(true);
      }
    })();
    return () => {
      live = false;
      s.clips.stop();
    };
  }, [s, story, sid, profile, lang]);

  if (!profile || !entry) return null;
  const pack = entry.pack;
  const bcp = pack.manifest.bcp47;
  const support = helpLangs(profile);
  const gloss = (x: StoryText) => {
    const gl = support.find((l) => x.gloss[l]) ?? Object.keys(x.gloss)[0];
    return gl ? { gl, text: x.gloss[gl]! } : undefined;
  };
  const tl = (x: StoryText) => pack.text.typography.display(x.text);
  const base = `/story/${encodeURIComponent(lang)}/${encodeURIComponent(sid ?? '')}`;
  if (!story || !sid || failed) {
    return (
      <Screen title={t('story.link', { lang: pack.manifest.displayName.native ?? lang })} back={{ label: t('common.back'), onClick: () => nav.go('/') }}>
        <p data-testid="story-none">{failed ? t('story.failed') : t('story.none')}</p>
      </Screen>
    );
  }
  if (!season) return <Skeleton label={t('common.loading')} />;
  const ch = chapter ? season.chapters.find((c) => String(c.n) === chapter) : undefined;
  const mark = async (c: PackStoryChapter, state: ChapterState) => {
    try {
      await s.fun.markChapter({ profileId: profile.id, lang, chapterId: c.id, state });
      setMarks((m) => ({ ...m, [c.id]: state }));
    } catch {
      // the mark is a convenience; the reading itself is not lost
    }
  };
  const unreviewed = season.review !== 'approved' && <p className="muted small">{t('common.unreviewed')}</p>;

  if (!ch) {
    return (
      <Screen title={tl(season.title)} back={{ label: t('common.back'), onClick: () => nav.go('/') }} skin={pack.world?.id}>
        <section className="card stack" data-testid="story-season">
          <p className="tl" lang={bcp}>
            {tl(season.premise)}
          </p>
          <Gloss x={season.premise} pick={gloss} label={t('floor.meaning')} />
        </section>
        <HeadInfo title={t('story.chapters')} className="" info={<p>{t('story.help')}</p>} />
        <ol className="stack" data-testid="story-chapters">
          {season.chapters.map((c) => {
            const state = marks[c.id] ?? 'open';
            return (
              <li key={c.id} data-testid="story-chapter" data-state={state}>
                <button type="button" className="btn row" onClick={() => nav.go(`${base}/${c.n}`)}>
                  <span>{t('story.chapter', { n: c.n })}</span>
                  <span className="tl" lang={bcp}>
                    {tl(c.title)}
                  </span>
                  <span className="muted small">{t(`story.state.${state}`)}</span>
                </button>
              </li>
            );
          })}
        </ol>
        {unreviewed}
      </Screen>
    );
  }

  const cast = new Map(season.cast.map((c) => [c.id, c.name]));
  const jump = (id: string) => sceneRefs.current[id]?.scrollIntoView();
  const next = season.chapters.find((c) => c.n === ch.n + 1);
  const scenes = [
    ['episode', t('story.episode')],
    ['reading', t('story.reading')],
    ['speaking', t('story.speaking')],
  ] as const;
  return (
    <Screen title={`${t('story.chapter', { n: ch.n })} · ${tl(ch.title)}`} back={{ label: tl(season.title), onClick: () => nav.go(base) }} skin={pack.world?.id}>
      <nav aria-label={t('story.skipTo')} className="row small">
        <span className="muted">{t('story.skipTo')}:</span>
        {scenes.map(([id, label]) => (
          <button key={id} type="button" className="linkbtn" onClick={() => jump(id)}>
            {label}
          </button>
        ))}
      </nav>
      <section className="card stack" aria-labelledby="scene-beat">
        <h2 id="scene-beat">{t('story.beat')}</h2>
        <Line x={ch.culturalBeat} id={`${ch.id}.beat`} lookup={lookup} lang={lang} bcp={bcp} tl={tl} pick={gloss} />
      </section>
      <Episode sectionRef={(el) => (sceneRefs.current['episode'] = el)} lines={ch.episode} lookup={lookup} lang={lang} bcp={bcp} cast={cast} tl={tl} pick={gloss} />
      <section className="card stack" ref={(el) => void (sceneRefs.current['reading'] = el)} data-testid="story-reading">
        <h2>{t('story.reading')}</h2>
        {ch.reading.map((l) => (
          <Line key={l.id} x={l} id={l.id} lookup={lookup} lang={lang} bcp={bcp} tl={tl} pick={gloss} />
        ))}
      </section>
      <Speaking sectionRef={(el) => (sceneRefs.current['speaking'] = el)} ch={ch} lookup={lookup} bcp={bcp} lang={lang} tl={tl} pick={gloss} normalise={(x) => pack.text.normalise(x).strict} />
      <section className="card stack" data-testid="story-hook">
        <h2>{t('story.hook')}</h2>
        <Line x={ch.hook} id={`${ch.id}.hook`} lookup={lookup} lang={lang} bcp={bcp} tl={tl} pick={gloss} />
      </section>
      <div className="row">
        <button
          type="button"
          className="btn primary"
          data-testid="story-done"
          onClick={() => void mark(ch, 'done').then(() => nav.go(next ? `${base}/${next.n}` : base))}
        >
          {next ? t('story.doneNext') : t('story.done')}
        </button>
        {marks[ch.id] !== 'done' && (
          <button type="button" className="btn" data-testid="story-skip" onClick={() => void mark(ch, 'skipped').then(() => nav.go(base))}>
            {t('story.skip')}
          </button>
        )}
      </div>
      {unreviewed}
      {lookup.current && entry && <WordSheet word={lookup.current} entry={entry} onClose={lookup.close} />}
    </Screen>
  );
}

type Pick = (x: StoryText) => { gl: string; text: string } | undefined;
type Tl = (x: StoryText) => string;
type SectionRef = (el: HTMLElement | null) => unknown;

function Gloss({ x, pick, label }: { x: StoryText; pick: Pick; label: string }) {
  const g = pick(x);
  if (!g) return null;
  return (
    <details>
      <summary>{label}</summary>
      <p lang={g.gl}>{g.text}</p>
    </details>
  );
}

function Line({ x, id, lookup, lang, bcp, tl, pick, speaker, onListen }: { x: StoryText; id: string; lookup: WordLookup; lang: string; bcp: string; tl: Tl; pick: Pick; speaker?: string; onListen?(): void }) {
  const s = useServices();
  const { t } = useI18n();
  const canPlay = !!x.audio && s.clips.has(lang, x.audio.clipHash);
  const pack = s.packs.find((p) => p.pack.manifest.lang === lang)?.pack;
  return (
    <div className="stack">
      <p>
        {speaker && <strong>{speaker}: </strong>}
        <span className="tl" lang={bcp}>
          {pack && lookup.ready ? <TapLine pack={pack} lookup={lookup} source={{ id, text: x.text, gloss: x.gloss, ...(x.audio ? { audio: x.audio } : {}), origin: 'reader' }} /> : tl(x)}
        </span>
      </p>
      <div className="row small">
        {canPlay && (
          <button type="button" className="linkbtn" aria-label={`${t('session.listen')}: ${tl(x)}`}
            onClick={() => {
              onListen?.(); // a single line ends a running episode play-through first
              void s.clips.play(lang, x.audio!.clipHash);
            }}
          >
            ▶ {t('session.listen')}
          </button>
        )}
        <Gloss x={x} pick={pick} label={t('floor.meaning')} />
      </div>
    </div>
  );
}

function Episode({ sectionRef, lines, lookup, lang, bcp, cast, tl, pick }: { sectionRef: SectionRef; lines: StoryLine[]; lookup: WordLookup; lang: string; bcp: string; cast: Map<string, string>; tl: Tl; pick: Pick }) {
  const s = useServices();
  const { t } = useI18n();
  const [at, setAt] = useState<number | undefined>();
  const run = useRef(0);
  const playable = lines.filter((l) => l.audio && s.clips.has(lang, l.audio.clipHash));
  const stop = () => {
    run.current++;
    s.clips.stop();
    setAt(undefined);
  };
  useEffect(() => () => void run.current++, []);
  const playFrom = (k: number) => {
    const id = ++run.current;
    const step = (i: number) => {
      if (id !== run.current) return;
      const l = playable[i];
      if (!l) return setAt(undefined);
      setAt(i);
      void s.clips.play(lang, l.audio!.clipHash, { onEnded: () => step(i + 1) }).then((ok) => {
        if (!ok && id === run.current) step(i + 1);
      });
    };
    step(k);
  };
  const current = at === undefined ? undefined : playable[at]?.id;
  return (
    <section className="card stack" ref={(el) => void sectionRef(el)} data-testid="story-episode">
      <h2>{t('story.episode')}</h2>
      {playable.length > 0 && (
        <div className="row">
          {at === undefined ? (
            <button type="button" className="btn primary" data-testid="story-play" onClick={() => playFrom(0)}>
              ▶ {t('story.playAll')}
            </button>
          ) : (
            <button type="button" className="btn" data-testid="story-stop" onClick={stop}>
              ■ {t('story.stop')}
            </button>
          )}
        </div>
      )}
      <ol className="stack" aria-live="off">
        {lines.map((l) => (
          <li key={l.id} data-testid="story-line" aria-current={current === l.id ? 'true' : undefined} className={current === l.id ? 'current' : undefined}>
            <Line x={l} id={l.id} lookup={lookup} lang={lang} bcp={bcp} tl={tl} pick={pick} speaker={l.speaker ? (cast.get(l.speaker) ?? l.speaker) : undefined} onListen={stop} />
          </li>
        ))}
      </ol>
    </section>
  );
}

function Speaking({ sectionRef, ch, lookup, lang, bcp, tl, pick, normalise }: { sectionRef: SectionRef; ch: PackStoryChapter; lookup: WordLookup; lang: string; bcp: string; tl: Tl; pick: Pick; normalise(x: string): string }) {
  const s = useServices();
  const { t } = useI18n();
  const clip = ch.speaking.model.audio?.clipHash;
  const playModel = clip && s.clips.has(lang, clip) ? () => void s.clips.play(lang, clip) : undefined;
  const [shown, setShown] = useState(false);
  return (
    <section className="card stack" ref={(el) => void sectionRef(el)} data-testid="story-speaking">
      <h2>{t('story.speaking')}</h2>
      <Line x={ch.speaking.prompt} id={`${ch.id}.say`} lookup={lookup} lang={lang} bcp={bcp} tl={tl} pick={pick} />
      <p className="muted small">{t('story.speakingHelp')}</p>
      <SpeakBox mode="practise" lang={bcp} expected={tl(ch.speaking.model)} normalise={normalise} {...(playModel ? { playModel } : {})} />
      {shown ? (
        <Line x={ch.speaking.model} id={`${ch.id}.model`} lookup={lookup} lang={lang} bcp={bcp} tl={tl} pick={pick} />
      ) : (
        <button type="button" className="btn" data-testid="story-model" onClick={() => setShown(true)}>
          {t('story.showModel')}
        </button>
      )}
    </section>
  );
}
