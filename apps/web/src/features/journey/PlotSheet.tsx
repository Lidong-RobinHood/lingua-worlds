// ADR-0062 the story sheet (opened from the chapter card's "Read"): the journal's title, the scenes of the chapter
// the story is in (its start; its end and the clue once it is closed; for a chapter still being written, the clue that
// led here), and every chapter with its honest state — closed, you are here, open (go any time), opens at a level
// (level + visits, owner 9 Dec 2026) or coming. Nothing is
// locked and nothing is counted beyond visits. Its own chunk, loaded on demand.
import { helpLangs } from '@lw/core';
import type { ChapterProgress, JourneyText, PlotProgress } from '@lw/core';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { usePack } from '../../state/services';
import { Sheet } from '../../ui/components/Screen';
import { glossOf } from '../../ui/components/journey/vars';
import { useJourney } from './context';
import PlotScene from './PlotScene';
import { plotLineId, stopCity } from './plotText';

export default function PlotSheet({ lang, progress, levelLabel, onClose }: { lang: string; progress: PlotProgress; /** the pack's level label of an `opensAt` (level + visits) */ levelLabel(d: number): string; onClose(): void }) {
  const { lang: uiLang } = useI18n();
  const { tj, journey, plot } = useJourney();
  const { profile } = useProfile();
  const entry = usePack(lang);
  if (!journey || !plot || !entry) return null;
  const tl = entry.pack.manifest.bcp47;
  const g = (x: JourneyText) => glossOf(x, profile ? helpLangs(profile) : [uiLang]);
  const city = (c: ChapterProgress) => {
    const x = stopCity(journey, c.chapter.stop);
    return x ? g(x) : '';
  };
  const cur = progress.chapters[progress.at]!;
  const lastDone = [...progress.chapters].reverse().find((c) => c.state === 'done');
  const ending = cur.state === 'done' ? cur : cur.state === 'coming' || cur.state === 'opens' ? lastDone : undefined;
  const scene = (c: ChapterProgress, part: 'start' | 'end') => (c.chapter[part] ?? []).map((line, i) => ({ id: plotLineId(c.chapter.id, part, i), line }));
  const state = (c: ChapterProgress) => (c.state === 'coming' ? tj('journey.plot.state.coming') : c.state === 'opens' ? tj('journey.plot.state.opens', { level: levelLabel(c.opensAt ?? 0) }) : c.state === 'done' ? tj('journey.plot.state.done') : `${tj(c.state === 'current' ? 'journey.plot.state.current' : 'journey.plot.state.open')} · ${tj('journey.plot.visits', { n: c.visits, need: c.need })}`);
  const list = (chapters: readonly ChapterProgress[]) => (
    <ol className="j-plot-list">
      {chapters.map((c) => (
        <li key={c.chapter.id} data-state={c.state} data-testid="plot-chapter" {...(c === cur ? { 'aria-current': 'step' as const } : {})}>
          <b>{tj('journey.plot.chapter', { n: c.n, city: city(c) })}</b>
          <span className="j-quiet">{g(c.chapter.goal)}</span>
          <span className="j-label">{state(c)}</span>
        </li>
      ))}
    </ol>
  );
  return (
    <Sheet label={g(plot.title)} onClose={onClose} testId="plot-sheet">
      <h2 className="j-plot-title">
        <span lang={tl}>{plot.title.text}</span>
        <span className="j-quiet">{g(plot.title)}</span>
      </h2>
      <p className="j-label">{tj('journey.plot.chapter', { n: cur.n, city: city(cur) })}</p>
      {cur.state !== 'opens' && cur.chapter.start && <PlotScene lang={lang} heading={tj('journey.plot.start')} lines={scene(cur, 'start')} stop={cur.chapter.stop} testId="plot-start" />}
      {ending?.chapter.end && <PlotScene lang={lang} heading={tj('journey.plot.end')} lines={scene(ending, 'end')} clue={{ label: tj('journey.plot.clue'), id: plotLineId(ending.chapter.id, 'clue'), line: ending.chapter.clue }} stop={ending.chapter.stop} testId="plot-end" />}
      {cur.state === 'opens' && (
        <p className="j-quiet" data-testid="plot-opens">
          {g(cur.chapter.goal)} · {tj('journey.plot.state.opens', { level: levelLabel(cur.opensAt ?? 0) })}
        </p>
      )}
      {cur.state === 'coming' && (
        <p className="j-quiet" data-testid="plot-coming">
          {g(cur.chapter.goal)} · {tj('journey.plot.comingNote')}
        </p>
      )}
      <h3 className="j-label">{tj('journey.plot.chapters')}</h3>
      {list(progress.chapters)}
      {progress.threads.map((th) => (
        <section key={th.thread.id} aria-label={g(th.thread.title)}>
          <h3 className="j-label">
            {tj('journey.plot.second')} · <span lang={tl}>{th.thread.title.text}</span>
          </h3>
          <p className="j-quiet">{g(th.thread.title)}</p>
          {list(th.chapters)}
        </section>
      ))}
    </Sheet>
  );
}
