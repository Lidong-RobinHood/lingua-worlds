// UI_SPEC §3.6 (M3) listening player: speed 0.75–1.25×, reveal ladder (no text → TL transcript → support
// translation); the transcript stays hidden until the first listen ends (or the audio cannot play here).
// Loop and A–B repeat are not built yet (ADR-0042).
import { useEffect, useState } from 'react';
import { Pills, Screen, Skeleton } from '../../ui/components/Screen';
import { useTReader } from '../reader/useTReader';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';
import { textHref, useGlossLang, useReaderLang, useReaderTexts } from '../reader/shared';
import { usePlayer, SPEEDS, type Speed } from './usePlayer';

export function Listening({ textId, query }: { textId: string; query: Record<string, string> }) {
  const s = useServices();
  const t = useTReader();
  const nav = useNav();
  const lang = useReaderLang(query.lang);
  const { entry, texts } = useReaderTexts(lang, textId);
  const text = texts?.find((x) => x.id === textId);
  const player = usePlayer(lang, text);
  const [step, setStep] = useState(0);
  const glossLang = useGlossLang(text?.gloss);
  useEffect(() => () => s.clips.stop(), [s]);
  if (!entry || !texts) return <Skeleton label={t('common.loading')} />;
  const back = () => nav.go(text ? textHref('read', text.id, lang!) : '/read');
  if (!text)
    return (
      <Screen title={t('listen.title')} back={{ label: t('common.back'), onClick: back }}>
        <p>{t('reader.notFound')}</p>
      </Screen>
    );
  const tl = entry.pack.manifest.bcp47;
  const unlocked = player.listened || player.failed || !player.playable;
  return (
    <Screen title={t('listen.title')} back={{ label: t('common.back'), onClick: back }}>
      {player.playable ? (
        <>
          <button type="button" className="btn btn-primary btn-wide" data-testid="listen-play" onClick={() => void player.play()}>
            ▶ {t('listen.play')}
          </button>
          <Pills<Speed> label={t('listen.speed')} options={SPEEDS} value={player.rate} onChange={player.setRate} render={(r) => `${r}×`} />
        </>
      ) : (
        <p>{t('listen.noClip')}</p>
      )}
      <p role="status" aria-live="polite" className="muted small">
        {player.failed ? t('listen.cannotPlay') : !unlocked ? t('listen.after') : ''}
      </p>
      {step === 0 && (
        <button type="button" className="btn" disabled={!unlocked} onClick={() => setStep(1)}>
          {t('listen.showText')}
        </button>
      )}
      {step >= 1 && (
        <p className="tl" lang={tl} data-testid="listen-transcript">
          {entry.pack.text.typography.display(text.text)}
        </p>
      )}
      {step === 1 && glossLang && (
        <button type="button" className="btn" onClick={() => setStep(2)}>
          {t('listen.showTranslation')}
        </button>
      )}
      {step >= 2 && glossLang && (
        <p lang={glossLang} data-testid="listen-gloss">
          {text.gloss[glossLang]}
        </p>
      )}
      {text.review === 'unreviewed' && <p className="muted small">{t('common.unreviewed')}</p>}
    </Screen>
  );
}
