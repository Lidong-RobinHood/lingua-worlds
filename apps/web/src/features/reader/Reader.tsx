// UI_SPEC §3.5 (M3): one text with tap-lookup, coverage badge, toolbar (text size, the pack's reading-aid modes
// when it declares them, audio, translation), inline culture note and the "AI-drafted, unreviewed" footer.
// Lookup order (ADR-0042): the pack's unit glosses, then a licensed pack dictionary, else "not in the list yet".
import { useEffect, useMemo, useRef, useState } from 'react';
import { foldOf, lookupAt, segmentsOf } from '@lw/core';
import type { Lexicon, LookupHit, ReaderText } from '@lw/core';
import { Pills, Screen } from '../../ui/components/Screen';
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
  const [size, setSize] = useState<(typeof SIZES)[number]>('M');
  const [aid, setAid] = useState<string | undefined>(entry?.pack.readingAids?.defaultMode);
  const [showGloss, setShowGloss] = useState(false);
  const [note, setNote] = useState(false);
  const [hit, setHit] = useState<{ k: number; hit: LookupHit } | undefined>();
  const back = () => nav.go(`/read?lang=${encodeURIComponent(lang ?? '')}`);
  const glossLang = useGlossLang(text?.gloss);
  const lastTap = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!entry) return;
    let live = true;
    void s.reader.lexicon(entry.pack).then((l) => live && setLx(l));
    return () => {
      live = false;
    };
  }, [s, entry]);
  useEffect(() => () => s.clips.stop(), [s]);

  if (!entry || !texts) return <p>{t('common.loading')}</p>;
  const pack = entry.pack;
  if (!text)
    return (
      <Screen title={t('reader.title')} back={{ label: t('common.back'), onClick: back }}>
        <p>{t('reader.notFound')}</p>
      </Screen>
    );
  const tl = pack.manifest.bcp47;
  const show = (x: string) => pack.text.typography.display(x);
  const segs = segmentsOf(pack, text.text);
  const playable = !!text.audio && s.clips.has(pack.manifest.lang, text.audio.clipHash);
  const aids = pack.readingAids;
  const notes = aid && aids ? aids.annotate(text.text, aid) : undefined;
  const rubyAt = new Map((notes ?? []).map((a) => [a.start, a]));

  const tap = (k: number, el: HTMLButtonElement) => {
    if (!lx) return;
    lastTap.current = el;
    setHit({ k, hit: lookupAt(text.text, segs, k, lx, { fold: foldOf(pack), ...(pack.text.lemmaCandidates ? { lemmaCandidates: pack.text.lemmaCandidates } : {}), ...(pack.dictionary ? { dictionary: pack.dictionary } : {}) }) });
  };
  const parts: JSX.Element[] = [];
  let pos = 0;
  segs.forEach((sg, k) => {
    if (sg.start > pos) parts.push(<span key={`g${k}`}>{show(text.text.slice(pos, sg.start))}</span>);
    const inHit = !!hit && sg.start >= hit.hit.start && sg.end <= hit.hit.end;
    const r = rubyAt.get(sg.start);
    parts.push(
      <button key={k} type="button" className={`seg${inHit ? ' mark' : ''}`} data-start={sg.start} aria-pressed={hit?.k === k} onClick={(e) => tap(k, e.currentTarget)}>
        {r && r.end === sg.end ? (
          <ruby>
            {show(sg.text)}
            <rt>{r.ruby}</rt>
          </ruby>
        ) : (
          show(sg.text)
        )}
      </button>,
    );
    pos = sg.end;
  });
  if (pos < text.text.length) parts.push(<span key="tail">{show(text.text.slice(pos))}</span>);

  return (
    <Screen title={t(sourceKey(text))} back={{ label: t('common.back'), onClick: back }}>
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
        {glossLang && (
          <button type="button" className="btn" aria-expanded={showGloss} onClick={() => setShowGloss((v) => !v)}>
            {t(showGloss ? 'reader.hideTranslation' : 'reader.showTranslation')}
          </button>
        )}
      </div>
      <p className="muted small">{t('reader.tapHint')}</p>
      <p className="tl reader-text" lang={tl} data-testid="reader-body" style={{ fontSize: `calc(var(--fs-reading) * ${SCALE[size]})` }}>
        {parts}
        {text.note && (
          <>
            {' '}
            <button type="button" className="note-marker" aria-expanded={note} aria-controls="culture-note" onClick={() => setNote((v) => !v)}>
              <span aria-hidden="true">✦</span>
              <span className="sr-only">{t('reader.cultureNote')}</span>
            </button>
          </>
        )}
      </p>
      {text.note && note && (
        <div id="culture-note" className="card" data-testid="culture-note" role="note">
          <strong>{t('reader.cultureNote')}</strong>
          <p>{text.note}</p>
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
          text={text}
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
