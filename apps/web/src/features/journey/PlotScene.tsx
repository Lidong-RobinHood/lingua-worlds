// ADR-0062 §2 a story scene (owner decision 9 Dec 2026): the guide's 3–5 short lines at the start or the end of a
// chapter, target language first, in the guide's voice (the device voice where there is one; no recordings). The
// words can be tapped for the word sheet with the learner's reading aids (ruby, romaji) like any reader line; the
// translation in the app language is behind "Show translation". Its own chunk: loaded only where a scene is shown.
import { helpLangs, voiceOf } from '@lw/core';
import { useEffect, useState } from 'react';
import type { JourneyText } from '@lw/core';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { usePack, useServices } from '../../state/services';
import { Icon } from '../../ui/components/Icon';
import { GuidePortrait } from '../../ui/components/journey/Parts';
import { glossOf } from '../../ui/components/journey/vars';
import { TapLine } from '../reader/TapWords';
import { useWordLookup } from '../reader/useWordLookup';
import { WordSheet } from '../reader/WordSheetLazy';
import { useJourney } from './context';
import { posterUrl } from './posterUrl';

export interface SceneLine {
  id: string;
  line: JourneyText;
}

export default function PlotScene({ lang, heading, lines, clue, stop, testId = 'plot-scene' }: { lang: string; heading: string; lines: readonly SceneLine[]; /** ADR-0078: the chapter's stop (its place's variety sets the voice) */ stop?: string; /** the clue found here, shown after the scene */ clue?: { label: string } & SceneLine; testId?: string }) {
  const s = useServices();
  const { t, lang: uiLang } = useI18n();
  const { tj, journey, plot } = useJourney();
  const { profile } = useProfile();
  const entry = usePack(lang);
  const lookup = useWordLookup(entry);
  const [gloss, setGloss] = useState(false);
  const [voice, setVoice] = useState(false);
  // ADR-0078: the place's variety (voice and lang tag)
  const v = entry ? voiceOf(entry.pack.manifest, undefined, journey?.places.find((p) => p.id === stop)) : undefined;
  const tl = v?.lang ?? '';
  useEffect(() => {
    if (!s.tts || !tl) return;
    let live = true;
    void s.tts.listVoices(tl).then(
      (v) => live && setVoice(v.length > 0),
      () => undefined,
    );
    return () => {
      live = false;
    };
  }, [s, tl]);
  if (!entry || !journey) return null;
  const pack = entry.pack;
  const readerLangs = profile ? helpLangs(profile) : [uiLang];
  const g = (x: JourneyText) => glossOf(x, readerLangs);
  const guide = journey.guide;
  const say = (x: SceneLine) =>
    lookup.ready ? <TapLine pack={pack} lookup={lookup} source={{ id: x.id, text: x.line.text, gloss: x.line.gloss, origin: 'reader' }} /> : pack.text.typography.display(x.line.text);
  return (
    <section className="j-scene" data-testid={testId} aria-label={heading}>
      <div className="j-scene-who">
        <GuidePortrait parts={guide.portrait} size={44} picture={posterUrl(s, lang, guide)} />
        <p className="j-label">{heading}</p>
      </div>
      <div className="j-scene-lines">
        {lines.map((x) => (
          <p key={x.id} className="j-line" lang={tl} data-testid="plot-line">
            {say(x)}
            {gloss && (
              <span className="j-quiet j-scene-gloss" lang={uiLang}>
                {g(x.line)}
              </span>
            )}
          </p>
        ))}
      </div>
      {clue && (
        <div className="j-scene-clue" data-testid="plot-clue">
          <p className="j-label">{clue.label}</p>
          <p className="j-line" lang={tl}>
            {say(clue)}
            {gloss && (
              <span className="j-quiet j-scene-gloss" lang={uiLang}>
                {g(clue.line)}
              </span>
            )}
          </p>
        </div>
      )}
      <div className="j-guide-acts">
        {voice && (
          <button type="button" className="linkbtn" onClick={() => void s.tts?.speak(lines.map((x) => x.line.text).join(' '), { ...v, lang: tl })}>
            <Icon name="speaker" size={18} /> {tj('journey.guide.listen')}
          </button>
        )}
        <button type="button" className="linkbtn" aria-expanded={gloss} data-testid="plot-gloss" onClick={() => setGloss((x) => !x)}>
          {tj(gloss ? 'journey.guide.hide' : 'journey.guide.show')}
        </button>
      </div>
      {plot?.review === 'unreviewed' && <p className="j-quiet">{t('common.unreviewed')}</p>}
      {lookup.current && <WordSheet word={lookup.current} entry={entry} onClose={lookup.close} />}
    </section>
  );
}
