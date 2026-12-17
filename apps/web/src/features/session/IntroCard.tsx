// New-item card (ALGORITHMS §26.1 step 2; learner check S6): headline, reading, meaning, one example and a Listen
// button. The example is the unit's own (`examplePattern`) or, for items without one (vocabulary), one of the unit's
// shown sentences that the step is not about to ask on (core `introExample`). Sound: the example's pack clip when the
// build has it; else the device voice through the TTS port (local voices only, ADR-0052 item 9) when the device has
// one for this language; else no button. No answer is pending here, so the example is tap-for-meaning.
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { ContentContextRow, PackVariety, TaskCue, UnitIntro, VarietyNote } from '@lw/core';
import { VarietyNotes } from '../../ui/components/VarietyNote';
import { languageName, useI18n } from '../../state/i18n';
import { useServices, type PackEntry } from '../../state/services';
import { ListenButtons } from '../../ui/components/Kit';
import { TapText } from './TapText';
import { Icon } from '../../ui/components/Icon';

export function IntroCard({ entry, info, cue, picked, notes = [], support, collapsed, onExpand, children }: { entry: PackEntry; info: UnitIntro | undefined; /** ADR-0078 variety notes */ notes?: readonly { note: VarietyNote; variety: PackVariety }[]; /** ADR-0059 plain meaning + pattern (pack task cue) */ cue?: TaskCue | undefined; /** a shown sentence of the unit, for items without an example of their own */ picked: ContentContextRow | undefined; support: readonly string[]; collapsed: boolean; onExpand(): void; children?: ReactNode }) {
  const s = useServices();
  const { t, lang: uiLang } = useI18n();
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
  // ADR-0059 one help language: the unit's own example is used when its translation is in the app language (or it has
  // none); otherwise a shown sentence whose translation is, so no other language slips onto the card
  const ownTrOk = !info?.exampleTranslation || (!!info.exampleTranslationLang && support.includes(info.exampleTranslationLang));
  const pickedOk = !!picked && support.some((l) => picked.gloss?.[l]);
  const own = info?.example && (ownTrOk || !pickedOk) ? info.example : undefined;
  const example = own ?? picked?.text;
  const glossLang = picked ? (support.find((l) => picked.gloss?.[l]) ?? Object.keys(picked.gloss ?? {})[0]) : undefined;
  const translation = own ? (ownTrOk ? info?.exampleTranslation : undefined) : glossLang ? picked?.gloss?.[glossLang] : undefined;
  const translationLang = own ? info?.exampleTranslationLang : glossLang;
  const clip = !own && picked?.audio && s.clips.has(lang, picked.audio.clipHash) ? picked.audio.clipHash : undefined;
  // the device voice says the example when there is one, else the word itself (with its reading, when the pack gives one)
  const say = (rate: number) => void s.tts?.speak(example ?? info?.headline ?? '', { lang: tl, rate, ...(!example && info?.reading ? { reading: info.reading } : {}) });
  return (
    <div className="card stack intro-card">
      <span className="badge">
        <Icon name="sparkle" size={16} /> {t('session.new')}
      </span>
      {/* learner check round 6 (N4): a grammar name shows in the app language; without a short title there it is
          marked like the Library marks it ("in English only"), never silently in another language */}
      <p className={info?.headlineLang ? 'intro-title' : 'tl'} lang={info?.headlineLang ?? tl} data-testid="intro-headline">
        <strong>{info?.headline}</strong>
        {info?.reading && <span className="muted"> · {info.reading}</span>}
      </p>
      {info?.headlineOnlyIn && (
        <p className="muted small" data-testid="intro-only-in">
          {t('session.onlyIn', { lang: languageName(info.headlineOnlyIn, uiLang) })}
        </p>
      )}
      {clip ? <ListenButtons clips={s.clips} lang={lang} clipHash={clip} testId="intro-listen" variant="icons" /> : voice && info ? <ListenButtons clips={s.clips} lang={lang} testId="intro-listen" onPlay={say} variant="icons" /> : null}
      {collapsed ? (
        <button type="button" className="linkbtn" onClick={onExpand}>
          {t('intro.familiar')}
        </button>
      ) : (
        <>
          {cue?.pattern ? (
            <>
              <p lang={cue.meaningLang} data-testid="intro-meaning">
                {cue.kind === 'means' ? t('session.quoted', { m: cue.meaning }) : cue.meaning}
              </p>
              {info?.meaning && info.meaning !== cue.meaning && info.meaning !== info.headline && info.meaningLang === cue.meaningLang && (
                <p className="muted small" lang={info.meaningLang}>
                  {info.meaning}
                </p>
              )}
            </>
          ) : (
            info?.meaning !== info?.headline && <p lang={info?.meaningLang} data-testid="intro-meaning">{info?.meaning}</p>
          )}
          {example && (
            <div className="intro-example" data-testid="intro-example">
              <p className="card-kicker small">
                <Icon name="chat" size={16} />
                <span>{t('intro.example')}</span>
              </p>
              <TapText entry={entry} text={example} {...(!own && picked ? { id: picked.id, gloss: picked.gloss ?? {}, ...(clip ? { audio: { clipHash: clip } } : {}) } : {})} />
              {translation && (
                <p className="muted" {...(translationLang ? { lang: translationLang } : {})} data-testid="intro-example-tr">
                  {translation}
                </p>
              )}
            </div>
          )}
          <VarietyNotes notes={notes} support={support} />
          {children}
        </>
      )}
    </div>
  );
}
