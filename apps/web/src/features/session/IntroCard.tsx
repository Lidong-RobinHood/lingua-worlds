// New-item card (ALGORITHMS §26.1 step 2; learner check S6): headline, reading, meaning, one example and a Listen
// button. The example is the unit's own (`examplePattern`) or, for items without one (vocabulary), one of the unit's
// shown sentences that the step is not about to ask on (core `introExample`). Sound: the example's pack clip when the
// build has it; else the device voice through the TTS port (local voices only, ADR-0052 item 9) when the device has
// one for this language; else no button. No answer is pending here, so the example is tap-for-meaning.
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { ContentContextRow, UnitIntro } from '@lw/core';
import { useI18n } from '../../state/i18n';
import { useServices, type PackEntry } from '../../state/services';
import { ListenButtons } from '../../ui/components/Kit';
import { TapText } from './TapText';

export function IntroCard({ entry, info, picked, support, collapsed, onExpand, children }: { entry: PackEntry; info: UnitIntro | undefined; /** a shown sentence of the unit, for items without an example of their own */ picked: ContentContextRow | undefined; support: readonly string[]; collapsed: boolean; onExpand(): void; children?: ReactNode }) {
  const s = useServices();
  const { t } = useI18n();
  const pack = entry.pack;
  const lang = pack.manifest.lang;
  const tl = pack.manifest.bcp47;
  const [voice, setVoice] = useState(false);
  useEffect(() => {
    let live = true;
    void (s.tts?.listVoices(tl) ?? Promise.resolve([])).then((v) => live && setVoice(v.length > 0), () => undefined);
    return () => {
      live = false;
    };
  }, [s, tl]);
  const own = info?.example;
  const example = own ?? picked?.text;
  const glossLang = picked ? (support.find((l) => picked.gloss?.[l]) ?? Object.keys(picked.gloss ?? {})[0]) : undefined;
  const translation = own ? info?.exampleTranslation : glossLang ? picked?.gloss?.[glossLang] : undefined;
  const translationLang = own ? info?.exampleTranslationLang : glossLang;
  const clip = !own && picked?.audio && s.clips.has(lang, picked.audio.clipHash) ? picked.audio.clipHash : undefined;
  // the device voice says the example when there is one, else the word itself (with its reading, when the pack gives one)
  const say = (rate: number) => void s.tts?.speak(example ?? info?.headline ?? '', { lang: tl, rate, ...(!example && info?.reading ? { reading: info.reading } : {}) });
  return (
    <div className="card stack">
      <span className="badge">{t('session.new')}</span>
      <p className="tl" lang={tl}>
        <strong>{info?.headline}</strong>
        {info?.reading && <span className="muted"> · {info.reading}</span>}
      </p>
      {clip ? <ListenButtons clips={s.clips} lang={lang} clipHash={clip} testId="intro-listen" /> : voice && info ? <ListenButtons clips={s.clips} lang={lang} testId="intro-listen" onPlay={say} /> : null}
      {collapsed ? (
        <button type="button" className="linkbtn" onClick={onExpand}>
          {t('intro.familiar')}
        </button>
      ) : (
        <>
          <p lang={info?.meaningLang}>{info?.meaning}</p>
          {example && (
            <div className="intro-example" data-testid="intro-example">
              <p className="muted small">{t('intro.example')}</p>
              <TapText entry={entry} text={example} {...(!own && picked ? { id: picked.id, gloss: picked.gloss ?? {}, ...(clip ? { audio: { clipHash: clip } } : {}) } : {})} />
              {translation && (
                <p className="muted" {...(translationLang ? { lang: translationLang } : {})} data-testid="intro-example-tr">
                  {translation}
                </p>
              )}
            </div>
          )}
          {children}
        </>
      )}
    </div>
  );
}
