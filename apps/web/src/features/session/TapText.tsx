// Tap a word of a target-language sentence in a lesson to see what it means (ADR-0048 addendum 2). It uses the same
// tap words, reading aids and word detail sheet as the reader (ADR-0052; UI_SPEC §3.5: unit glosses → pack glossary →
// licensed dictionary; nothing is invented). Offered only where no answer is pending — after the answer (feedback),
// on a new item's example and on the immersion-floor lines — so it can never give away a recall (honest mastery,
// golden rule 6). The words and the lookup data load lazily; until then the sentence is plain text.
import { useWordLookup } from '../reader/useWordLookup';
import { TapLine } from '../reader/TapWords';
import { WordSheet } from '../reader/WordSheetLazy';
import type { PackEntry } from '../../state/services';

export function TapText({ entry, id, text, gloss, mark, audio }: { entry: PackEntry; /** context id (the pack's build-time word boundaries are keyed by it) */ id?: string; text: string; gloss?: Record<string, string>; /** highlighted span [start, end) */ mark?: [number, number] | undefined; audio?: { clipHash: string } | undefined }) {
  const pack = entry.pack;
  const lookup = useWordLookup(entry);
  const show = (x: string) => pack.text.typography.display(x);
  if (!lookup.ready) {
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
  return (
    <>
      <p className="tl tap-text" lang={pack.manifest.bcp47} data-testid="tap-text">
        <TapLine pack={pack} lookup={lookup} source={{ id: id ?? text, text, gloss: gloss ?? {}, ...(audio ? { audio: { clipHash: audio.clipHash, durMs: 0 } } : {}), origin: 'session' }} {...(mark ? { highlight: mark } : {})} />
      </p>
      {lookup.current && <WordSheet word={lookup.current} entry={entry} onClose={lookup.close} />}
    </>
  );
}
