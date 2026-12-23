// ADR-0088 addendum (owner 18 Dec 2026, second walk-through item 7): reading aids (e.g. furigana) over a lesson prompt
// before the answer, under the learner's reading-aid mode (ADR-0073: a beginner's default shows them on every word).
// Generic: segments and ruby come from the pack (`readingAids`, build-time tokens); nothing here knows a language.
// Not tappable (an open recall offers no lookups), and the recall target (the blank or the marked span) never gets a
// reading aid, like the tap line's blocked span (ALGORITHMS §3: the answer is never shown before the attempt).
import type { LanguagePack, ReadingAnnotation, RecallTask, WordSegment } from '@lw/core';
import { useWordLookup } from '../reader/useWordLookup';
import { RubyWord } from '../reader/TapWords';
import type { PackEntry } from '../../state/services';

/** The prompt sentence with reading aids; `plain` (the usual sentence) until the pack data is there or when no word
 * has one. */
export function AidSentence({ entry, task, plain }: { entry: PackEntry; task: RecallTask; plain: JSX.Element }) {
  const pack = entry.pack;
  const lookup = useWordLookup(entry);
  const segs = lookup.ready ? lookup.segments({ id: task.contextId, text: task.text }) : [];
  const span = task.blank ?? task.highlight;
  const outside = (sg: WordSegment) => !span || sg.end <= span[0] || sg.start >= span[1];
  const aids = segs.map((sg) => (outside(sg) ? lookup.aid(sg) : undefined));
  if (!aids.some((a) => a?.length)) return plain;
  return <AidLine pack={pack} text={task.text} segs={segs} aids={aids} {...(span ? { span, blank: !!task.blank } : {})} />;
}

/** A TL line with ruby over the given segments; `span` is shown as the gap (blank) or marked, without aids. */
export function AidLine({ pack, text, segs, aids, span, blank }: { pack: LanguagePack; text: string; segs: readonly WordSegment[]; aids: readonly (readonly ReadingAnnotation[] | undefined)[]; span?: readonly [number, number]; blank?: boolean }) {
  const show = (x: string) => pack.text.typography.display(x);
  const out: JSX.Element[] = [];
  let pos = 0;
  let spanDone = false;
  const plain = (from: number, to: number, key: string) => {
    if (to <= from) return;
    if (span && from < span[1] && to > span[0]) {
      if (span[0] > from) out.push(<span key={`${key}a`}>{show(text.slice(from, span[0]))}</span>);
      if (!spanDone)
        out.push(
          blank ? (
            <span key="gap" className="gap">
              <span className="sr-only">___</span>
            </span>
          ) : (
            <mark key="mark" className="mark">
              {show(text.slice(span[0], span[1]))}
            </mark>
          ),
        );
      spanDone = true;
      if (to > span[1]) out.push(<span key={`${key}b`}>{show(text.slice(span[1], to))}</span>);
      return;
    }
    out.push(<span key={key}>{show(text.slice(from, to))}</span>);
  };
  segs.forEach((sg, k) => {
    const a = aids[k];
    if (!a?.length) return; // plain text, joined with its neighbours below
    plain(pos, sg.start, `p${k}`);
    out.push(
      <span key={`w${k}`} className="seg-ruby">
        <RubyWord text={sg.text} spans={a} show={show} />
      </span>,
    );
    pos = sg.end;
  });
  plain(pos, text.length, 'tail');
  return (
    <p className="tl aid-line" lang={pack.manifest.bcp47} data-testid="aid-sentence">
      {out}
    </p>
  );
}
