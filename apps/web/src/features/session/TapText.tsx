// Tap a word of a target-language sentence in a lesson to see what it means (ADR-0048 addendum 2). It reuses the
// reader's lookup (UI_SPEC §3.5: unit glosses → pack glossary → licensed dictionary; nothing is invented) and its
// sheet. Offered only where no answer is pending — after the answer (feedback), on a new item's example and on the
// immersion-floor lines — so it can never give away a recall (honest mastery, golden rule 6). The words and the
// lookup data load lazily; until then the sentence is plain text.
import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { foldOf, lookupAt, readerSegmentsOf } from '@lw/core';
import type { GlossaryIndex, Lexicon, LookupHit, PreToken, ReaderText } from '@lw/core';
import { useServices, type PackEntry } from '../../state/services';

const LookupSheet = lazy(() => import('../reader/LookupSheet').then((m) => ({ default: m.LookupSheet })));

interface LookupData {
  lx: Lexicon;
  gx?: GlossaryIndex;
  tokens?: Record<string, PreToken[]>;
}
/** per language, for the app's lifetime (the reader service builds each once) */
const cache = new Map<string, Promise<LookupData>>();

function useLookupData(entry: PackEntry): LookupData | undefined {
  const s = useServices();
  const [data, setData] = useState<LookupData | undefined>();
  useEffect(() => {
    let live = true;
    const lang = entry.pack.manifest.lang;
    let p = cache.get(lang);
    if (!p) {
      p = Promise.all([s.reader.lexicon(entry.pack), s.reader.glossary(entry.pack), s.reader.tokens(entry.pack)]).then(([lx, gx, tokens]) => ({ lx, ...(gx ? { gx } : {}), ...(tokens ? { tokens } : {}) }));
      p.catch(() => cache.delete(lang)); // offline before the data was cached: try again next time
      cache.set(lang, p);
    }
    p.then(
      (d) => live && setData(d),
      () => undefined,
    );
    return () => {
      live = false;
    };
  }, [s, entry]);
  return data;
}

export function TapText({ entry, id, text, gloss, mark, audio }: { entry: PackEntry; /** context id (the pack's build-time word boundaries are keyed by it) */ id?: string; text: string; gloss?: Record<string, string>; /** highlighted span [start, end) */ mark?: [number, number] | undefined; audio?: { clipHash: string } | undefined }) {
  const pack = entry.pack;
  const data = useLookupData(entry);
  const [hit, setHit] = useState<{ k: number; hit: LookupHit } | undefined>();
  const last = useRef<HTMLButtonElement | null>(null);
  const show = (x: string) => pack.text.typography.display(x);
  const inMark = (a: number, b: number) => !!mark && a >= mark[0] && b <= mark[1];
  const rt: ReaderText = { id: id ?? '', source: 'context', text, gloss: gloss ?? {}, unitIds: [], review: 'unreviewed', ...(audio ? { audio: { clipHash: audio.clipHash, durMs: 0 } } : {}) };
  if (!data) {
    // plain until the lookup data is there: same words, same highlight
    return (
      <p className="tl" lang={pack.manifest.bcp47}>
        {mark ? (
          <>
            {show(text.slice(0, mark[0]))}
            <mark className="mark">{show(text.slice(mark[0], mark[1]))}</mark>
            {show(text.slice(mark[1]))}
          </>
        ) : (
          show(text)
        )}
      </p>
    );
  }
  const segs = readerSegmentsOf(pack, rt, data.tokens);
  const tap = (k: number, el: HTMLButtonElement) => {
    last.current = el;
    setHit({ k, hit: lookupAt(text, segs, k, data.lx, { fold: foldOf(pack), ...(pack.text.lemmaCandidates ? { lemmaCandidates: pack.text.lemmaCandidates } : {}), ...(data.gx ? { glossary: data.gx } : {}), ...(pack.dictionary ? { dictionary: pack.dictionary } : {}) }) });
  };
  const parts: JSX.Element[] = [];
  let pos = 0;
  segs.forEach((sg, k) => {
    if (sg.start > pos) parts.push(<span key={`g${k}`}>{show(text.slice(pos, sg.start))}</span>);
    const on = !!hit && sg.start >= hit.hit.start && sg.end <= hit.hit.end;
    parts.push(
      <button key={k} type="button" className={`seg seg-word${inMark(sg.start, sg.end) ? ' mark' : ''}${on ? ' is-hit' : ''}`} data-start={sg.start} aria-pressed={hit?.k === k} onClick={(e) => tap(k, e.currentTarget)}>
        {show(sg.text)}
      </button>,
    );
    pos = sg.end;
  });
  if (pos < text.length) parts.push(<span key="tail">{show(text.slice(pos))}</span>);
  const close = () => {
    setHit(undefined);
    last.current?.focus();
  };
  return (
    <>
      <p className="tl tap-text" lang={pack.manifest.bcp47} data-testid="tap-text">
        {parts}
      </p>
      {hit && (
        <Suspense fallback={null}>
          <div className="lookup-backdrop" aria-hidden="true" onClick={close} />
          <div className="lookup-over">
            <LookupSheet hit={hit.hit} text={rt} entry={entry} onClose={close} />
          </div>
        </Suspense>
      )}
    </>
  );
}
