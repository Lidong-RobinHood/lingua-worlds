// UI_SPEC §3.6 (M3) shadowing: model ▶, slow, then the one speaking control (ADR-0055 addendum: SpeakBox instead of
// an own recorder) — speak, then compare: a transcript next to the model line where a recogniser is switched on,
// else record → play back → self-check. Never judged by speech recognition (ADR-0034); the recording stays in
// memory and is never stored or sent by this screen; nothing is logged as evidence (ADR-0042). The pitch overlay
// (PitchyScorer, packs with prosody 'full') is not built yet.
import { useEffect } from 'react';
import { Screen, Skeleton } from '../../ui/components/Screen';
import { useTReader } from '../reader/useTReader';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';
import { textHref, useReaderLang, useReaderTexts } from '../reader/shared';
import { SpeakBox } from '../speech/lazy';
import { usePlayer } from './usePlayer';

const SLOW = 0.75;

export function Shadowing({ textId, query }: { textId: string; query: Record<string, string> }) {
  const s = useServices();
  const t = useTReader();
  const nav = useNav();
  const lang = useReaderLang(query.lang);
  const { entry, texts } = useReaderTexts(lang, textId);
  const text = texts?.find((x) => x.id === textId);
  const player = usePlayer(lang, text);
  useEffect(() => () => s.clips.stop(), [s]);
  if (!entry || !texts) return <Skeleton label={t('common.loading')} />;
  const back = () => nav.go(text ? textHref('read', text.id, lang!) : '/read');
  if (!text)
    return (
      <Screen title={t('shadow.title')} back={{ label: t('common.back'), onClick: back }}>
        <p>{t('reader.notFound')}</p>
      </Screen>
    );
  const pack = entry.pack;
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
      <SpeakBox mode="practise" lang={pack.manifest.bcp47} expected={text.text} normalise={(x) => pack.text.normalise(x).folded} {...(player.playable ? { playModel: () => void player.play(1) } : {})} />
      {text.review === 'unreviewed' && <p className="muted small">{t('common.unreviewed')}</p>}
    </Screen>
  );
}
