// UI_SPEC §3.6 (M3) shadowing: model ▶, slow, record (tap to start, tap to stop), play mine / play model,
// self-compare "Matched" / "Not yet" (UI_SPEC §5 SelfCompare). Never judged by speech recognition (ADR-0034); the
// recording stays in memory and is never stored or sent; nothing is logged as evidence (ADR-0042). The pitch
// overlay (PitchyScorer, packs with prosody 'full') is not built yet.
import { useEffect, useRef, useState } from 'react';
import type { BlobLike } from '@lw/core';
import { Screen, Skeleton } from '../../ui/components/Screen';
import { useI18n } from '../../state/i18n';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';
import { textHref, useReaderLang, useReaderTexts } from '../reader/shared';
import { usePlayer } from './usePlayer';

const SLOW = 0.75;
const MAX_MS = 30_000;

export function Shadowing({ textId, query }: { textId: string; query: Record<string, string> }) {
  const s = useServices();
  const { t } = useI18n();
  const nav = useNav();
  const lang = useReaderLang(query.lang);
  const { entry, texts } = useReaderTexts(lang);
  const text = texts?.find((x) => x.id === textId);
  const player = usePlayer(lang, text);
  const [mic, setMic] = useState<boolean | undefined>();
  const [rec, setRec] = useState<'idle' | 'recording'>('idle');
  const mine = useRef<BlobLike | null>(null);
  const [hasMine, setHasMine] = useState(false);
  const [verdict, setVerdict] = useState<'matched' | 'notYet' | undefined>();
  useEffect(() => {
    let live = true;
    void (s.recorder?.isAvailable() ?? Promise.resolve(false)).then((a) => live && setMic(a && !!s.clips.playBlob));
    return () => {
      live = false;
      s.clips.stop();
      if (s.recorder) void s.recorder.stop();
    };
  }, [s]);
  if (!entry || !texts) return <Skeleton label={t('common.loading')} />;
  const back = () => nav.go(text ? textHref('read', text.id, lang!) : '/read');
  if (!text)
    return (
      <Screen title={t('shadow.title')} back={{ label: t('common.back'), onClick: back }}>
        <p>{t('reader.notFound')}</p>
      </Screen>
    );
  const pack = entry.pack;
  const start = async () => {
    try {
      s.clips.stop();
      await s.recorder!.start({ maxMs: MAX_MS });
      setRec('recording');
      setVerdict(undefined);
    } catch {
      setMic(false);
    }
  };
  const stop = async () => {
    const blob = await s.recorder!.stop();
    mine.current = blob;
    setHasMine(blob.size > 0);
    setRec('idle');
  };
  return (
    <Screen title={t('shadow.title')} back={{ label: t('common.back'), onClick: back }}>
      <p className="small">{t('shadow.intro')}</p>
      <p className="tl" lang={pack.manifest.bcp47} data-testid="shadow-text">
        {pack.text.typography.display(text.text)}
      </p>
      {player.playable ? (
        <div className="row">
          <button type="button" className="btn btn-primary" data-testid="shadow-model" onClick={() => void player.play(1)}>
            ▶ {t('shadow.model')}
          </button>
          <button type="button" className="btn" onClick={() => void player.play(SLOW)}>
            ▶ {t('shadow.slow')} ({SLOW}×)
          </button>
        </div>
      ) : (
        <p>{t('listen.noClip')}</p>
      )}
      {player.failed && <p className="muted small">{t('listen.cannotPlay')}</p>}
      {mic === false && <p className="muted">{t('shadow.noMic')}</p>}
      {mic && (
        <div className="row">
          {rec === 'recording' ? (
            <button type="button" className="btn btn-primary" aria-pressed="true" data-testid="shadow-stop" onClick={() => void stop()}>
              ■ {t('shadow.stop')}
            </button>
          ) : (
            <button type="button" className="btn" data-testid="shadow-record" onClick={() => void start()}>
              ● {t('shadow.record')}
            </button>
          )}
          {hasMine && rec === 'idle' && (
            <button type="button" className="btn" onClick={() => mine.current && void s.clips.playBlob!(mine.current)}>
              ▶ {t('shadow.playMine')}
            </button>
          )}
        </div>
      )}
      {(hasMine || mic === false) && rec === 'idle' && (
        <fieldset className="stack" data-testid="shadow-compare">
          <legend>{t('shadow.compare')}</legend>
          <div className="row">
            <button type="button" className="btn btn-study" aria-pressed={verdict === 'matched'} onClick={() => setVerdict('matched')}>
              ✓ {t('shadow.matched')}
            </button>
            <button type="button" className="btn btn-study" aria-pressed={verdict === 'notYet'} onClick={() => setVerdict('notYet')}>
              ↻ {t('shadow.notYet')}
            </button>
          </div>
        </fieldset>
      )}
      <p role="status" aria-live="polite">
        {verdict === 'matched' ? t('shadow.doneMatched') : verdict === 'notYet' ? t('shadow.doneNotYet') : ''}
      </p>
      {text.review === 'unreviewed' && <p className="muted small">{t('common.unreviewed')}</p>}
    </Screen>
  );
}
