// UI_SPEC §3.5 (M3): one text with tap-lookup, coverage badge, toolbar (text size, the pack's reading-aid modes
// when it declares them, audio, translation), inline culture note and the "AI-drafted, unreviewed" footer.
// Lookup order (ADR-0042, ADR-0051): the pack's unit glosses, then the pack glossary, then a licensed pack dictionary,
// else "not in the list yet". Tap words come from the pack's build-time tokens where it has them (§3.1).
import { useEffect, useMemo, useRef, useState } from 'react';
import { foldOf, lookupAt, readerSegmentsOf } from '@lw/core';
import type { GlossaryIndex, Lexicon, LookupHit, PreToken, ReaderText } from '@lw/core';
import { Pills, Screen, Skeleton } from '../../ui/components/Screen';
import { useI18n } from '../../state/i18n';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';
import { LookupSheet } from './LookupSheet';
import { CoverageBadge, sourceKey, textHref, useCoverage, useGlossLang, useReaderLang, useReaderTexts } from './shared';

const SIZES = ['S', 'M', 'L', 'XL'] as const;
const SCALE: Record<(typeof SIZES)[number], number> = { S: 0.9, M: 1, L: 1.2, XL: 1.45 };

export function Reader({ textId, query }: { textId: string; query: Record<string, string> }) {
  const s = useServices();
  const { t } = useI18n();
  const nav = useNav();
  const lang = useReaderLang(query.lang);
  const { entry, texts } = useReaderTexts(lang);
  const text = texts?.find((x) => x.id === textId);
  const one = useMemo(() => (text ? [text] : undefined), [text]);
  const cov = useCoverage(entry, one);
  const [lx, setLx] = useState<Lexicon | undefined>();
  const [gx, setGx] = useState<GlossaryIndex | undefined>();
  const [tokens, setTokens] = useState<Record<string, PreToken[]> | undefined>();
  const [size, setSize] = useState<(typeof SIZES)[number]>('M');
  const [aid, setAid] = useState<string | undefined>(entry?.pack.readingAids?.defaultMode);
  const [showGloss, setShowGloss] = useState(false);
  const [note, setNote] = useState(false);
  const [hit, setHit] = useState<{ k: number; hit: LookupHit } | undefined>();
  const back = () => nav.go(`/read?lang=${encodeURIComponent(lang ?? '')}`);
  const glossLang = useGlossLang(text?.gloss);
  const lastTap = useRef<HTMLButtonElement | null>(null);
  const [playAt, setPlayAt] = useState<number | undefined>();
  const run = useRef(0);
  const noteLang = useGlossLang(text?.noteByLang);

  useEffect(() => {
    if (!entry) return;
    let live = true;
    void s.reader.lexicon(entry.pack).then((l) => live && setLx(l));
    void s.reader.glossary(entry.pack).then((g) => live && setGx(g));
    void s.reader.tokens(entry.pack).then((x) => live && setTokens(x));
    return () => {
      live = false;
    };
  }, [s, entry]);
  useEffect(() => () => (run.current++, s.clips.stop()), [s]);

  if (!entry || !texts) return <Skeleton label={t('common.loading')} />;
  const pack = entry.pack;
  if (!text)
    return (
      <Screen title={t('reader.title')} back={{ label: t('common.back'), onClick: back }}>
        <p>{t('reader.notFound')}</p>
      </Screen>
    );
  const tl = pack.manifest.bcp47;
  const show = (x: string) => pack.text.typography.display(x);
  const segs = readerSegmentsOf(pack, text, tokens);
  const playable = !!text.audio && s.clips.has(pack.manifest.lang, text.audio.clipHash);
  const aids = pack.readingAids;
  const notes = aid && aids ? aids.annotate(text.text, aid) : undefined;
  const rubyAt = new Map((notes ?? []).map((a) => [a.start, a]));

  const tap = (k: number, el: HTMLButtonElement) => {
    if (!lx) return;
    lastTap.current = el;
    setHit({ k, hit: lookupAt(text.text, segs, k, lx, { fold: foldOf(pack), ...(pack.text.lemmaCandidates ? { lemmaCandidates: pack.text.lemmaCandidates } : {}), ...(gx ? { glossary: gx } : {}), ...(pack.dictionary ? { dictionary: pack.dictionary } : {}) }) });
  };
  const segButton = (sg: (typeof segs)[number], k: number) => {
    const inHit = !!hit && sg.start >= hit.hit.start && sg.end <= hit.hit.end;
    const r = rubyAt.get(sg.start);
    return (
      <button key={k} type="button" className={`seg${inHit ? ' mark' : ''}`} data-start={sg.start} aria-pressed={hit?.k === k} onClick={(e) => tap(k, e.currentTarget)}>
        {r && r.end === sg.end ? (
          <ruby>
            {show(sg.text)}
            <rt>{r.ruby}</rt>
          </ruby>
        ) : (
          show(sg.text)
        )}
      </button>
    );
  };
  /** Tap segments and the plain text between them inside [from, to). */
  const partsIn = (from: number, to: number, key: string): JSX.Element[] => {
    const out: JSX.Element[] = [];
    let pos = from;
    segs.forEach((sg, k) => {
      if (sg.start < from || sg.end > to) return;
      if (sg.start > pos) out.push(<span key={`${key}g${k}`}>{show(text.text.slice(pos, sg.start))}</span>);
      out.push(segButton(sg, k));
      pos = sg.end;
    });
    if (pos < to) out.push(<span key={`${key}tail`}>{show(text.text.slice(pos, to))}</span>);
    return out;
  };
  // ADR-0050: a retelling is one running text (tap-lookup, coverage) shown sentence by sentence, each with its own clip
  const sentences = text.sentences;
  const voiced = (sentences ?? []).filter((se) => se.audio && s.clips.has(pack.manifest.lang, se.audio.clipHash));
  const playingId = playAt === undefined ? undefined : voiced[playAt]?.id;
  const stopAll = () => {
    run.current++;
    s.clips.stop();
    setPlayAt(undefined);
  };
  const playSentence = (h: string) => {
    stopAll();
    void s.clips.play(pack.manifest.lang, h);
  };
  // sentence by sentence on the one shared audio element; a clip the device cannot decode moves on to the next
  const playAll = () => {
    const id = ++run.current;
    const step = (i: number) => {
      if (id !== run.current) return;
      const se = voiced[i];
      if (!se) return setPlayAt(undefined);
      setPlayAt(i);
      void s.clips.play(pack.manifest.lang, se.audio!.clipHash, { onEnded: () => step(i + 1) }).then((ok) => {
        if (!ok && id === run.current) step(i + 1);
      });
    };
    step(0);
  };
  const parts: JSX.Element[] = sentences
    ? sentences.flatMap((se, i) => [
        ...(i > 0 && se.start > sentences[i - 1]!.end ? [<span key={`sep${i}`}>{show(text.text.slice(sentences[i - 1]!.end, se.start))}</span>] : []),
        <span key={se.id} data-testid="reader-sentence" data-id={se.id} aria-current={playingId === se.id ? 'true' : undefined} className={playingId === se.id ? 'mark' : undefined}>
          {se.audio && s.clips.has(pack.manifest.lang, se.audio.clipHash) && (
            <button type="button" className="linkbtn" aria-label={`${t('reader.listenSentence')}: ${show(se.text)}`} onClick={() => playSentence(se.audio!.clipHash)}>
              ▶
            </button>
          )}
          {partsIn(se.start, se.end, se.id)}
        </span>,
      ])
    : partsIn(0, text.text.length, 'p');
  const noteText = text.note ?? (text.noteByLang && noteLang ? text.noteByLang[noteLang] : undefined);

  return (
    <Screen title={t(sourceKey(text))} back={{ label: t('common.back'), onClick: back }}>
      {text.title && (
        <h2 className="tl" lang={tl} data-testid="reader-title">
          {show(text.title.text)}
        </h2>
      )}
      {text.work && (
        <p className="small muted" data-testid="reader-credit">
          {text.work.author ? t('reader.retellingOfBy', { work: text.work.title, author: text.work.author }) : t('reader.retellingOf', { work: text.work.title })}
          {' · '}
          {t('reader.pdNote')}
          {text.level && ` · ${t('reader.level', { level: text.level })}`}
        </p>
      )}
      <div className="row">
        <CoverageBadge c={cov[text.id]} />
      </div>
      <Pills<(typeof SIZES)[number]> label={t('reader.textSize')} options={SIZES} value={size} onChange={setSize} render={(x) => x} />
      {aids && aids.modes.length > 0 && <Pills<string> label={t('reader.aids')} options={aids.modes} value={aid} onChange={setAid} render={(m) => t(`reader.aidMode.${m}` as 'reader.aidMode.always')} />}
      <div className="row">
        {playable && (
          <button type="button" className="btn" onClick={() => void s.clips.play(pack.manifest.lang, text.audio!.clipHash)}>
            ▶ {t('reader.listen')}
          </button>
        )}
        {voiced.length > 0 &&
          (playAt === undefined ? (
            <button type="button" className="btn" data-testid="reader-play-all" onClick={playAll}>
              ▶ {t('reader.listenAll')}
            </button>
          ) : (
            <button type="button" className="btn" data-testid="reader-stop" onClick={stopAll}>
              ■ {t('reader.stopAll')}
            </button>
          ))}
        {glossLang && (
          <button type="button" className="btn" aria-expanded={showGloss} onClick={() => setShowGloss((v) => !v)}>
            {t(showGloss ? 'reader.hideTranslation' : 'reader.showTranslation')}
          </button>
        )}
      </div>
      <p className="muted small">{t('reader.tapHint')}</p>
      <p className="tl reader-text" lang={tl} data-testid="reader-body" style={{ fontSize: `calc(var(--fs-reading) * ${SCALE[size]})` }}>
        {parts}
        {noteText && (
          <>
            {' '}
            <button type="button" className="note-marker" aria-expanded={note} aria-controls="culture-note" onClick={() => setNote((v) => !v)}>
              <span aria-hidden="true">✦</span>
              <span className="sr-only">{t('reader.cultureNote')}</span>
            </button>
          </>
        )}
      </p>
      {noteText && note && (
        <div id="culture-note" className="card" data-testid="culture-note" role="note">
          <strong>{t('reader.cultureNote')}</strong>
          <p lang={text.note ? undefined : noteLang}>{noteText}</p>
        </div>
      )}
      {showGloss && glossLang && (
        <p lang={glossLang} data-testid="reader-gloss">
          {text.gloss[glossLang]}
        </p>
      )}
      {text.review === 'unreviewed' && <p className="muted small">{t('common.unreviewed')}</p>}
      {playable && <PracticeLinks text={text} lang={pack.manifest.lang} />}
      {hit && (
        <LookupSheet
          hit={hit.hit}
          text={captureScope(text, hit.hit.start)}
          entry={entry}
          onClose={() => {
            setHit(undefined);
            lastTap.current?.focus();
          }}
        />
      )}
    </Screen>
  );
}

/** A capture from a retelling keeps its own sentence as the example, not the whole story (UI_SPEC §3.10). */
function captureScope(text: ReaderText, at: number): ReaderText {
  const se = text.sentences?.find((x) => at >= x.start && at < x.end);
  return se ? { ...text, id: se.id, text: se.text, gloss: se.gloss } : text;
}

function PracticeLinks({ text, lang }: { text: ReaderText; lang: string }) {
  const { t } = useI18n();
  const nav = useNav();
  return (
    <nav aria-label={t('reader.practice')} className="row">
      <button type="button" className="btn" onClick={() => nav.go(textHref('listen', text.id, lang))}>
        {t('reader.openListening')}
      </button>
      <button type="button" className="btn" onClick={() => nav.go(textHref('dictation', text.id, lang))}>
        {t('reader.openDictation')}
      </button>
      <button type="button" className="btn" onClick={() => nav.go(textHref('shadow', text.id, lang))}>
        {t('reader.openShadowing')}
      </button>
    </nav>
  );
}
